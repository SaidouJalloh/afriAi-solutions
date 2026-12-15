import Link from "next/link";
import styles from "@components/events/events-preview/events-preview.module.scss";
import SectionReveal from "@ui/section-reveal/section-reveal";
import EventCard from "@components/events/event-card/event-card";
import ChevronDoubleRight from "@icons/chevron-double-right";
import { getFeaturedEvents } from "@/data/events";

/** Section d'accueil : les publications mises en avant depuis l'admin. */
export default async function EventsPreview() {
    const events = await getFeaturedEvents(3);

    // Rien à annoncer : la section disparaît plutôt que d'afficher un vide.
    if (events.length === 0) return null;

    return (
        <section aria-labelledby="events-section" id="events" className={styles.section}>
            <SectionReveal variant="fadeLeft">
                <h2 id="events-section" className={styles.title}>
                    Événements & formations
                </h2>
            </SectionReveal>
            <SectionReveal variant="fadeLeft" delay={0.1}>
                <p className={styles.subtitle}>
                    Des rendez-vous pour <span className="text-primary">enrichir votre parcours</span>
                </p>
            </SectionReveal>

            <ul className={styles.list}>
                {events.map((event, index) => (
                    <li key={event.id} className={styles.item}>
                        <SectionReveal variant="scale" delay={index * 0.12} className="h-full">
                            <EventCard event={event} />
                        </SectionReveal>
                    </li>
                ))}
            </ul>

            <SectionReveal variant="fadeUp" delay={0.1}>
                <Link href="/evenements" className={styles.link}>
                    <span>Voir tous les événements</span>
                    <ChevronDoubleRight className={styles.linkIcon} />
                </Link>
            </SectionReveal>
        </section>
    );
}
