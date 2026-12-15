import Link from "next/link";
import { notFound } from "next/navigation";
import { z } from "zod";
import styles from "@/app/admin/admin.module.scss";
import { requireStaff } from "@/lib/auth/staff";
import { PUBLICATION_COLUMNS, type PublicationRow } from "@/lib/publications/model";
import PublicationForm from "@/app/admin/(protege)/publication-form";

export const metadata = { title: "Modifier la publication" };

export default async function EditPublicationPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    if (!z.uuid().safeParse(id).success) notFound();

    const { supabase } = await requireStaff();
    const { data } = await supabase.from("publications").select(PUBLICATION_COLUMNS).eq("id", id).maybeSingle();
    if (!data) notFound();

    const publication = data as PublicationRow;

    return (
        <>
            <div className={styles.pageHeader}>
                <div>
                    <Link href="/admin" className={styles.backLink}>
                        ← Toutes les publications
                    </Link>
                    <h1 className={styles.pageTitle}>Modifier « {publication.title} »</h1>
                </div>
            </div>
            <PublicationForm publication={publication} />
        </>
    );
}
