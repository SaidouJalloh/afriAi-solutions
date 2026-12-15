// Rôles de l'équipe de la vitrine (partagé client / serveur).

export type StaffRole = "admin" | "redacteur";

export const ROLE_LABEL: Record<StaffRole, string> = {
    admin: "Administrateur",
    redacteur: "Rédacteur",
};

/** Longueur minimale de tout mot de passe fixé dans l'admin. */
export const PASSWORD_MIN_LENGTH = 10;
