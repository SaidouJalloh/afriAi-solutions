import styles from "@components/events/events-filter/events-filter.module.scss";
import type { PublicationKind } from "@/lib/publications/model";

export type EventFilterValue = "tous" | PublicationKind | "passes";

const filters: { value: EventFilterValue; label: string }[] = [
    { value: "tous", label: "Tous" },
    { value: "evenement", label: "Événements" },
    { value: "formation", label: "Formations" },
    { value: "passes", label: "Passés" },
];

export default function EventsFilter({
    active,
    counts,
    onChange,
}: {
    active: EventFilterValue;
    counts: Record<EventFilterValue, number>;
    onChange: (value: EventFilterValue) => void;
}) {
    return (
        <div role="tablist" aria-label="Filtrer les événements" className={styles.filter}>
            {filters.map((filter) => (
                <button
                    key={filter.value}
                    type="button"
                    role="tab"
                    aria-selected={active === filter.value}
                    aria-controls="events-panel"
                    className={`${styles.tab} ${active === filter.value ? styles.active : ""} ${
                        filter.value === "passes" ? styles.pastTab : ""
                    }`}
                    onClick={() => onChange(filter.value)}
                >
                    {filter.label}
                    <span className={styles.count}>{counts[filter.value]}</span>
                </button>
            ))}
        </div>
    );
}
