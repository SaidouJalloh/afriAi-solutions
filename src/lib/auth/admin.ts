import "server-only";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";

/**
 * L'admin de la vitrine : un compte Supabase Auth dont `app_metadata`
 * (non modifiable par l'utilisateur) porte `vitrine_role = "admin"`.
 * Le RLS applique la même règle en base ; ce contrôle-ci sert à l'interface
 * et aux messages d'erreur.
 */
export async function getAdmin() {
    const supabase = await createSessionClient();
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;
    if (!claims || claims.app_metadata?.vitrine_role !== "admin") return null;
    return { supabase, email: claims.email ?? "", userId: claims.sub };
}

export async function requireAdmin() {
    const admin = await getAdmin();
    if (!admin) redirect("/admin/connexion");
    return admin;
}
