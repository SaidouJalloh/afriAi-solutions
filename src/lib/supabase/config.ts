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

export function isSupabaseConfigured() {
    return SUPABASE_URL !== "" && SUPABASE_PUBLISHABLE_KEY !== "";
}

/** URL publique d'une image du bucket, à partir de son chemin en base. */
export function mediaPublicUrl(path: string) {
    return `${SUPABASE_URL}/storage/v1/object/public/${MEDIA_BUCKET}/${path}`;
}
