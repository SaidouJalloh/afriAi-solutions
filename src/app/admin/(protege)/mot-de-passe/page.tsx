import styles from "@/app/admin/admin.module.scss";
import { requireStaff } from "@/lib/auth/staff";
import PasswordForm from "@/app/admin/(protege)/mot-de-passe/password-form";

export const metadata = { title: "Mot de passe" };

export default async function PasswordPage() {
    const staff = await requireStaff();

    return (
        <div className={styles.narrow}>
            <div>
                <h1 className={styles.pageTitle}>
                    {staff.mustChangePassword ? "Choisissez votre mot de passe" : "Changer de mot de passe"}
                </h1>
                <p className={styles.pageSubtitle}>
                    {staff.mustChangePassword
                        ? "Votre compte a été créé avec un mot de passe provisoire. Remplacez-le par un mot de passe personnel pour accéder à l’administration."
                        : `Compte ${staff.email}.`}
                </p>
            </div>
            <section className={`${styles.panel} ${styles.form}`}>
                <PasswordForm />
            </section>
        </div>
    );
}
