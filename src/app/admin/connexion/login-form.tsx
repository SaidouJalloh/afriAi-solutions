"use client";

import { useActionState } from "react";
import styles from "@/app/admin/admin.module.scss";
import { signIn, type SignInState } from "@/app/admin/actions";

const initialState: SignInState = { error: null, email: "" };

export default function LoginForm() {
    const [state, formAction, pending] = useActionState(signIn, initialState);

    return (
        <form action={formAction} className="flex flex-col gap-4" noValidate>
            {state.error && (
                <p role="alert" className={styles.loginError}>
                    {state.error}
                </p>
            )}

            <div className={styles.field}>
                <label htmlFor="email" className={styles.label}>
                    Adresse e-mail
                </label>
                <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    required
                    defaultValue={state.email}
                    className={styles.input}
                />
            </div>

            <div className={styles.field}>
                <label htmlFor="password" className={styles.label}>
                    Mot de passe
                </label>
                <input
                    id="password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    className={styles.input}
                />
            </div>

            <button type="submit" className={styles.primaryButton} disabled={pending}>
                {pending ? "Connexion…" : "Se connecter"}
            </button>
        </form>
    );
}
