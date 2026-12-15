import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, VITRINE_SCHEMA } from "@/lib/supabase/config";

/**
 * Client anonyme pour les pages publiques. Sans cookies ni session : les
 * pages restent statiques (ISR) et le RLS ne laisse voir que les
 * publications publiées.
 */
export function createPublicClient() {
    return createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        db: { schema: VITRINE_SCHEMA },
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
}
