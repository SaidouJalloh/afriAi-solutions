"use client";

import { useEffect, useState, useTransition } from "react";
import toast from "react-hot-toast";
import styles from "@/app/admin/admin.module.scss";
import { removeRedacteur, resetRedacteurPassword } from "@/app/admin/(protege)/comptes/actions";
import { generateTemporaryPassword } from "@/lib/auth/generate-password";
import CredentialsCard from "@/app/admin/(protege)/comptes/credentials-card";

export default function AccountActions({ userId, nom, email }: { userId: string; nom: string; email: string }) {
    const [pending, startTransition] = useTransition();
    const [confirmRemove, setConfirmRemove] = useState(false);
    const [newPassword, setNewPassword] = useState<string | null>(null);

    useEffect(() => {
        if (!confirmRemove) return;
        const timer = setTimeout(() => setConfirmRemove(false), 4000);
        return () => clearTimeout(timer);
    }, [confirmRemove]);

    function resetPassword() {
        const password = generateTemporaryPassword();
        startTransition(async () => {
            const result = await resetRedacteurPassword(userId, password);
            if (!result.ok) return void toast.error(result.error);
            toast.success("Nouveau mot de passe provisoire défini.");
            setNewPassword(password);
        });
    }

    function remove() {
        startTransition(async () => {
            const result = await removeRedacteur(userId);
            if (!result.ok) return void toast.error(result.error);
            toast.success(`Compte de ${nom} retiré.`);
        });
    }

    return (
        <>
            <div className={styles.rowActions}>
                <button type="button" className={styles.actionButton} disabled={pending} onClick={resetPassword}>
                    Nouveau mot de passe provisoire
                </button>
                <button
                    type="button"
                    className={`${styles.dangerButton} ${confirmRemove ? styles.dangerButtonConfirm : ""}`}
                    disabled={pending}
                    aria-label={confirmRemove ? `Confirmer le retrait de ${nom}` : `Retirer le compte de ${nom}`}
                    onClick={() => {
                        if (!confirmRemove) return setConfirmRemove(true);
                        setConfirmRemove(false);
                        remove();
                    }}
                >
                    {confirmRemove ? "Confirmer ?" : "Retirer"}
                </button>
            </div>
            {newPassword && (
                <div className={styles.rowFull}>
                    <CredentialsCard nom={nom} email={email} password={newPassword} onClose={() => setNewPassword(null)} />
                </div>
            )}
        </>
    );
}
