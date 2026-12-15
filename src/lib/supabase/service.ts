import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL, VITRINE_SCHEMA } from "@/lib/supabase/config";

/**
 * Client « service » (clé secrète) : contourne le RLS. Réservé à la gestion
 * des comptes (Auth admin) et au drapeau de mot de passe provisoire, toujours
 * APRÈS un contrôle explicite du rôle de l'appelant. Jamais pour les
 * publications, qui passent par le client de session et le RLS.
 *
 * La clé ne doit exister que côté serveur : pas de préfixe NEXT_PUBLIC_.
 */
export function isServiceConfigured() {
    return Boolean(process.env.SUPABASE_SECRET_KEY);
}

export function createServiceClient() {
    const secretKey = process.env.SUPABASE_SECRET_KEY;
    if (!secretKey) {
        throw new Error("SUPABASE_SECRET_KEY manquante : la gestion des comptes est indisponible.");
    }
    return createClient(SUPABASE_URL, secretKey, {
        db: { schema: VITRINE_SCHEMA },
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
}
