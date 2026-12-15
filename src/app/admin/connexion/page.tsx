import Image from "next/image";
import styles from "@/app/admin/admin.module.scss";
import LoginForm from "@/app/admin/connexion/login-form";

export const metadata = { title: "Connexion" };

export default function AdminLoginPage() {
    return (
        <div className={styles.loginPage}>
            <div className={styles.loginCard}>
                <div className={styles.loginBrand}>
                    <Image src="/logo.png" alt="" width={40} height={40} />
                    <div>
                        <h1 className={styles.loginTitle}>Administration</h1>
                        <p className={styles.loginText}>Événements et formations du site</p>
                    </div>
                </div>
                <LoginForm />
            </div>
        </div>
    );
}
