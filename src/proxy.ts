import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, VITRINE_SCHEMA } from "@/lib/supabase/config";

const LOGIN = "/admin/connexion";
const PASSWORD = "/admin/mot-de-passe";
const HOME = "/admin";

/**
 * Espace admin uniquement : rafraîchit la session Supabase (les Server
 * Components ne peuvent pas écrire de cookies) et oriente selon la fiche du
 * membre dans `vitrine.membres` :
 *   - pas membre             → page de connexion ;
 *   - mot de passe provisoire → page de changement de mot de passe ;
 *   - rédacteur sur /admin/comptes → liste des publications.
 * Chaque page et chaque action revérifient côté serveur ; le RLS reste la
 * garantie finale.
 */
export async function proxy(request: NextRequest) {
    let response = NextResponse.next({ request });

    const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
        db: { schema: VITRINE_SCHEMA },
        cookies: {
            getAll() {
                return request.cookies.getAll();
            },
            setAll(cookiesToSet, headers) {
                cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                response = NextResponse.next({ request });
                cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
                Object.entries(headers ?? {}).forEach(([key, value]) => response.headers.set(key, value));
            },
        },
    });

    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub;
    const membre = userId
        ? (await supabase.from("membres").select("role, doit_changer_mdp").eq("user_id", userId).maybeSingle()).data
        : null;

    const path = request.nextUrl.pathname;
    let target: string | null = null;

    if (!membre) {
        if (path !== LOGIN) target = LOGIN;
    } else if (membre.doit_changer_mdp) {
        if (path !== PASSWORD) target = PASSWORD;
    } else if (path === LOGIN) {
        target = HOME;
    } else if (path.startsWith("/admin/comptes") && membre.role !== "admin") {
        target = HOME;
    }

    if (target) {
        const url = request.nextUrl.clone();
        url.pathname = target;
        url.search = "";
        const redirect = NextResponse.redirect(url);
        response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
        return redirect;
    }

    return response;
}

export const config = {
    matcher: ["/admin/:path*"],
};
