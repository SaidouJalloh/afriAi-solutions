"use client";

import { useState, useTransition } from "react";
import toast from "react-hot-toast";
import styles from "@/app/admin/admin.module.scss";
import { createRedacteur } from "@/app/admin/(protege)/comptes/actions";
import { generateTemporaryPassword } from "@/lib/auth/generate-password";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/roles";
import CredentialsCard from "@/app/admin/(protege)/comptes/credentials-card";

type Created = { nom: string; email: string; password: string };

export default function CreateAccountForm({ disabled }: { disabled: boolean }) {
    const [pending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);
    const [created, setCreated] = useState<Created | null>(null);
    const [nom, setNom] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState(() => generateTemporaryPassword());

    function onSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError(null);
        startTransition(async () => {
            const result = await createRedacteur({ nom, email, password });
            if (!result.ok) {
                setError(result.error);
                return;
            }
            toast.success("Compte rédacteur créé.");
            setCreated({ nom: nom.trim(), email: email.trim().toLowerCase(), password });
            setNom("");
            setEmail("");
            setPassword(generateTemporaryPassword());
        });
    }

    if (created) {
        return <CredentialsCard {...created} onClose={() => setCreated(null)} />;
    }

    return (
        <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
            {error && (
                <p role="alert" className={styles.loginError}>
                    {error}
                </p>
            )}
            <div className={styles.fieldRow}>
                <div className={styles.field}>
                    <label htmlFor="nom" className={styles.label}>
                        Nom
                    </label>
                    <input
                        id="nom"
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                        maxLength={80}
                        autoComplete="off"
                        placeholder="Ex. Awa Ndiaye"
                        className={styles.input}
                        disabled={disabled}
                    />
                </div>
                <div className={styles.field}>
                    <label htmlFor="email" className={styles.label}>
                        E-mail
                    </label>
                    <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="off"
                        placeholder="prenom.nom@exemple.com"
                        className={styles.input}
                        disabled={disabled}
                    />
                </div>
            </div>
            <div className={styles.field}>
                <label htmlFor="temp-password" className={styles.label}>
                    Mot de passe provisoire
                </label>
                <div className={styles.inlineField}>
                    <input
                        id="temp-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        minLength={PASSWORD_MIN_LENGTH}
                        autoComplete="off"
                        spellCheck={false}
                        aria-describedby="temp-password-hint"
                        className={`${styles.input} ${styles.mono}`}
                        disabled={disabled}
                    />
                    <button
                        type="button"
                        className={styles.secondaryButton}
                        onClick={() => setPassword(generateTemporaryPassword())}
                        disabled={disabled}
                    >
                        Générer
                    </button>
                </div>
                <p id="temp-password-hint" className={styles.hint}>
                    Au moins {PASSWORD_MIN_LENGTH} caractères. Le rédacteur devra le remplacer à sa première connexion.
                </p>
            </div>
            <div>
                <button type="submit" className={styles.primaryButton} disabled={pending || disabled}>
                    {pending ? "Création…" : "Créer le compte rédacteur"}
                </button>
            </div>
        </form>
    );
}
