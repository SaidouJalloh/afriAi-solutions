import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

/**
 * Espace admin uniquement : rafraîchit la session Supabase (les Server
 * Components ne peuvent pas écrire de cookies) et renvoie vers la page de
 * connexion quiconque n'est pas admin. Chaque page et chaque action
 * revérifient côté serveur ; le RLS reste la garantie finale.
 */
export async function proxy(request: NextRequest) {
    let response = NextResponse.next({ request });

    const supabase = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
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
    const isAdmin = data?.claims?.app_metadata?.vitrine_role === "admin";
    const isLoginPage = request.nextUrl.pathname === "/admin/connexion";

    if (isAdmin === isLoginPage) {
        const target = request.nextUrl.clone();
        target.pathname = isAdmin ? "/admin" : "/admin/connexion";
        target.search = "";
        const redirect = NextResponse.redirect(target);
        response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
        return redirect;
    }

    return response;
}

export const config = {
    matcher: ["/admin/:path*"],
};
