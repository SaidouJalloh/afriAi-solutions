"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import styles from "@/app/admin/admin.module.scss";
import { deletePublication, setFeatured, setPublished, type ActionResult } from "@/app/admin/actions";

export default function RowActions({
    id,
    title,
    isPublished,
    isFeatured,
}: {
    id: string;
    title: string;
    isPublished: boolean;
    isFeatured: boolean;
}) {
    const [pending, startTransition] = useTransition();
    const [confirmDelete, setConfirmDelete] = useState(false);

    // Le bouton « Confirmer » se désarme seul après quelques secondes.
    useEffect(() => {
        if (!confirmDelete) return;
        const timer = setTimeout(() => setConfirmDelete(false), 4000);
        return () => clearTimeout(timer);
    }, [confirmDelete]);

    const run = (action: () => Promise<ActionResult>, success: string) =>
        startTransition(async () => {
            const result = await action();
            if (result.ok) toast.success(success);
            else toast.error(result.error);
        });

    return (
        <div className={styles.rowActions}>
            <Link href={`/admin/${id}`} className={styles.actionButton}>
                Modifier
            </Link>
            <button
                type="button"
                className={`${styles.actionButton} ${isPublished ? styles.actionButtonActive : ""}`}
                disabled={pending}
                onClick={() =>
                    run(() => setPublished(id, !isPublished), isPublished ? "Publication retirée du site." : "Publié sur le site.")
                }
            >
                {isPublished ? "Dépublier" : "Publier"}
            </button>
            <button
                type="button"
                className={`${styles.actionButton} ${isFeatured ? styles.actionButtonActive : ""}`}
                disabled={pending}
                aria-pressed={isFeatured}
                title="Afficher sur la page d’accueil"
                onClick={() =>
                    run(() => setFeatured(id, !isFeatured), isFeatured ? "Retiré de l’accueil." : "Mis en avant sur l’accueil.")
                }
            >
                {isFeatured ? "★ En avant" : "☆ Mettre en avant"}
            </button>
            <button
                type="button"
                className={`${styles.dangerButton} ${confirmDelete ? styles.dangerButtonConfirm : ""}`}
                disabled={pending}
                aria-label={confirmDelete ? `Confirmer la suppression de « ${title} »` : `Supprimer « ${title} »`}
                onClick={() => {
                    if (!confirmDelete) return setConfirmDelete(true);
                    setConfirmDelete(false);
                    run(() => deletePublication(id), "Publication supprimée.");
                }}
            >
                {confirmDelete ? "Confirmer ?" : "Supprimer"}
            </button>
        </div>
    );
}
