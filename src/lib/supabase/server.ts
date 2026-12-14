import "server-only";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, VITRINE_SCHEMA } from "@/lib/supabase/config";

/**
 * Client lié à la session de l'admin (cookies). Les requêtes partent avec son
 * jeton : le RLS applique les droits admin, rien n'est contourné côté code.
 */
export async function createSessionClient() {
    const cookieStore = await cookies();

    return createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        db: { schema: VITRINE_SCHEMA },
        cookies: {
            getAll() {
                return cookieStore.getAll();
            },
            setAll(cookiesToSet) {
                try {
                    cookiesToSet.forEach(({ name, value, options }) => cookieStore.set(name, value, options));
                } catch {
                    // Appel depuis un Server Component : les cookies y sont en
                    // lecture seule. Le proxy (src/proxy.ts) rafraîchit la session.
                }
            },
        },
    });
}
