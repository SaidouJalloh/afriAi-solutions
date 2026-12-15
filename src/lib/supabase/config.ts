// Configuration Supabase de la vitrine.
//
// Projet partagé avec AfriAI Academy : la vitrine ne lit et n'écrit que dans
// le schéma `vitrine` (Academy garde `public`, via Prisma). Seules des valeurs
// publiques sont utilisées ici — URL du projet et clé « publishable » — la
// sécurité repose sur les droits et le RLS définis en base
// (supabase/migrations/*_vitrine_publications.sql).

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export const VITRINE_SCHEMA = "vitrine";
export const MEDIA_BUCKET = "vitrine-medias";

/**
 * Problème de configuration à signaler, ou null si tout va bien. Ne renvoie
 * jamais la valeur reçue : une clé collée par erreur finirait dans les logs.
 */
export function supabaseConfigProblem(): string | null {
    if (SUPABASE_URL === "") return "NEXT_PUBLIC_SUPABASE_URL est absente.";
    if (!isHttpsUrl(SUPABASE_URL)) {
        return "NEXT_PUBLIC_SUPABASE_URL n'est pas une adresse https:// (attendu : https://<projet>.supabase.co).";
    }
    if (SUPABASE_PUBLISHABLE_KEY === "") return "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY est absente.";
    return null;
}

export function isSupabaseConfigured() {
    return supabaseConfigProblem() === null;
}

function isHttpsUrl(value: string) {
    try {
        return new URL(value).protocol === "https:";
    } catch {
        return false;
    }
}

/** URL publique d'une image du bucket, à partir de son chemin en base. */
export function mediaPublicUrl(path: string) {
    return `${SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${path}`;
}
