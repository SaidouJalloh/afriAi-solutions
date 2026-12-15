"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import toast from "react-hot-toast";
import styles from "@/app/admin/admin.module.scss";
import { CAPTION_MAX_LENGTH, GALLERY_MAX_PHOTOS } from "@/lib/publications/model";
import { ACCEPTED_IMAGE_TYPES, prepareImage, type PreparedImage } from "@/lib/publications/resize-image";

/** Photo de la galerie dans le formulaire : déjà en ligne, ou préparée et pas encore envoyée. */
export type GalleryItem =
    | { key: string; kind: "existing"; path: string; url: string; legende: string }
    | { key: string; kind: "new"; prepared: PreparedImage; url: string; legende: string };

export default function GalleryEditor({
    items,
    onChange,
    disabled,
}: {
    items: GalleryItem[];
    onChange: (items: GalleryItem[]) => void;
    disabled: boolean;
}) {
    const fileInput = useRef<HTMLInputElement>(null);
    const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
    const [dragging, setDragging] = useState(false);

    // Les aperçus locaux (blob:) sont libérés quand le formulaire disparaît.
    const latest = useRef(items);
    useEffect(() => {
        latest.current = items;
    }, [items]);
    useEffect(
        () => () =>
            latest.current.forEach((item) => {
                if (item.kind === "new") URL.revokeObjectURL(item.url);
            }),
        [],
    );

    const remaining = GALLERY_MAX_PHOTOS - items.length;
    const busy = disabled || progress !== null;

    async function addFiles(fileList: FileList | File[]) {
        const files = Array.from(fileList).filter((file) => ACCEPTED_IMAGE_TYPES.includes(file.type));
        if (files.length === 0) {
            toast.error("Formats acceptés : JPEG, PNG ou WebP.");
            return;
        }
        if (remaining <= 0) {
            toast.error(`${GALLERY_MAX_PHOTOS} photos maximum par événement.`);
            return;
        }
        const accepted = files.slice(0, remaining);
        if (accepted.length < files.length) {
            toast(`Seules ${accepted.length} photo(s) ajoutée(s) : limite de ${GALLERY_MAX_PHOTOS} atteinte.`);
        }

        // Une à une : réduire 20 photos en parallèle saturerait le navigateur.
        const added: GalleryItem[] = [];
        setProgress({ done: 0, total: accepted.length });
        for (const [index, file] of accepted.entries()) {
            try {
                const prepared = await prepareImage(file);
                added.push({
                    key: crypto.randomUUID(),
                    kind: "new",
                    prepared,
                    url: URL.createObjectURL(prepared.blob),
                    legende: "",
                });
            } catch (error) {
                toast.error(`${file.name} : ${error instanceof Error ? error.message : "image illisible"}`);
            }
            setProgress({ done: index + 1, total: accepted.length });
        }
        setProgress(null);
        onChange([...latest.current, ...added]);
    }

    function update(key: string, patch: Partial<Pick<GalleryItem, "legende">>) {
        onChange(items.map((item) => (item.key === key ? { ...item, ...patch } : item)));
    }

    function move(index: number, delta: -1 | 1) {
        const target = index + delta;
        if (target < 0 || target >= items.length) return;
        const next = [...items];
        [next[index], next[target]] = [next[target], next[index]];
        onChange(next);
    }

    function remove(key: string) {
        const item = items.find((i) => i.key === key);
        if (item?.kind === "new") URL.revokeObjectURL(item.url);
        onChange(items.filter((i) => i.key !== key));
    }

    return (
        <div className={styles.field}>
            <span className={styles.label}>
                Galerie photos <span className={styles.optional}>(facultative, {GALLERY_MAX_PHOTOS} max)</span>
            </span>

            <div
                className={`${styles.dropZone} ${dragging ? styles.dropZoneActive : ""}`}
                onDragOver={(event) => {
                    event.preventDefault();
                    if (!busy) setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                    event.preventDefault();
                    setDragging(false);
                    if (!busy && event.dataTransfer.files.length) void addFiles(event.dataTransfer.files);
                }}
            >
                <button
                    type="button"
                    className={styles.secondaryButton}
                    onClick={() => fileInput.current?.click()}
                    disabled={busy || remaining <= 0}
                >
                    {progress ? `Préparation ${progress.done}/${progress.total}…` : "Ajouter des photos"}
                </button>
                <span>
                    ou glissez-les ici. Plusieurs à la fois possible ; elles sont allégées avant l’envoi.{" "}
                    {items.length > 0 && `${items.length}/${GALLERY_MAX_PHOTOS}.`}
                </span>
                <input
                    ref={fileInput}
                    type="file"
                    multiple
                    accept={ACCEPTED_IMAGE_TYPES.join(",")}
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden
                    onChange={(event) => {
                        const files = event.target.files;
                        if (files?.length) void addFiles(Array.from(files));
                        event.target.value = "";
                    }}
                />
            </div>

            {items.length > 0 && (
                <ol className={styles.galleryList}>
                    {items.map((item, index) => (
                        <li key={item.key} className={styles.galleryItem}>
                            <div className={styles.galleryThumb}>
                                <Image src={item.url} alt="" fill sizes="96px" unoptimized={item.kind === "new"} />
                                <span className={styles.galleryIndex}>{index + 1}</span>
                            </div>
                            <div className={styles.galleryFields}>
                                <label className="sr-only" htmlFor={`legende-${item.key}`}>
                                    Légende de la photo {index + 1}
                                </label>
                                <input
                                    id={`legende-${item.key}`}
                                    value={item.legende}
                                    onChange={(event) => update(item.key, { legende: event.target.value })}
                                    maxLength={CAPTION_MAX_LENGTH}
                                    placeholder="Légende (facultative)"
                                    className={styles.input}
                                    disabled={busy}
                                />
                                <div className={styles.galleryButtons}>
                                    <button
                                        type="button"
                                        className={styles.actionButton}
                                        onClick={() => move(index, -1)}
                                        disabled={busy || index === 0}
                                        aria-label={`Monter la photo ${index + 1}`}
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        className={styles.actionButton}
                                        onClick={() => move(index, 1)}
                                        disabled={busy || index === items.length - 1}
                                        aria-label={`Descendre la photo ${index + 1}`}
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        className={styles.dangerButton}
                                        onClick={() => remove(item.key)}
                                        disabled={busy}
                                        aria-label={`Retirer la photo ${index + 1}`}
                                    >
                                        Retirer
                                    </button>
                                    {item.kind === "new" && <span className={styles.galleryNew}>À envoyer</span>}
                                </div>
                            </div>
                        </li>
                    ))}
                </ol>
            )}
        </div>
    );
}
