import Image from "next/image";
import Link from "next/link";
import styles from "@components/events/event-card/event-card.module.scss";
import GraduationCapIcon from "@icons/graduation-cap";
import CalendarClockIcon from "@icons/calendar-clock";
import ChevronDoubleRight from "@icons/chevron-double-right";
import { KIND_LABEL, STATUS_LABEL, type EventItem } from "@/lib/publications/model";

function MapPinIcon() {
    return (
        <svg className={styles.pinIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden={true}>
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z"
            />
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
                {event.photoCount > 0 && (
                    <span className={styles.photoBadge}>
                        {event.photoCount} photo{event.photoCount > 1 ? "s" : ""}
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
                    {event.cta && (
                        <span className={styles.cta}>
                            {event.cta}
                            <ChevronDoubleRight className={styles.ctaIcon} />
                        </span>
                    )}
                </div>
            </div>
        </>
    );
}

/**
 * Carte d'un événement (vers sa page détail) ou d'une formation (vers son lien
 * externe, nouvel onglet). `preview` : aperçu de l'admin, non cliquable.
 */
export default function EventCard({ event, preview = false }: { event: EventItem; preview?: boolean }) {
    const className = `${styles.card} ${event.status === "passe" ? styles.past : ""}`;

    if (preview || !event.href) {
        return (
            <article className={className}>
                <CardBody event={event} />
            </article>
        );
    }

    if (event.external) {
        return (
            <a
                href={event.href}
                target="_blank"
                rel="noopener noreferrer"
                className={`${className} ${styles.link}`}
                aria-label={`${event.title} — ${event.cta ?? event.linkLabel} (nouvel onglet)`}
            >
                <CardBody event={event} />
            </a>
        );
    }

    return (
        <Link href={event.href} className={`${className} ${styles.link}`}>
            <CardBody event={event} />
        </Link>
    );
}
