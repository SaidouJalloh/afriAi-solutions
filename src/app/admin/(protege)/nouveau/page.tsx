import Link from "next/link";
import styles from "@/app/admin/admin.module.scss";
import PublicationForm from "@/app/admin/(protege)/publication-form";

export const metadata = { title: "Nouvelle publication" };

export default function NewPublicationPage() {
    return (
        <>
            <div className={styles.pageHeader}>
                <div>
                    <Link href="/admin" className={styles.backLink}>
                        ← Toutes les publications
                    </Link>
                    <h1 className={styles.pageTitle}>Nouvelle publication</h1>
                </div>
            </div>
            <PublicationForm />
        </>
    );
}
