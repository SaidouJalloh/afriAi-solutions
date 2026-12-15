"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import styles from "@/app/admin/admin.module.scss";
import EventCard from "@components/events/event-card/event-card";
import { savePublication } from "@/app/admin/actions";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { MEDIA_BUCKET, mediaPublicUrl } from "@/lib/supabase/config";
import {
    DEFAULT_LINK_LABEL,
    DEFAULT_LOCATION,
    LOCATION_PRESETS,
    PARTICIPATIONS,
    RECAP_MAX_LENGTH,
    isPresetLocation,
    isoToLocalInput,
    localInputToIso,
    statusOf,
    toEventItem,
    type MediaRow,
    type PublicationKind,
    type PublicationRow,
} from "@/lib/publications/model";
import { publicationFormSchema, type PublicationFormValues } from "@/lib/publications/schema";
import { ACCEPTED_IMAGE_TYPES, prepareImage, type PreparedImage } from "@/lib/publications/resize-image";
import GalleryEditor, { type GalleryItem } from "@/app/admin/(protege)/gallery-editor";

type ImageState =
    | { kind: "none" }
    | { kind: "existing"; path: string; url: string }
    | { kind: "new"; prepared: PreparedImage; url: string };

const KIND_OPTIONS: { value: PublicationKind; title: string; help: string }[] = [
    { value: "evenement", title: "Événement", help: "Conférence, atelier, rencontre — date obligatoire" },
    { value: "formation", title: "Formation", help: "Description + lien vers la formation (Academy ou autre)" },
];

function defaultsFrom(publication?: PublicationRow): PublicationFormValues {
    return {
        kind: publication?.kind ?? "evenement",
        title: publication?.title ?? "",
        description: publication?.description ?? "",
        linkUrl: publication?.link_url ?? "",
        linkLabel: publication?.link_label ?? "",
        startsAt: isoToLocalInput(publication?.starts_at ?? null),
        endsAt: isoToLocalInput(publication?.ends_at ?? null),
        // Un ancien lieu hors liste est gardé tel quel : la validation le refusera
        // jusqu'à ce qu'un lieu de la liste soit choisi.
        location: (publication?.location ?? DEFAULT_LOCATION) as PublicationFormValues["location"],
        isPublished: publication?.is_published ?? false,
        isFeatured: publication?.is_featured ?? false,
        participation: publication?.participation ?? "",
        recap: publication?.recap ?? "",
    };
}

const UPLOAD_CONCURRENCY = 3;

/** Envoie des fichiers dans le bucket, 3 à la fois. Renvoie les chemins, dans l'ordre. */
async function uploadAll(
    blobs: PreparedImage[],
    onProgress: (done: number) => void,
): Promise<{ paths: string[] } | { error: string; uploaded: string[] }> {
    const supabase = createBrowserSupabase();
    const paths: string[] = new Array(blobs.length);
    const uploaded: string[] = [];
    let next = 0;
    let done = 0;
    let failure: string | null = null;

    async function worker() {
        while (failure === null && next < blobs.length) {
            const index = next++;
            const prepared = blobs[index];
            const path = `publications/${crypto.randomUUID()}.${prepared.extension}`;
            const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, prepared.blob, {
                contentType: prepared.blob.type,
                cacheControl: "31536000",
                upsert: false,
            });
            if (error) {
                failure = error.message;
                return;
            }
            uploaded.push(path);
            paths[index] = path;
            onProgress(++done);
        }
    }

    await Promise.all(Array.from({ length: Math.min(UPLOAD_CONCURRENCY, blobs.length) }, worker));
    return failure === null ? { paths } : { error: failure, uploaded };
}

async function removeUploaded(paths: string[]) {
    if (paths.length === 0) return;
    await createBrowserSupabase().storage.from(MEDIA_BUCKET).remove(paths);
}

export default function PublicationForm({
    publication,
    medias = [],
}: {
    publication?: PublicationRow;
    medias?: MediaRow[];
}) {
    const router = useRouter();
    const fileInput = useRef<HTMLInputElement>(null);
    const [image, setImage] = useState<ImageState>(() =>
        publication?.image_path
            ? { kind: "existing", path: publication.image_path, url: mediaPublicUrl(publication.image_path) }
            : { kind: "none" },
    );
    const [preparing, setPreparing] = useState(false);
    const [gallery, setGallery] = useState<GalleryItem[]>(() =>
        medias.map((media) => ({
            key: media.id,
            kind: "existing" as const,
            path: media.path,
            url: mediaPublicUrl(media.path),
            legende: media.legende ?? "",
        })),
    );
    const [uploadProgress, setUploadProgress] = useState<{ done: number; total: number } | null>(null);
    // Lieu saisi librement avant la liste fermée : affiché pour ne pas le
    // perdre de vue, mais refusé à l'enregistrement.
    const legacyLocation =
        publication && !isPresetLocation(publication.location) ? publication.location : null;

    const {
        register,
        handleSubmit,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<PublicationFormValues>({
        resolver: zodResolver(publicationFormSchema),
        defaultValues: defaultsFrom(publication),
        mode: "onTouched",
    });

    const values = watch();

    // Libère l'aperçu local quand l'image change ou que la page se ferme.
    useEffect(() => {
        if (image.kind !== "new") return;
        return () => URL.revokeObjectURL(image.url);
    }, [image]);

    const previewItem = useMemo(
        () =>
            toEventItem(
                {
                    id: publication?.id ?? "apercu",
                    kind: values.kind,
                    title: values.title || "Titre de la publication",
                    description: values.description || "La description courte apparaîtra ici.",
                    link_url: values.linkUrl || null,
                    link_label: values.linkLabel || null,
                    starts_at: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(values.startsAt)
                        ? localInputToIso(values.startsAt)
                        : null,
                    ends_at: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(values.endsAt) ? localInputToIso(values.endsAt) : null,
                    location: values.location || DEFAULT_LOCATION,
                    is_featured: values.isFeatured,
                    slug: publication?.slug ?? "apercu",
                    participation: values.participation || null,
                    imageUrl: image.kind === "none" ? null : image.url,
                    photoCount: values.kind === "evenement" ? gallery.length : 0,
                },
                new Date(),
            ),
        [values, image, gallery.length, publication?.id, publication?.slug],
    );

    async function onPickImage(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        setPreparing(true);
        try {
            const prepared = await prepareImage(file);
            setImage({ kind: "new", prepared, url: URL.createObjectURL(prepared.blob) });
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Image illisible.");
        } finally {
            setPreparing(false);
        }
    }

    async function onSubmit(formValues: PublicationFormValues) {
        const isEvent = formValues.kind === "evenement";
        const coverBlob = image.kind === "new" ? [image.prepared] : [];
        const newPhotos = isEvent ? gallery.filter((item) => item.kind === "new") : [];
        const blobs = [...coverBlob, ...newPhotos.map((item) => item.prepared)];

        // 1. Envoi des fichiers nouveaux (couverture puis galerie).
        let paths: string[] = [];
        if (blobs.length > 0) {
            setUploadProgress({ done: 0, total: blobs.length });
            const result = await uploadAll(blobs, (done) => setUploadProgress({ done, total: blobs.length }));
            setUploadProgress(null);
            if ("error" in result) {
                await removeUploaded(result.uploaded);
                toast.error(`Envoi des photos impossible : ${result.error}`);
                return;
            }
            paths = result.paths;
        }

        const coverPath = coverBlob.length ? paths[0] : image.kind === "existing" ? image.path : null;
        const galleryPaths = paths.slice(coverBlob.length);
        const newPathByKey = new Map(newPhotos.map((item, index) => [item.key, galleryPaths[index]]));
        const galleryInput = isEvent
            ? gallery.map((item) => ({
                  path: item.kind === "existing" ? item.path : newPathByKey.get(item.key)!,
                  legende: item.legende.trim(),
              }))
            : [];

        // 2. Enregistrement (la galerie suit l'ordre affiché).
        const result = await savePublication({
            id: publication?.id,
            values: formValues,
            imagePath: coverPath,
            gallery: galleryInput,
        });

        if (!result.ok) {
            if (result.savedId) {
                // Publication enregistrée, galerie non : seules les photos de galerie sont orphelines.
                await removeUploaded(galleryPaths);
                toast.error(result.error);
                router.push(`/admin/${result.savedId}`);
                router.refresh();
                return;
            }
            await removeUploaded(paths);
            toast.error(result.error);
            return;
        }

        toast.success(publication ? "Modifications enregistrées." : "Publication créée.");
        router.push("/admin");
        router.refresh();
    }

    const descriptionLength = values.description?.trim().length ?? 0;
    const recapLength = values.recap?.trim().length ?? 0;
    const busy = isSubmitting || preparing;
    const isEvent = values.kind === "evenement";
    const isPast =
        isEvent &&
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(values.startsAt) &&
        statusOf(localInputToIso(values.startsAt), localInputToIso(values.endsAt), new Date()) === "passe";

    return (
        <div className={styles.formLayout}>
            <form onSubmit={handleSubmit(onSubmit)} className={`${styles.panel} ${styles.form}`} noValidate>
                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Type</legend>
                    <div className={styles.kindChoice}>
                        {KIND_OPTIONS.map((option) => (
                            <label
                                key={option.value}
                                className={`${styles.kindOption} ${values.kind === option.value ? styles.kindOptionActive : ""}`}
                            >
                                <input type="radio" value={option.value} {...register("kind")} />
                                <span className={styles.kindTitle}>{option.title}</span>
                                <span className={styles.kindHelp}>{option.help}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Contenu</legend>

                    <div className={styles.field}>
                        <label htmlFor="title" className={styles.label}>
                            Titre
                        </label>
                        <input
                            id="title"
                            className={`${styles.input} ${errors.title ? styles.inputError : ""}`}
                            maxLength={120}
                            {...register("title")}
                        />
                        {errors.title && <p className={styles.error}>{errors.title.message}</p>}
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="description" className={styles.label}>
                            Description courte
                        </label>
                        <textarea
                            id="description"
                            className={`${styles.input} ${styles.textarea} ${errors.description ? styles.inputError : ""}`}
                            {...register("description")}
                        />
                        <p className={styles.hint}>
                            <span>Deux ou trois phrases : elles s’affichent telles quelles sur la carte.</span>
                            <span className={descriptionLength > 280 ? styles.counterOver : ""}>{descriptionLength}/280</span>
                        </p>
                        {errors.description && <p className={styles.error}>{errors.description.message}</p>}
                    </div>

                    <div className={styles.field}>
                        <span className={styles.label}>
                            Photo <span className={styles.optional}>(facultative)</span>
                        </span>
                        <div className={styles.imagePicker}>
                            <div className={styles.imagePreview}>
                                {image.kind === "none" ? (
                                    <span className={styles.imageEmpty}>Aucune photo — un visuel aux couleurs du site sera affiché</span>
                                ) : (
                                    <Image src={image.url} alt="" fill sizes="192px" unoptimized={image.kind === "new"} />
                                )}
                            </div>
                            <div className={styles.imageActions}>
                                <div className={styles.imageButtons}>
                                    <button
                                        type="button"
                                        className={styles.secondaryButton}
                                        onClick={() => fileInput.current?.click()}
                                        disabled={busy}
                                    >
                                        {preparing ? "Préparation…" : image.kind === "none" ? "Choisir une photo" : "Remplacer"}
                                    </button>
                                    {image.kind !== "none" && (
                                        <button
                                            type="button"
                                            className={styles.dangerButton}
                                            onClick={() => setImage({ kind: "none" })}
                                            disabled={busy}
                                        >
                                            Retirer
                                        </button>
                                    )}
                                </div>
                                <span>JPEG, PNG ou WebP. Format paysage conseillé (3:2) ; l’image est allégée avant l’envoi.</span>
                                <input
                                    ref={fileInput}
                                    type="file"
                                    accept={ACCEPTED_IMAGE_TYPES.join(",")}
                                    className="sr-only"
                                    tabIndex={-1}
                                    aria-hidden
                                    onChange={onPickImage}
                                />
                            </div>
                        </div>
                    </div>
                </fieldset>

                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>{isEvent ? "Inscription" : "Lien"}</legend>
                    <div className={styles.fieldRow}>
                        <div className={styles.field}>
                            <label htmlFor="linkUrl" className={styles.label}>
                                {isEvent ? "Lien du formulaire d’inscription" : "Adresse du lien"}{" "}
                                {isEvent && <span className={styles.optional}>(facultatif)</span>}
                            </label>
                            <input
                                id="linkUrl"
                                type="url"
                                inputMode="url"
                                placeholder={
                                    isEvent ? "https://forms.gle/… ou autre formulaire" : "https://academy.afriai.solutions/formations/…"
                                }
                                className={`${styles.input} ${errors.linkUrl ? styles.inputError : ""}`}
                                {...register("linkUrl")}
                            />
                            {errors.linkUrl && <p className={styles.error}>{errors.linkUrl.message}</p>}
                        </div>
                        <div className={styles.field}>
                            <label htmlFor="linkLabel" className={styles.label}>
                                Texte du bouton <span className={styles.optional}>(facultatif)</span>
                            </label>
                            <input
                                id="linkLabel"
                                placeholder={DEFAULT_LINK_LABEL[values.kind]}
                                maxLength={40}
                                className={`${styles.input} ${errors.linkLabel ? styles.inputError : ""}`}
                                {...register("linkLabel")}
                            />
                            {errors.linkLabel && <p className={styles.error}>{errors.linkLabel.message}</p>}
                        </div>
                    </div>
                </fieldset>

                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Date et lieu</legend>
                    <div className={styles.fieldRow}>
                        <div className={styles.field}>
                            <label htmlFor="startsAt" className={styles.label}>
                                Début{" "}
                                {values.kind === "formation" && <span className={styles.optional}>(facultatif)</span>}
                            </label>
                            <input
                                id="startsAt"
                                type="datetime-local"
                                className={`${styles.input} ${errors.startsAt ? styles.inputError : ""}`}
                                {...register("startsAt")}
                            />
                            {errors.startsAt && <p className={styles.error}>{errors.startsAt.message}</p>}
                        </div>
                        <div className={styles.field}>
                            <label htmlFor="endsAt" className={styles.label}>
                                Fin <span className={styles.optional}>(facultative)</span>
                            </label>
                            <input
                                id="endsAt"
                                type="datetime-local"
                                className={`${styles.input} ${errors.endsAt ? styles.inputError : ""}`}
                                {...register("endsAt")}
                            />
                            {errors.endsAt && <p className={styles.error}>{errors.endsAt.message}</p>}
                        </div>
                    </div>
                    <p className={styles.hint}>
                        <span>
                            Heure de Dakar (GMT). Sans date de fin, l’événement passe dans « Passés » le lendemain.
                        </span>
                    </p>
                    <div className={styles.fieldRow}>
                        <div className={styles.field}>
                            <label htmlFor="location" className={styles.label}>
                                Lieu
                            </label>
                            <select
                                id="location"
                                className={`${styles.input} ${styles.select} ${
                                    errors.location ? styles.inputError : ""
                                }`}
                                {...register("location")}
                            >
                                {LOCATION_PRESETS.map((preset) => (
                                    <option key={preset} value={preset}>
                                        {preset}
                                    </option>
                                ))}
                                {legacyLocation && (
                                    <option value={legacyLocation} disabled>
                                        {legacyLocation} (à remplacer)
                                    </option>
                                )}
                            </select>
                            {errors.location && <p className={styles.error}>{errors.location.message}</p>}
                        </div>
                    </div>
                </fieldset>

                {isEvent && (
                    <fieldset className={`${styles.fieldset} ${isPast ? styles.fieldsetHighlight : ""}`}>
                        <legend className={styles.legend}>Après l’événement</legend>
                        <p className={styles.hint}>
                            <span>
                                {isPast
                                    ? "L’événement est passé : ajoutez le compte rendu et les photos pour montrer la participation d’AfriAI."
                                    : "À compléter une fois l’événement terminé. Les photos s’affichent sur la page de l’événement."}
                            </span>
                        </p>

                        <div className={styles.fieldRow}>
                            <div className={styles.field}>
                                <label htmlFor="participation" className={styles.label}>
                                    Rôle d’AfriAI <span className={styles.optional}>(facultatif)</span>
                                </label>
                                <select
                                    id="participation"
                                    className={`${styles.input} ${styles.select}`}
                                    {...register("participation")}
                                >
                                    <option value="">Non précisé</option>
                                    {PARTICIPATIONS.map((option) => (
                                        <option key={option.value} value={option.value}>
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className={styles.field}>
                            <label htmlFor="recap" className={styles.label}>
                                Compte rendu <span className={styles.optional}>(facultatif)</span>
                            </label>
                            <textarea
                                id="recap"
                                rows={6}
                                placeholder="Ce qu’AfriAI y a présenté, les temps forts, les chiffres…"
                                className={`${styles.input} ${styles.textarea} ${errors.recap ? styles.inputError : ""}`}
                                {...register("recap")}
                            />
                            <p className={styles.hint}>
                                <span>Une ligne vide sépare deux paragraphes.</span>
                                <span className={recapLength > RECAP_MAX_LENGTH ? styles.counterOver : ""}>
                                    {recapLength}/{RECAP_MAX_LENGTH}
                                </span>
                            </p>
                            {errors.recap && <p className={styles.error}>{errors.recap.message}</p>}
                        </div>

                        <GalleryEditor items={gallery} onChange={setGallery} disabled={isSubmitting} />
                    </fieldset>
                )}

                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Diffusion</legend>
                    <label className={styles.checkbox}>
                        <input type="checkbox" {...register("isPublished")} />
                        <span className={styles.checkboxText}>
                            <strong>Publier sur le site</strong>
                            <span className={styles.kindHelp}>Décoché : enregistré comme brouillon, invisible du public.</span>
                        </span>
                    </label>
                    <label className={styles.checkbox}>
                        <input type="checkbox" {...register("isFeatured")} />
                        <span className={styles.checkboxText}>
                            <strong>Mettre en avant sur l’accueil</strong>
                            <span className={styles.kindHelp}>
                                Les publications mises en avant (et publiées) passent en tête de la section d’accueil.
                            </span>
                        </span>
                    </label>
                </fieldset>

                <div className={styles.formFooter}>
                    <Link href="/admin" className={styles.secondaryButton}>
                        Annuler
                    </Link>
                    <button type="submit" className={styles.primaryButton} disabled={busy}>
                        {uploadProgress
                            ? `Envoi des photos ${uploadProgress.done}/${uploadProgress.total}…`
                            : isSubmitting
                              ? "Enregistrement…"
                              : publication
                                ? "Enregistrer"
                                : "Créer la publication"}
                    </button>
                </div>
            </form>

            <aside className={styles.previewColumn} aria-label="Aperçu de la carte">
                <span className={styles.previewLabel}>Aperçu sur le site</span>
                <EventCard event={previewItem} preview />
            </aside>
        </div>
    );
}
