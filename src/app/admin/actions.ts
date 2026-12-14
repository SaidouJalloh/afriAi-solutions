"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getAdmin } from "@/lib/auth/admin";
import { createSessionClient } from "@/lib/supabase/server";
import { MEDIA_BUCKET } from "@/lib/supabase/config";
import { localInputToIso } from "@/lib/publications/model";
import { savePublicationSchema, type SavePublicationInput } from "@/lib/publications/schema";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

const NOT_ADMIN: ActionResult = { ok: false, error: "Session expirée ou accès refusé. Reconnectez-vous." };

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
    if (data.user.app_metadata?.vitrine_role !== "admin") {
        await supabase.auth.signOut();
        return { error: "Ce compte n’a pas accès à l’administration.", email };
    }

    redirect("/admin");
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
    const admin = await getAdmin();
    if (!admin) return NOT_ADMIN;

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

    const { supabase } = admin;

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
    const admin = await getAdmin();
    if (!admin) return NOT_ADMIN;
    if (!idSchema.safeParse(id).success) return { ok: false, error: "Identifiant invalide." } as const;

    const { data, error } = await admin.supabase.from("publications").update(patch).eq("id", id).select("id");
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
    const admin = await getAdmin();
    if (!admin) return NOT_ADMIN;
    if (!idSchema.safeParse(id).success) return { ok: false, error: "Identifiant invalide." };

    const { data, error } = await admin.supabase.from("publications").delete().eq("id", id).select("image_path");
    if (error) return { ok: false, error: error.message };
    if (!data?.length) return { ok: false, error: "Publication introuvable." };
    await removeImage(admin.supabase, data[0].image_path);
    revalidatePublicPages();
    return { ok: true };
}
