"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import styles from "@components/events/events-grid/events-grid.module.scss";
import EventCard from "@components/events/event-card/event-card";
import EventsFilter, { type EventFilterValue } from "@components/events/events-filter/events-filter";
import SectionReveal from "@ui/section-reveal/section-reveal";
import type { EventItem } from "@/lib/publications/model";

const emptyMessages: Record<EventFilterValue, string> = {
    tous: "Aucun événement ni formation programmé pour le moment. Revenez bientôt !",
    evenement: "Aucun événement programmé pour le moment.",
    formation: "Aucune formation ouverte pour le moment.",
    passes: "Aucun événement passé à afficher.",
};

export default function EventsGrid({ upcoming, past }: { upcoming: EventItem[]; past: EventItem[] }) {
    const [active, setActive] = useState<EventFilterValue>("tous");

    const counts = useMemo<Record<EventFilterValue, number>>(
        () => ({
            tous: upcoming.length,
            evenement: upcoming.filter((e) => e.category === "evenement").length,
            formation: upcoming.filter((e) => e.category === "formation").length,
            passes: past.length,
        }),
        [upcoming, past],
    );

    const visible = useMemo(() => {
        if (active === "passes") return past;
        if (active === "tous") return upcoming;
        return upcoming.filter((event) => event.category === active);
    }, [active, upcoming, past]);

    return (
        <section id="events-list" aria-labelledby="events-list-title" className={styles.section}>
            <h2 id="events-list-title" className="sr-only">
                Événements et formations
            </h2>

            <EventsFilter active={active} counts={counts} onChange={setActive} />

            <div id="events-panel" role="tabpanel">
                {visible.length > 0 ? (
                    <ul className={styles.list}>
                        {visible.map((event, index) => (
                            <li key={event.id} className={styles.item}>
                                <SectionReveal variant="scale" delay={(index % 3) * 0.1} className="h-full">
                                    <EventCard event={event} />
                                </SectionReveal>
                            </li>
                        ))}
                    </ul>
                ) : (
                    <div className={styles.empty}>
                        <p>{emptyMessages[active]}</p>
                        <Link href="/#contact" className={styles.emptyLink}>
                            Être informé des prochaines dates
                        </Link>
                    </div>
                )}
            </div>
        </section>
    );
}
