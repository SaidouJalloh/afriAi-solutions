"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getActiveStaff, getStaff } from "@/lib/auth/staff";
import { PASSWORD_MIN_LENGTH } from "@/lib/auth/roles";
import { createSessionClient } from "@/lib/supabase/server";
import { createServiceClient, isServiceConfigured } from "@/lib/supabase/service";
import { MEDIA_BUCKET } from "@/lib/supabase/config";
import { localInputToIso } from "@/lib/publications/model";
import { savePublicationSchema, type SavePublicationInput } from "@/lib/publications/schema";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

const SESSION_EXPIRED = "Session expirée ou accès refusé. Reconnectez-vous.";
const NOT_STAFF: ActionResult = { ok: false, error: SESSION_EXPIRED };

/** Les pages publiques se régénèrent dès qu'une publication change. */
function revalidatePublicPages() {
    revalidatePath("/evenements");
    revalidatePath("/");
    revalidatePath("/admin");
}

// ─── Session ────────────────────────────────────────────────────────────

const signInSchema = z.object({
    email: z.email("Adresse e-mail invalide."),
    password: z.string().min(1, "Mot de passe requis."),
});

export type SignInState = { error: string | null; email: string };

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
    const email = String(formData.get("email") ?? "").trim();
    const parsed = signInSchema.safeParse({ email, password: formData.get("password") });
    if (!parsed.success) return { error: parsed.error.issues[0].message, email };

    const supabase = await createSessionClient();
    const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

    if (error || !data.user) {
        return { error: "Identifiants incorrects.", email };
    }
    // Le client porte maintenant la session : le RLS ne laisse lire que sa fiche.
    const { data: membre } = await supabase.from("membres").select("doit_changer_mdp").eq("user_id", data.user.id).maybeSingle();
    if (!membre) {
        await supabase.auth.signOut();
        return { error: "Ce compte n’a pas accès à l’administration.", email };
    }

    redirect(membre.doit_changer_mdp ? "/admin/mot-de-passe" : "/admin");
}

// ─── Mot de passe personnel ─────────────────────────────────────────────

const passwordSchema = z
    .object({
        password: z
            .string()
            .min(PASSWORD_MIN_LENGTH, `Au moins ${PASSWORD_MIN_LENGTH} caractères.`)
            .max(72, "72 caractères maximum."),
        confirm: z.string(),
    })
    .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "Les deux mots de passe diffèrent." });

export type PasswordState = { error: string | null };

export async function changePassword(_prev: PasswordState, formData: FormData): Promise<PasswordState> {
    // Mot de passe provisoire accepté ici : c'est justement la page pour le remplacer.
    const staff = await getStaff();
    if (!staff) return { error: SESSION_EXPIRED };

    const parsed = passwordSchema.safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
    if (!parsed.success) return { error: parsed.error.issues[0].message };

    const { error } = await staff.supabase.auth.updateUser({ password: parsed.data.password });
    if (error) {
        if (error.code === "same_password") return { error: "Choisissez un mot de passe différent de l’actuel." };
        if (error.code === "weak_password") return { error: "Mot de passe trop faible : allongez-le ou variez les caractères." };
        return { error: `Changement impossible : ${error.message}` };
    }

    if (staff.mustChangePassword) {
        if (!isServiceConfigured()) {
            return { error: "Mot de passe changé, mais la clé serveur manque pour lever l’obligation. Prévenez l’administrateur." };
        }
        const { error: flagError } = await createServiceClient()
            .from("membres")
            .update({ doit_changer_mdp: false })
            .eq("user_id", staff.userId);
        if (flagError) return { error: `Mot de passe changé, mais : ${flagError.message}` };
    }

    redirect("/admin?mdp=ok");
}

export async function signOut() {
    const supabase = await createSessionClient();
    await supabase.auth.signOut();
    redirect("/admin/connexion");
}

// ─── Publications ───────────────────────────────────────────────────────

async function removeImage(supabase: Awaited<ReturnType<typeof createSessionClient>>, path: string | null) {
    if (!path) return;
    const { error } = await supabase.storage.from(MEDIA_BUCKET).remove([path]);
    if (error) console.error("[admin] Suppression d’image impossible :", path, error.message);
}

export async function savePublication(input: SavePublicationInput): Promise<ActionResult> {
    const staff = await getActiveStaff();
    if (!staff) return NOT_STAFF;

    const parsed = savePublicationSchema.safeParse(input);
    if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };

    const { id, values, imagePath } = parsed.data;
    const row = {
        kind: values.kind,
        title: values.title,
        description: values.description,
        link_url: values.linkUrl || null,
        link_label: values.linkLabel || null,
        starts_at: localInputToIso(values.startsAt),
        ends_at: localInputToIso(values.endsAt),
        location: values.location,
        is_published: values.isPublished,
        is_featured: values.isFeatured,
        image_path: imagePath,
    };

    const { supabase } = staff;

    if (id) {
        const { data: previous } = await supabase.from("publications").select("image_path").eq("id", id).single();
        const { data, error } = await supabase.from("publications").update(row).eq("id", id).select("id");
        if (error) return { ok: false, error: `Enregistrement impossible : ${error.message}` };
        if (!data?.length) return { ok: false, error: "Publication introuvable." };
        if (previous?.image_path && previous.image_path !== imagePath) await removeImage(supabase, previous.image_path);
        revalidatePublicPages();
        return { ok: true, id };
    }

    const { data, error } = await supabase.from("publications").insert(row).select("id").single();
    if (error) return { ok: false, error: `Enregistrement impossible : ${error.message}` };
    revalidatePublicPages();
    return { ok: true, id: data.id };
}

const idSchema = z.uuid();

async function updateFlags(id: string, patch: { is_published?: boolean; is_featured?: boolean }) {
    const staff = await getActiveStaff();
    if (!staff) return NOT_STAFF;
    if (!idSchema.safeParse(id).success) return { ok: false, error: "Identifiant invalide." } as const;

    const { data, error } = await staff.supabase.from("publications").update(patch).eq("id", id).select("id");
    if (error) return { ok: false, error: error.message } as const;
    if (!data?.length) return { ok: false, error: "Publication introuvable." } as const;
    revalidatePublicPages();
    return { ok: true } as const;
}

export async function setPublished(id: string, value: boolean): Promise<ActionResult> {
    return updateFlags(id, { is_published: value });
}

export async function setFeatured(id: string, value: boolean): Promise<ActionResult> {
    return updateFlags(id, { is_featured: value });
}

export async function deletePublication(id: string): Promise<ActionResult> {
    const staff = await getActiveStaff();
    if (!staff) return NOT_STAFF;
    if (!idSchema.safeParse(id).success) return { ok: false, error: "Identifiant invalide." };

    const { data, error } = await staff.supabase.from("publications").delete().eq("id", id).select("image_path");
    if (error) return { ok: false, error: error.message };
    if (!data?.length) return { ok: false, error: "Publication introuvable." };
    await removeImage(staff.supabase, data[0].image_path);
    revalidatePublicPages();
    return { ok: true };
}
