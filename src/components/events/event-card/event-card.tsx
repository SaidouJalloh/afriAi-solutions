import Image from "next/image";
import styles from "@components/events/event-card/event-card.module.scss";
import GraduationCapIcon from "@icons/graduation-cap";
import CalendarClockIcon from "@icons/calendar-clock";
import ChevronDoubleRight from "@icons/chevron-double-right";
import { KIND_LABEL, STATUS_LABEL, type EventItem } from "@/lib/publications/model";

function MapPinIcon() {
    return (
        <svg className={styles.pinIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden={true}>
            <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z"
            />
            <circle cx="12" cy="11" r="3" strokeWidth="2" />
        </svg>
    );
}

function CardBody({ event }: { event: EventItem }) {
    const statusLabel = STATUS_LABEL[event.status];
    const PlaceholderIcon = event.category === "formation" ? GraduationCapIcon : CalendarClockIcon;

    return (
        <>
            <div className={styles.imageWrapper}>
                {event.imageUrl ? (
                    <Image
                        src={event.imageUrl}
                        alt=""
                        className={styles.image}
                        fill
                        sizes="(min-width: 1025px) 30vw, (min-width: 640px) 45vw, 95vw"
                        // Aperçu de l'admin : image locale (blob:) non optimisable.
                        unoptimized={event.imageUrl.startsWith("blob:")}
                    />
                ) : (
                    <div className={`${styles.placeholder} ${styles[`placeholder-${event.category}`]}`} aria-hidden>
                        <PlaceholderIcon className={styles.placeholderIcon} />
                    </div>
                )}
                {statusLabel && (
                    <span className={`${styles.badge} ${event.status === "passe" ? styles.badgePast : ""}`}>
                        {statusLabel}
                    </span>
                )}
            </div>

            <div className={styles.content}>
                <div className={styles.meta}>
                    <span className={`${styles.category} ${styles[event.category]}`}>
                        {KIND_LABEL[event.category]}
                    </span>
                    {event.dateLabel && (
                        <time className={styles.date} dateTime={event.startsAt ?? undefined}>
                            {event.dateLabel}
                        </time>
                    )}
                </div>

                <h3 className={styles.title}>{event.title}</h3>
                <p className={styles.description}>{event.description}</p>

                <div className={styles.footer}>
                    <p className={styles.location}>
                        <MapPinIcon />
                        <span>{event.location}</span>
                    </p>
                    {event.linkUrl && event.status !== "passe" && (
                        <span className={styles.cta}>
                            {event.linkLabel}
                            <ChevronDoubleRight className={styles.ctaIcon} />
                        </span>
                    )}
                </div>
            </div>
        </>
    );
}

export default function EventCard({ event }: { event: EventItem }) {
    const className = `${styles.card} ${event.status === "passe" ? styles.past : ""}`;

    if (event.linkUrl) {
        return (
            <a
                href={event.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${className} ${styles.link}`}
                aria-label={`${event.title} — ${event.linkLabel} (nouvel onglet)`}
            >
                <CardBody event={event} />
            </a>
        );
    }

    return (
        <article className={className}>
            <CardBody event={event} />
        </article>
    );
}
