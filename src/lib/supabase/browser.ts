"use client";
import { createBrowserClient } from "@supabase/ssr";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, VITRINE_SCHEMA } from "@/lib/supabase/config";

/**
 * Client navigateur de l'espace admin — sert à envoyer les photos directement
 * dans le bucket (sans passer par une fonction serveur et sa limite de taille).
 * Il partage la session de l'admin via les cookies.
 */
export function createBrowserSupabase() {
    return createBrowserClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        db: { schema: VITRINE_SCHEMA },
    });
}
