import type { NextConfig } from "next";

// Photos des événements et formations : bucket public Supabase `vitrine-medias`.
const supabaseHost = supabaseHostname(process.env.NEXT_PUBLIC_SUPABASE_URL);

/**
 * Hôte du projet Supabase. Absente : le site se construit sans admin ni
 * événements. Présente mais invalide (nom de la variable collé à la place de
 * sa valeur, par exemple) : le build s'arrête avec un message clair, plutôt
 * que de déployer une admin en erreur. La valeur reçue n'est pas affichée.
 */
function supabaseHostname(value: string | undefined) {
    if (!value) return undefined;
    let url: URL | undefined;
    try {
        url = new URL(value);
    } catch {
        // Adresse illisible : traitée ci-dessous.
    }
    if (!url || url.protocol !== "https:") {
        throw new Error(
            "NEXT_PUBLIC_SUPABASE_URL est invalide : attendu une adresse du type https://<projet>.supabase.co. " +
                "Corrigez sa valeur dans les variables d'environnement (Vercel : Settings → Environment Variables), puis redéployez.",
        );
    }
    return url.hostname;
}

const nextConfig: NextConfig = {
    images: {
        remotePatterns: supabaseHost
            ? [
                  {
                      protocol: "https",
                      hostname: supabaseHost,
                      pathname: "/storage/v1/object/public/vitrine-medias/**",
                  },
              ]
            : [],
    },
    async headers() {
        return [
            {
                source: "/:path*",
                headers: [
                    {
                        key: "Strict-Transport-Security",
                        value: "max-age=31536000; includeSubDomains",
                    },
                    {
                        // script-src www.googletagmanager.com : Google Analytics (gtag.js).
                        // img-src blob: : aperçus des photos choisies dans l'admin avant l'envoi.
                        key: "Content-Security-Policy",
                        value: "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net https://cdn.vercel-analytics.com https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https:; font-src 'self' data:; connect-src 'self' https:; frame-src https://www.google.com;",
                    },
                    {
                        key: "X-Frame-Options",
                        value: "SAMEORIGIN",
                    },
                    {
                        key: "X-Content-Type-Options",
                        value: "nosniff",
                    },
                    {
                        key: "Referrer-Policy",
                        value: "strict-origin-when-cross-origin",
                    },
                    {
                        key: "Permissions-Policy",
                        value: "camera=(), microphone=(), geolocation=()",
                    },
                ],
            },
        ];
    },
};

export default nextConfig;
