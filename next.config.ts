import type { NextConfig } from "next";

// Photos des événements et formations : bucket public Supabase `vitrine-medias`.
const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
    ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
    : undefined;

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
};

export default nextConfig;
