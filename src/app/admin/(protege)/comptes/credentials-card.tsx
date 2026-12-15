"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import styles from "@/app/admin/admin.module.scss";

/**
 * Identifiants à transmettre au rédacteur. Affichés une seule fois : le mot
 * de passe provisoire n'est conservé nulle part en clair.
 */
export default function CredentialsCard({
    nom,
    email,
    password,
    onClose,
}: {
    nom: string;
    email: string;
    password: string;
    onClose: () => void;
}) {
    const [copied, setCopied] = useState(false);
    const loginUrl = `${window.location.origin}/admin/connexion`;
    const message = [
        `Bonjour ${nom},`,
        "",
        "Votre accès rédacteur à l’administration d’AfriAI Solutions :",
        `- Adresse : ${loginUrl}`,
        `- E-mail : ${email}`,
        `- Mot de passe provisoire : ${password}`,
        "",
        "Vous devrez choisir votre propre mot de passe à la première connexion.",
    ].join("\n");

    async function copy() {
        try {
            await navigator.clipboard.writeText(message);
            setCopied(true);
            toast.success("Message copié.");
        } catch {
            toast.error("Copie impossible : sélectionnez le texte à la main.");
        }
    }

    return (
        <div className={styles.credentials} role="status">
            <div className={styles.credentialsHeader}>
                <p className={styles.credentialsTitle}>Identifiants de {nom}</p>
                <p className={styles.hint}>
                    Transmettez-les par un canal privé. Le mot de passe provisoire ne sera plus affiché.
                </p>
            </div>
            <pre className={styles.credentialsText}>{message}</pre>
            <div className={styles.imageButtons}>
                <button type="button" className={styles.primaryButton} onClick={copy}>
                    {copied ? "Copié ✓" : "Copier le message"}
                </button>
                <button type="button" className={styles.secondaryButton} onClick={onClose}>
                    Fermer
                </button>
            </div>
        </div>
    );
}
