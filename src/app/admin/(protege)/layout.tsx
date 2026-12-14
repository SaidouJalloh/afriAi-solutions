import Image from "next/image";
import Link from "next/link";
import styles from "@/app/admin/admin.module.scss";
import { requireAdmin } from "@/lib/auth/admin";
import { signOut } from "@/app/admin/actions";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
    const admin = await requireAdmin();

    return (
        <div className={styles.shell}>
            <header className={styles.topbar}>
                <div className={styles.topbarInner}>
                    <Link href="/admin" className={styles.brand}>
                        <Image src="/logo.png" alt="" width={32} height={32} />
                        <span>
                            AfriAI Solutions <span className={styles.brandSub}>· Administration</span>
                        </span>
                    </Link>
                    <div className={styles.topbarActions}>
                        <span className={styles.topbarEmail}>{admin.email}</span>
                        <a href="/evenements" target="_blank" rel="noopener" className={styles.topbarLink}>
                            Voir le site
                        </a>
                        <form action={signOut}>
                            <button type="submit" className={styles.logoutButton}>
                                Se déconnecter
                            </button>
                        </form>
                    </div>
                </div>
            </header>
            <main className={styles.main}>{children}</main>
        </div>
    );
}
