import { Metadata } from "next";
import Header from "@components/header/header";
import Footer from "@components/footer/footer";
import ScrollToTopButton from "@components/scroll-to-top-button/scroll-to-top-button";
import EventsHero from "@components/events/events-hero/events-hero";
import EventsGrid from "@components/events/events-grid/events-grid";
import EventsCta from "@components/events/events-cta/events-cta";
import { getEvents } from "@/data/events";
import type { EventItem } from "@/lib/publications/model";

// Régénérée à chaque publication depuis l'admin (revalidatePath) ; ce délai
// fait aussi basculer « À venir » en « Passé » avec le temps.
export const revalidate = 600;

export const metadata: Metadata = {
    title: "AfriAi Solutions | Événements & Formations",
    description:
        "Découvrez les événements et formations d'AfriAI Solutions : développement web, intelligence artificielle, data, UX/UI et rencontres avec des professionnels. Rejoignez nos prochaines sessions pour enrichir votre parcours.",
};

/** Locaux d'AfriAI Solutions (même adresse que dans layout.tsx). */
const AFRIAI_PLACE = {
    "@type": "Place",
    name: "AfriAI Solutions",
    address: {
        "@type": "PostalAddress",
        streetAddress: "Yeumbeul Asecna, Immeuble 14",
        addressLocality: "Dakar",
        postalCode: "11500",
        addressCountry: "SN",
    },
};

/** Données structurées schema.org/Event des événements à venir (Google Événements). */
function eventsJsonLd(events: EventItem[]) {
    const dated = events.filter((e) => e.category === "evenement" && e.startsAt);
    if (dated.length === 0) return null;

    return {
        "@context": "https://schema.org",
        "@type": "ItemList",
        itemListElement: dated.map((event, index) => {
            const online = event.location === "En ligne";
            return {
                "@type": "ListItem",
                position: index + 1,
                item: {
                    "@type": "Event",
                    name: event.title,
                    description: event.description,
                    startDate: event.startsAt,
                    eventStatus: "https://schema.org/EventScheduled",
                    eventAttendanceMode: online
                        ? "https://schema.org/OnlineEventAttendanceMode"
                        : "https://schema.org/OfflineEventAttendanceMode",
                    // « Présentiel » : dans les locaux d'AfriAI Solutions.
                    location: online
                        ? { "@type": "VirtualLocation", url: event.linkUrl ?? "https://afriaisolutions.com/evenements" }
                        : AFRIAI_PLACE,
                    ...(event.imageUrl && { image: [event.imageUrl] }),
                    url: `https://afriaisolutions.com/evenements/${event.slug}`,
                    organizer: {
                        "@type": "Organization",
                        name: "AfriAI Solutions",
                        url: "https://afriaisolutions.com",
                    },
                },
            };
        }),
    };
}

export default async function EvenementsPage() {
    const { upcoming, past } = await getEvents();
    const jsonLd = eventsJsonLd(upcoming);

    return (
        <>
            <Header currentPage="events" />
            <main>
                <EventsHero />
                {/* Fond gris très clair de la maquette, de la grille jusqu'au pied de page */}
                <div className="bg-[#f9f9fb] lg:pt-24 pt-16 lg:pb-28 pb-20">
                    <EventsGrid upcoming={upcoming} past={past} />
                    <EventsCta />
                </div>
            </main>
            <Footer currentPage="events" />
            <ScrollToTopButton />
            {jsonLd && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
                />
            )}
        </>
    );
}
