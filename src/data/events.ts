// Source de données des événements et formations (pages publiques).
//
// Les composants passent uniquement par ces accesseurs. Les données viennent
// de la table Supabase `vitrine.publications`, alimentée par l'espace admin
// (/admin). Seules les publications publiées sont lisibles (RLS).

import "server-only";
import { cache } from "react";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured, mediaPublicUrl } from "@/lib/supabase/config";
import {
    MEDIA_COLUMNS,
    PUBLICATION_COLUMNS,
    byMostRecent,
    byUpcoming,
    rowToEventItem,
    type EventItem,
    type MediaRow,
    type PublicationRow,
} from "@/lib/publications/model";

export type { EventItem, EventStatus, PublicationKind as EventCategory } from "@/lib/publications/model";

/** Toutes les publications publiées, converties en cartes. Liste vide en cas d'incident. */
async function getPublishedEvents(): Promise<EventItem[]> {
    if (!isSupabaseConfigured()) {
        console.error("[events] Supabase non configuré (NEXT_PUBLIC_SUPABASE_URL / _PUBLISHABLE_KEY).");
        return [];
    }

    const { data, error } = await createPublicClient()
        .from("publications")
        .select(`${PUBLICATION_COLUMNS}, publication_medias(id)`)
        .eq("is_published", true)
        .order("starts_at", { ascending: true, nullsFirst: false });

    if (error) {
        console.error("[events] Lecture des publications impossible :", error.message);
        return [];
    }

    const now = new Date();
    return (data as (PublicationRow & { publication_medias: { id: string }[] })[]).map((row) =>
        rowToEventItem({ ...row, photoCount: row.publication_medias.length }, now),
    );
}

/** Page /evenements : à venir (et en cours) d'un côté, passés de l'autre. */
export async function getEvents(): Promise<{ upcoming: EventItem[]; past: EventItem[] }> {
    const events = await getPublishedEvents();
    return {
        upcoming: events.filter((e) => e.status !== "passe").sort(byUpcoming),
        past: events.filter((e) => e.status === "passe").sort(byMostRecent),
    };
}

/**
 * Accueil : les publications mises en avant (non passées), complétées si
 * besoin par les prochains rendez-vous pour toujours montrer `limit` cartes.
 */
export async function getFeaturedEvents(limit = 3): Promise<EventItem[]> {
    const { upcoming } = await getEvents();
    const featured = upcoming.filter((e) => e.isFeatured);
    const others = upcoming.filter((e) => !e.isFeatured);
    return [...featured, ...others].slice(0, limit);
}

// ─── Page détail d'un événement ────────────────────────────────────────────

export type EventPhoto = { url: string; legende: string | null };

export type EventDetail = {
    event: EventItem;
    recap: string | null;
    startsAt: string | null;
    endsAt: string | null;
    updatedAt: string;
    photos: EventPhoto[];
};

/** Événement publié par son adresse, avec sa galerie ; null s'il n'existe pas (ou n'est pas publié). */
export const getEventBySlug = cache(async (slug: string): Promise<EventDetail | null> => {
    if (!isSupabaseConfigured() || !/^[a-z0-9-]{1,80}$/.test(slug)) return null;

    const { data, error } = await createPublicClient()
        .from("publications")
        .select(`${PUBLICATION_COLUMNS}, publication_medias(${MEDIA_COLUMNS})`)
        .eq("slug", slug)
        .eq("kind", "evenement")
        .eq("is_published", true)
        .maybeSingle();

    if (error) {
        console.error("[events] Lecture de l’événement impossible :", slug, error.message);
        return null;
    }
    if (!data) return null;

    const row = data as PublicationRow & { publication_medias: MediaRow[] };
    const photos = [...row.publication_medias]
        .sort((a, b) => a.position - b.position)
        .map((media) => ({ url: mediaPublicUrl(media.path), legende: media.legende }));

    return {
        event: rowToEventItem({ ...row, photoCount: photos.length }, new Date()),
        recap: row.recap,
        startsAt: row.starts_at,
        endsAt: row.ends_at,
        updatedAt: row.updated_at,
        photos,
    };
});

/** Adresses des événements publiés, pour pré-générer leurs pages. */
export async function getPublishedEventSlugs(): Promise<string[]> {
    if (!isSupabaseConfigured()) return [];
    const { data, error } = await createPublicClient()
        .from("publications")
        .select("slug")
        .eq("kind", "evenement")
        .eq("is_published", true);
    if (error) {
        console.error("[events] Lecture des adresses impossible :", error.message);
        return [];
    }
    return (data as { slug: string }[]).map((row) => row.slug);
}
