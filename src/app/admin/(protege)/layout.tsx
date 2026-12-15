import Image from "next/image";
import Link from "next/link";
import styles from "@/app/admin/admin.module.scss";
import { requireStaff } from "@/lib/auth/staff";
import { ROLE_LABEL } from "@/lib/auth/roles";
import { signOut } from "@/app/admin/actions";
import AdminNav from "@/app/admin/(protege)/admin-nav";

export default async function ProtectedAdminLayout({ children }: { children: React.ReactNode }) {
    const staff = await requireStaff();

    const links = [
        { href: "/admin", label: "Publications" },
        ...(staff.role === "admin" ? [{ href: "/admin/comptes", label: "Comptes" }] : []),
        { href: "/admin/mot-de-passe", label: "Mot de passe" },
    ];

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
                        <span className={styles.topbarUser} title={staff.email}>
                            {staff.nom} <span className={styles.topbarRole}>· {ROLE_LABEL[staff.role]}</span>
                        </span>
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
                {!staff.mustChangePassword && <AdminNav links={links} />}
            </header>
            <main className={styles.main}>{children}</main>
        </div>
    );
}
