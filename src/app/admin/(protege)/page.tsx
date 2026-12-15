import Image from "next/image";
import Link from "next/link";
import styles from "@/app/admin/admin.module.scss";
import { requireStaff } from "@/lib/auth/staff";
import { mediaPublicUrl } from "@/lib/supabase/config";
import {
    KIND_LABEL,
    PUBLICATION_COLUMNS,
    STATUS_LABEL,
    formatEventDate,
    statusOf,
    type PublicationRow,
} from "@/lib/publications/model";
import RowActions from "@/app/admin/(protege)/row-actions";

export const metadata = { title: "Publications" };

export default async function AdminPublicationsPage({
    searchParams,
}: {
    searchParams: Promise<{ mdp?: string }>;
}) {
    const { mdp } = await searchParams;
    const { supabase } = await requireStaff();
    const { data, error } = await supabase
        .from("publications")
        .select(`${PUBLICATION_COLUMNS}, publication_medias(id)`)
        .order("starts_at", { ascending: false, nullsFirst: true })
        .order("created_at", { ascending: false });

    const rows = (data ?? []) as (PublicationRow & { publication_medias: { id: string }[] })[];
    const now = new Date();
    const published = rows.filter((r) => r.is_published).length;
    const featured = rows.filter((r) => r.is_published && r.is_featured).length;

    return (
        <>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Événements et formations</h1>
                    <p className={styles.pageSubtitle}>
                        Ce qui est publié apparaît sur la page Événements ; ce qui est mis en avant, sur l’accueil.
                    </p>
                </div>
                <Link href="/admin/nouveau" className={styles.primaryButton}>
                    + Nouvelle publication
                </Link>
            </div>

            {mdp === "ok" && (
                <p role="status" className={styles.notice}>
                    Mot de passe enregistré.
                </p>
            )}

            <div className={styles.stats}>
                <span className={styles.stat}>
                    <span className={styles.statValue}>{rows.length}</span> au total
                </span>
                <span className={styles.stat}>
                    <span className={styles.statValue}>{published}</span> publiées
                </span>
                <span className={styles.stat}>
                    <span className={styles.statValue}>{featured}</span> mises en avant
                </span>
            </div>

            <section className={styles.panel} aria-label="Liste des publications">
                {error ? (
                    <p className={styles.emptyState} role="alert">
                        Lecture impossible : {error.message}
                    </p>
                ) : rows.length === 0 ? (
                    <div className={styles.emptyState}>
                        <p>Aucune publication pour l’instant.</p>
                        <Link href="/admin/nouveau" className={styles.primaryButton}>
                            Créer la première
                        </Link>
                    </div>
                ) : (
                    <ul className={styles.list}>
                        {rows.map((row) => {
                            const status = statusOf(row.starts_at, row.ends_at, now);
                            const statusLabel = STATUS_LABEL[status];
                            return (
                                <li key={row.id} className={styles.row}>
                                    <div className={styles.thumb}>
                                        {row.image_path ? (
                                            <Image src={mediaPublicUrl(row.image_path)} alt="" fill sizes="72px" />
                                        ) : (
                                            <span className={styles.thumbPlaceholder}>{KIND_LABEL[row.kind]}</span>
                                        )}
                                    </div>

                                    <div className={styles.rowMain}>
                                        <Link href={`/admin/${row.id}`} className={styles.rowTitle}>
                                            {row.title}
                                        </Link>
                                        <div className={styles.rowMeta}>
                                            <span
                                                className={`${styles.chip} ${
                                                    row.kind === "evenement" ? styles.chipEvenement : styles.chipFormation
                                                }`}
                                            >
                                                {KIND_LABEL[row.kind]}
                                            </span>
                                            <span>{row.location}</span>
                                            {row.publication_medias.length > 0 && (
                                                <span>
                                                    · {row.publication_medias.length} photo
                                                    {row.publication_medias.length > 1 ? "s" : ""}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <span className={styles.rowDate}>
                                        {row.starts_at ? formatEventDate(row.starts_at) : "Sans date"}
                                    </span>

                                    <div className={styles.rowStatus}>
                                        <span
                                            className={`${styles.chip} ${row.is_published ? styles.chipPublished : styles.chipDraft}`}
                                        >
                                            {row.is_published ? "Publié" : "Brouillon"}
                                        </span>
                                        {statusLabel && <span className={`${styles.chip} ${styles.chipMuted}`}>{statusLabel}</span>}
                                        {row.is_featured && (
                                            <span className={`${styles.chip} ${styles.chipFeatured}`}>★ Accueil</span>
                                        )}
                                    </div>

                                    <RowActions id={row.id} title={row.title} isPublished={row.is_published} isFeatured={row.is_featured} />
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>
        </>
    );
}
