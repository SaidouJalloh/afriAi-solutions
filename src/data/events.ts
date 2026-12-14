// Source de données des événements et formations (pages publiques).
//
// Les composants passent uniquement par ces accesseurs. Les données viennent
// de la table Supabase `vitrine.publications`, alimentée par l'espace admin
// (/admin). Seules les publications publiées sont lisibles (RLS).

import "server-only";
import { createPublicClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
    PUBLICATION_COLUMNS,
    byMostRecent,
    byUpcoming,
    rowToEventItem,
    type EventItem,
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
        .select(PUBLICATION_COLUMNS)
        .eq("is_published", true)
        .order("starts_at", { ascending: true, nullsFirst: false });

    if (error) {
        console.error("[events] Lecture des publications impossible :", error.message);
        return [];
    }

    const now = new Date();
    return (data as PublicationRow[]).map((row) => rowToEventItem(row, now));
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
