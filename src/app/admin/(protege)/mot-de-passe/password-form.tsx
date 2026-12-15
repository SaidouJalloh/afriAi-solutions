"use client";

import { useActionState } from "react";
import styles from "@/app/admin/admin.module.scss";
import { changePassword, type PasswordState } from "@/app/admin/actions";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/roles";

const initialState: PasswordState = { error: null };

export default function PasswordForm() {
    const [state, formAction, pending] = useActionState(changePassword, initialState);

    return (
        <form action={formAction} className="flex flex-col gap-4" noValidate>
            {state.error && (
                <p role="alert" className={styles.loginError}>
                    {state.error}
                </p>
            )}

            <div className={styles.field}>
                <label htmlFor="password" className={styles.label}>
                    Nouveau mot de passe
                </label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    minLength={PASSWORD_MIN_LENGTH}
                    required
                    aria-describedby="password-hint"
                    className={styles.input}
                />
                <p id="password-hint" className={styles.hint}>
                    Au moins {PASSWORD_MIN_LENGTH} caractères. Une phrase de plusieurs mots est plus sûre et plus
                    facile à retenir.
                </p>
            </div>

            <div className={styles.field}>
                <label htmlFor="confirm" className={styles.label}>
                    Confirmation
                </label>
                <input
                    id="confirm"
                    name="confirm"
                    type="password"
                    autoComplete="new-password"
                    required
                    className={styles.input}
                />
            </div>

            <button type="submit" className={styles.primaryButton} disabled={pending}>
                {pending ? "Enregistrement…" : "Enregistrer le mot de passe"}
            </button>
        </form>
    );
}
