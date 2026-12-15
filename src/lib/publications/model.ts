// Modèle des publications (événements et formations) — partagé entre les
// pages publiques, l'admin et l'aperçu du formulaire. Aucune dépendance
// serveur : utilisable côté client.
//
// Les dates sont stockées en UTC et affichées à l'heure de Dakar (GMT, sans
// heure d'été) : le formulaire saisit donc directement en GMT.

import { mediaPublicUrl } from "@/lib/supabase/config";

export type PublicationKind = "evenement" | "formation";

/** Rôle d'AfriAI dans un événement, y compris extérieur. */
export type Participation = "organisateur" | "intervenant" | "participant" | "partenaire";

export const PARTICIPATIONS: { value: Participation; label: string; badge: string }[] = [
    { value: "organisateur", label: "Organisateur", badge: "Organisé par AfriAI" },
    { value: "intervenant", label: "Intervenant", badge: "Intervention d’AfriAI" },
    { value: "participant", label: "Participant", badge: "Participation d’AfriAI" },
    { value: "partenaire", label: "Partenaire", badge: "Partenaire : AfriAI" },
];

export const PARTICIPATION_BADGE = Object.fromEntries(PARTICIPATIONS.map((p) => [p.value, p.badge])) as Record<
    Participation,
    string
>;

/** Galerie : nombre maximal de photos par événement, longueur des légendes. */
export const GALLERY_MAX_PHOTOS = 20;
export const CAPTION_MAX_LENGTH = 140;
export const RECAP_MAX_LENGTH = 2000;

/** Ligne de la table `vitrine.publication_medias`. */
export type MediaRow = {
    id: string;
    path: string;
    legende: string | null;
    position: number;
};

export const MEDIA_COLUMNS = "id, path, legende, position";

/** Ligne de la table `vitrine.publications`. */
export type PublicationRow = {
    id: string;
    kind: PublicationKind;
    title: string;
    description: string;
    link_url: string | null;
    link_label: string | null;
    image_path: string | null;
    slug: string;
    recap: string | null;
    participation: Participation | null;
    starts_at: string | null;
    ends_at: string | null;
    location: string;
    is_published: boolean;
    is_featured: boolean;
    published_at: string | null;
    created_at: string;
    updated_at: string;
};

export const PUBLICATION_COLUMNS =
    "id, kind, title, description, link_url, link_label, image_path, slug, recap, participation, starts_at, ends_at, location, is_published, is_featured, published_at, created_at, updated_at";

/** « permanent » : formation sans date (accès libre, à son rythme). */
export type EventStatus = "a-venir" | "en-cours" | "passe" | "permanent";

/** Ce qu'affiche une carte. */
export type EventItem = {
    id: string;
    category: PublicationKind;
    title: string;
    description: string;
    startsAt: string | null;
    dateLabel: string | null;
    location: string;
    imageUrl: string | null;
    linkUrl: string | null;
    linkLabel: string;
    isFeatured: boolean;
    status: EventStatus;
    slug: string;
    participation: Participation | null;
    photoCount: number;
    /**
     * Destination de la carte : page détail pour un événement, lien externe
     * pour une formation (null si aucun).
     */
    href: string | null;
    external: boolean;
    /** Texte d'appel en pied de carte (null : pas d'appel). */
    cta: string | null;
};

export const KIND_LABEL: Record<PublicationKind, string> = {
    evenement: "Événement",
    formation: "Formation",
};

export const DEFAULT_LINK_LABEL: Record<PublicationKind, string> = {
    evenement: "S’inscrire",
    formation: "Voir la formation",
};

/** Seuls lieux possibles d'une publication (liste fermée dans l'admin). */
export const LOCATION_PRESETS = ["En ligne", "Présentiel"] as const;
export type PublicationLocation = (typeof LOCATION_PRESETS)[number];
export const DEFAULT_LOCATION: PublicationLocation = "En ligne";

export function isPresetLocation(value: string): value is PublicationLocation {
    return (LOCATION_PRESETS as readonly string[]).includes(value);
}

export const STATUS_LABEL: Record<EventStatus, string | null> = {
    "a-venir": "À venir",
    "en-cours": "En cours",
    passe: "Passé",
    permanent: null,
};

const TIME_ZONE = "Africa/Dakar";

const dateParts = new Intl.DateTimeFormat("fr-FR", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: TIME_ZONE,
});

/** « Sam, 10 janv. 2026 · 10 h » — l'heure est omise à minuit. */
export function formatEventDate(iso: string): string {
    const parts = Object.fromEntries(dateParts.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
    const weekday = parts.weekday.replace(".", "");
    const day = `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${parts.day} ${parts.month} ${parts.year}`;
    if (parts.hour === "00" && parts.minute === "00") return day;
    const time = parts.minute === "00" ? `${Number(parts.hour)} h` : `${Number(parts.hour)} h ${parts.minute}`;
    return `${day} · ${time}`;
}

/** « 10 h » ou « 10 h 30 ». */
function formatTime(iso: string): string {
    const parts = Object.fromEntries(dateParts.formatToParts(new Date(iso)).map((p) => [p.type, p.value]));
    return parts.minute === "00" ? `${Number(parts.hour)} h` : `${Number(parts.hour)} h ${parts.minute}`;
}

/**
 * Plage d'un événement : « Ven, 20 nov. 2026 · 9 h – 17 h » le même jour,
 * « Ven, 20 nov. 2026 · 9 h → Sam, 21 nov. 2026 · 18 h » sinon.
 */
export function formatEventRange(startsAt: string, endsAt: string | null): string {
    const start = formatEventDate(startsAt);
    if (!endsAt) return start;
    const sameDay = new Date(startsAt).toISOString().slice(0, 10) === new Date(endsAt).toISOString().slice(0, 10);
    return sameDay ? `${start} – ${formatTime(endsAt)}` : `${start} → ${formatEventDate(endsAt)}`;
}

/** Fin de journée UTC (= Dakar) : un événement sans heure de fin dure jusqu'au soir. */
function endOfDay(date: Date) {
    const end = new Date(date);
    end.setUTCHours(23, 59, 59, 999);
    return end;
}

export function statusOf(startsAt: string | null, endsAt: string | null, now: Date): EventStatus {
    if (!startsAt) return "permanent";
    const start = new Date(startsAt);
    const end = endsAt ? new Date(endsAt) : endOfDay(start);
    if (now < start) return "a-venir";
    if (now <= end) return "en-cours";
    return "passe";
}

export type EventItemSource = Pick<
    PublicationRow,
    | "id"
    | "kind"
    | "title"
    | "description"
    | "link_url"
    | "link_label"
    | "starts_at"
    | "ends_at"
    | "location"
    | "is_featured"
    | "slug"
    | "participation"
> & { imageUrl: string | null; photoCount: number };

export function eventPath(slug: string) {
    return `/evenements/${slug}`;
}

function photosLabel(count: number) {
    return count === 1 ? "Voir la photo" : `Voir les ${count} photos`;
}

export function toEventItem(source: EventItemSource, now: Date): EventItem {
    const status = statusOf(source.starts_at, source.ends_at, now);
    const linkLabel = source.link_label || DEFAULT_LINK_LABEL[source.kind];
    const isEvent = source.kind === "evenement";

    let cta: string | null;
    if (!isEvent) cta = source.link_url ? linkLabel : null;
    else if (status === "passe") cta = source.photoCount > 0 ? photosLabel(source.photoCount) : "Voir le détail";
    else cta = source.link_url ? linkLabel : "Voir le détail";

    return {
        id: source.id,
        category: source.kind,
        title: source.title,
        description: source.description,
        startsAt: source.starts_at,
        dateLabel: source.starts_at ? formatEventDate(source.starts_at) : null,
        location: source.location,
        imageUrl: source.imageUrl,
        linkUrl: source.link_url,
        linkLabel,
        isFeatured: source.is_featured,
        status,
        slug: source.slug,
        participation: isEvent ? source.participation : null,
        photoCount: source.photoCount,
        href: isEvent ? eventPath(source.slug) : source.link_url,
        external: !isEvent,
        cta,
    };
}

export function rowToEventItem(row: PublicationRow & { photoCount?: number }, now: Date): EventItem {
    return toEventItem(
        { ...row, imageUrl: row.image_path ? mediaPublicUrl(row.image_path) : null, photoCount: row.photoCount ?? 0 },
        now,
    );
}

/** Paragraphes d'un texte saisi (séparés par une ligne vide). */
export function paragraphs(text: string | null): string[] {
    return (text ?? "")
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean);
}

/** Prochains rendez-vous d'abord ; les formations sans date ferment la marche. */
export function byUpcoming(a: EventItem, b: EventItem) {
    if (a.startsAt === b.startsAt) return 0;
    if (!a.startsAt) return 1;
    if (!b.startsAt) return -1;
    return a.startsAt < b.startsAt ? -1 : 1;
}

/** Les plus récents d'abord. */
export function byMostRecent(a: EventItem, b: EventItem) {
    return -byUpcoming(a, b);
}

// ─── Saisie des dates (champ datetime-local, heure de Dakar = GMT) ─────────

export function isoToLocalInput(iso: string | null): string {
    return iso ? new Date(iso).toISOString().slice(0, 16) : "";
}

export function localInputToIso(value: string): string | null {
    return value ? `${value}:00.000Z` : null;
}
