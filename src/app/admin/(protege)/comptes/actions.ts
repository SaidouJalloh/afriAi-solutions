"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getActiveStaff } from "@/lib/auth/staff";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/roles";
import { createServiceClient, isServiceConfigured } from "@/lib/supabase/service";

// Gestion des comptes : réservée à l'administrateur, contrôlée ici AVANT tout
// appel avec la clé secrète (qui, elle, contourne le RLS).

export type AccountResult = { ok: true } | { ok: false; error: string };

async function requireAdminForAccounts(): Promise<
    { ok: true; adminId: string } | { ok: false; error: string }
> {
    const staff = await getActiveStaff();
    if (!staff || staff.role !== "admin") {
        return { ok: false, error: "Réservé à l’administrateur. Reconnectez-vous si besoin." };
    }
    if (!isServiceConfigured()) {
        return {
            ok: false,
            error: "Clé serveur SUPABASE_SECRET_KEY absente : ajoutez-la à l’environnement pour gérer les comptes.",
        };
    }
    return { ok: true, adminId: staff.userId };
}

const passwordField = z
    .string()
    .min(PASSWORD_MIN_LENGTH, `Mot de passe provisoire : au moins ${PASSWORD_MIN_LENGTH} caractères.`)
    .max(72, "Mot de passe : 72 caractères maximum.");

const createSchema = z.object({
    nom: z.string().trim().min(2, "Indiquez le nom (2 caractères minimum).").max(80, "Nom : 80 caractères maximum."),
    email: z.email("Adresse e-mail invalide.").transform((value) => value.toLowerCase()),
    password: passwordField,
});

export async function createRedacteur(input: z.input<typeof createSchema>): Promise<AccountResult> {
    const guard = await requireAdminForAccounts();
    if (!guard.ok) return guard;

    const parsed = createSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
    const { nom, email, password } = parsed.data;

    const service = createServiceClient();
    const { data, error } = await service.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { nom },
    });
    if (error || !data.user) {
        if (error?.code === "email_exists") return { ok: false, error: "Un compte existe déjà avec cet e-mail." };
        if (error?.code === "weak_password") return { ok: false, error: "Mot de passe provisoire trop faible." };
        return { ok: false, error: `Création impossible : ${error?.message ?? "erreur inconnue"}` };
    }

    const { error: membreError } = await service.from("membres").insert({
        user_id: data.user.id,
        nom,
        role: "redacteur",
        doit_changer_mdp: true,
        created_by: guard.adminId,
    });
    if (membreError) {
        // Pas de compte Auth orphelin sans fiche.
        await service.auth.admin.deleteUser(data.user.id);
        return { ok: false, error: `Création impossible : ${membreError.message}` };
    }

    revalidatePath("/admin/comptes");
    return { ok: true };
}

const userIdSchema = z.uuid();

/** Seuls les rédacteurs se gèrent ici : l'administrateur ne peut ni se retirer ni être retiré. */
async function findRedacteur(service: ReturnType<typeof createServiceClient>, userId: string) {
    if (!userIdSchema.safeParse(userId).success) return { error: "Identifiant invalide." } as const;
    const { data, error } = await service.from("membres").select("role").eq("user_id", userId).maybeSingle();
    if (error) return { error: error.message } as const;
    if (!data) return { error: "Compte introuvable." } as const;
    if (data.role !== "redacteur") return { error: "Seuls les comptes rédacteur se gèrent ici." } as const;
    return { error: null } as const;
}

export async function resetRedacteurPassword(userId: string, password: string): Promise<AccountResult> {
    const guard = await requireAdminForAccounts();
    if (!guard.ok) return guard;

    const parsedPassword = passwordField.safeParse(password);
    if (!parsedPassword.success) return { ok: false, error: parsedPassword.error.issues[0].message };

    const service = createServiceClient();
    const target = await findRedacteur(service, userId);
    if (target.error) return { ok: false, error: target.error };

    const { error } = await service.auth.admin.updateUserById(userId, { password: parsedPassword.data });
    if (error) return { ok: false, error: `Réinitialisation impossible : ${error.message}` };

    const { error: flagError } = await service.from("membres").update({ doit_changer_mdp: true }).eq("user_id", userId);
    if (flagError) return { ok: false, error: flagError.message };

    revalidatePath("/admin/comptes");
    return { ok: true };
}

export async function removeRedacteur(userId: string): Promise<AccountResult> {
    const guard = await requireAdminForAccounts();
    if (!guard.ok) return guard;

    const service = createServiceClient();
    const target = await findRedacteur(service, userId);
    if (target.error) return { ok: false, error: target.error };

    // Supprime le compte Auth ; la fiche membre part avec (on delete cascade),
    // ce qui coupe immédiatement ses droits en base, même si son jeton court
    // encore. Ses publications restent (created_by passe à null).
    const { error } = await service.auth.admin.deleteUser(userId);
    if (error) return { ok: false, error: `Retrait impossible : ${error.message}` };

    revalidatePath("/admin/comptes");
    return { ok: true };
}
