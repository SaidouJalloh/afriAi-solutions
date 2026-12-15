import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createSessionClient } from "@/lib/supabase/server";
import type { StaffRole } from "@/lib/auth/roles";

/**
 * Membre de l'équipe connecté : un compte Supabase Auth présent dans
 * `vitrine.membres`. Le RLS applique les mêmes droits en base ; ces contrôles
 * servent à l'interface, aux redirections et aux messages d'erreur.
 */
export type Staff = {
    supabase: Awaited<ReturnType<typeof createSessionClient>>;
    userId: string;
    email: string;
    nom: string;
    role: StaffRole;
    mustChangePassword: boolean;
};

/** Lu une seule fois par requête (layout, page et actions partagent le résultat). */
export const getStaff = cache(async (): Promise<Staff | null> => {
    const supabase = await createSessionClient();
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;
    if (!claims) return null;

    const { data: membre } = await supabase
        .from("membres")
        .select("nom, role, doit_changer_mdp")
        .eq("user_id", claims.sub)
        .maybeSingle();
    if (!membre) return null;

    return {
        supabase,
        userId: claims.sub,
        email: claims.email ?? "",
        nom: membre.nom,
        role: membre.role as StaffRole,
        mustChangePassword: membre.doit_changer_mdp,
    };
});

/** Pages de l'admin : membre connecté, sinon page de connexion. */
export async function requireStaff() {
    const staff = await getStaff();
    if (!staff) redirect("/admin/connexion");
    return staff;
}

/** Pages réservées à l'administrateur (gestion des comptes). */
export async function requireAdminRole() {
    const staff = await requireStaff();
    if (staff.role !== "admin") redirect("/admin");
    return staff;
}

/**
 * Actions sur les publications : membre connecté qui a déjà remplacé son mot
 * de passe provisoire.
 */
export async function getActiveStaff() {
    const staff = await getStaff();
    return staff && !staff.mustChangePassword ? staff : null;
}
