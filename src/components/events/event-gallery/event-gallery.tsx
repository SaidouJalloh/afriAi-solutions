"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import styles from "@components/events/event-gallery/event-gallery.module.scss";
import type { EventPhoto } from "@/data/events";

/**
 * Galerie d'un événement : vignettes, puis visionneuse plein écran (<dialog>
 * natif : piège du focus, Échap, retour du focus à la vignette). Flèches du
 * clavier et balayage sur mobile.
 */
export default function EventGallery({ photos, title }: { photos: EventPhoto[]; title: string }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [current, setCurrent] = useState<number | null>(null);
    const touchStart = useRef<number | null>(null);

    const open = (index: number) => {
        setCurrent(index);
        dialog.current?.showModal();
    };
    const close = () => dialog.current?.close();

    const step = useCallback(
        (delta: number) => setCurrent((index) => (index === null ? null : (index + delta + photos.length) % photos.length)),
        [photos.length],
    );

    useEffect(() => {
        if (current === null) return;
        const onKey = (event: KeyboardEvent) => {
            if (event.key === "ArrowRight") step(1);
            if (event.key === "ArrowLeft") step(-1);
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [current, step]);

    const photo = current === null ? null : photos[current];
    const altFor = (index: number) => photos[index].legende || `${title} — photo ${index + 1}`;

    return (
        <>
            <ul className={styles.photoGrid}>
                {photos.map((item, index) => (
                    <li key={item.url} className={styles.item}>
                        <button
                            type="button"
                            className={styles.thumb}
                            onClick={() => open(index)}
                            aria-label={`Agrandir la photo ${index + 1} sur ${photos.length}`}
                        >
                            <Image
                                src={item.url}
                                alt={altFor(index)}
                                fill
                                sizes="(min-width: 1025px) 22vw, (min-width: 640px) 33vw, 50vw"
                                className={styles.thumbImage}
                            />
                        </button>
                        {item.legende && <p className={styles.caption}>{item.legende}</p>}
                    </li>
                ))}
            </ul>

            <dialog
                ref={dialog}
                className={styles.dialog}
                aria-label={`Photos — ${title}`}
                onClose={() => setCurrent(null)}
                onClick={(event) => {
                    // Clic sur le fond (hors image et boutons) : fermeture.
                    if (event.target === event.currentTarget) close();
                }}
                onTouchStart={(event) => {
                    touchStart.current = event.touches[0].clientX;
                }}
                onTouchEnd={(event) => {
                    if (touchStart.current === null) return;
                    const delta = event.changedTouches[0].clientX - touchStart.current;
                    touchStart.current = null;
                    if (Math.abs(delta) > 50) step(delta < 0 ? 1 : -1);
                }}
            >
                {photo && current !== null && (
                    <div className={styles.viewer}>
                        <div className={styles.toolbar}>
                            <span aria-live="polite">
                                {current + 1} / {photos.length}
                            </span>
                            <button type="button" className={styles.iconButton} onClick={close} aria-label="Fermer">
                                ✕
                            </button>
                        </div>

                        <figure className={styles.figure}>
                            <div className={styles.frame}>
                                <Image
                                    key={photo.url}
                                    src={photo.url}
                                    alt={altFor(current)}
                                    fill
                                    sizes="100vw"
                                    className={styles.fullImage}
                                    priority
                                />
                            </div>
                            {photo.legende && <figcaption className={styles.fullCaption}>{photo.legende}</figcaption>}
                        </figure>

                        {photos.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    className={`${styles.iconButton} ${styles.prev}`}
                                    onClick={() => step(-1)}
                                    aria-label="Photo précédente"
                                >
                                    ‹
                                </button>
                                <button
                                    type="button"
                                    className={`${styles.iconButton} ${styles.next}`}
                                    onClick={() => step(1)}
                                    aria-label="Photo suivante"
                                >
                                    ›
                                </button>
                            </>
                        )}
                    </div>
                )}
            </dialog>
        </>
    );
}
