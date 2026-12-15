import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Header from "@components/header/header";
import Footer from "@components/footer/footer";
import ScrollToTopButton from "@components/scroll-to-top-button/scroll-to-top-button";
import EventsCta from "@components/events/events-cta/events-cta";
import EventGallery from "@components/events/event-gallery/event-gallery";
import styles from "@components/events/event-detail/event-detail.module.scss";
import { getEventBySlug, getPublishedEventSlugs, type EventDetail } from "@/data/events";
import { KIND_LABEL, PARTICIPATION_BADGE, STATUS_LABEL, formatEventRange, paragraphs } from "@/lib/publications/model";

// Régénérée à chaque modification depuis l'admin ; ce délai fait aussi
// basculer « À venir » en « Passé ».
export const revalidate = 600;

const SITE_URL = "https://afriaisolutions.com";

export async function generateStaticParams() {
    const slugs = await getPublishedEventSlugs();
    return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const detail = await getEventBySlug(slug);
    if (!detail) return { title: "Événement introuvable" };

    const { event, photos } = detail;
    const image = event.imageUrl ?? photos[0]?.url;
    return {
        title: `${event.title} | Événements`,
        description: event.description,
        alternates: { canonical: `/evenements/${event.slug}` },
        openGraph: {
            title: event.title,
            description: event.description,
            type: "article",
            ...(image && { images: [image] }),
        },
    };
}

function MapPinIcon() {
    return (
        <svg className={styles.metaIcon} viewBox="0 0 24 24" fill="currentColor" aria-hidden={true}>
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M11.54 22.351l.07.04.028.016a.76.76 0 00.723 0l.028-.015.071-.041a16.975 16.975 0 001.144-.742 19.58 19.58 0 002.683-2.282c1.944-1.99 3.963-4.98 3.963-8.827a8.25 8.25 0 00-16.5 0c0 3.846 2.02 6.837 3.963 8.827a19.58 19.58 0 002.682 2.282 16.975 16.975 0 001.145.742zM12 13.5a3 3 0 100-6 3 3 0 000 6z"
            />
        </svg>
    );
}

function CalendarIcon() {
    return (
        <svg className={styles.metaIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden={true}>
            <rect x="3" y="4.5" width="18" height="16" rx="2" />
            <path strokeLinecap="round" d="M3 9.5h18M8 3v3M16 3v3" />
        </svg>
    );
}

/** schema.org/Event de la page, photos comprises (Google Événements). */
function eventJsonLd({ event, startsAt, endsAt, photos }: EventDetail) {
    if (!startsAt) return null;
    const online = event.location === "En ligne";
    const images = [event.imageUrl, ...photos.map((p) => p.url)].filter(Boolean);
    return {
        "@context": "https://schema.org",
        "@type": "Event",
        name: event.title,
        description: event.description,
        startDate: startsAt,
        ...(endsAt && { endDate: endsAt }),
        url: `${SITE_URL}/evenements/${event.slug}`,
        eventStatus: "https://schema.org/EventScheduled",
        eventAttendanceMode: online
            ? "https://schema.org/OnlineEventAttendanceMode"
            : "https://schema.org/OfflineEventAttendanceMode",
        location: online
            ? { "@type": "VirtualLocation", url: event.linkUrl ?? `${SITE_URL}/evenements/${event.slug}` }
            : {
                  "@type": "Place",
                  name: "AfriAI Solutions",
                  address: {
                      "@type": "PostalAddress",
                      streetAddress: "Yeumbeul Asecna, Immeuble 14",
                      addressLocality: "Dakar",
                      postalCode: "11500",
                      addressCountry: "SN",
                  },
              },
        ...(images.length && { image: images }),
        ...(event.participation === "organisateur" && {
            organizer: { "@type": "Organization", name: "AfriAI Solutions", url: SITE_URL },
        }),
    };
}

export default async function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const detail = await getEventBySlug(slug);
    if (!detail) notFound();

    const { event, recap, startsAt, endsAt, photos } = detail;
    const statusLabel = STATUS_LABEL[event.status];
    const isPast = event.status === "passe";
    const recapParagraphs = paragraphs(recap);
    const jsonLd = eventJsonLd(detail);
    const showRegistration = event.linkUrl && !isPast;

    return (
        <>
            <Header currentPage="events" />
            <main>
                <section className={styles.top} aria-labelledby="event-title">
                    <div className={styles.container}>
                        <nav aria-label="Fil d'Ariane">
                            <ol className={styles.breadcrumb}>
                                <li>
                                    <Link href="/">AfriAI Solutions</Link>
                                </li>
                                <li aria-hidden={true}>&gt;</li>
                                <li>
                                    <Link href="/evenements">Événements</Link>
                                </li>
                                <li aria-hidden={true}>&gt;</li>
                                <li aria-current="page" className={styles.breadcrumbCurrent}>
                                    {event.title}
                                </li>
                            </ol>
                        </nav>

                        <div className={styles.chips}>
                            <span className={styles.chip}>{KIND_LABEL[event.category]}</span>
                            {statusLabel && <span className={styles.chip}>{statusLabel}</span>}
                            {event.participation && (
                                <span className={`${styles.chip} ${styles.chipAccent}`}>
                                    {PARTICIPATION_BADGE[event.participation]}
                                </span>
                            )}
                        </div>

                        <h1 id="event-title" className={styles.title}>
                            {event.title}
                        </h1>

                        <div className={styles.meta}>
                            {startsAt && (
                                <p className={styles.metaItem}>
                                    <CalendarIcon />
                                    <time dateTime={startsAt}>{formatEventRange(startsAt, endsAt)}</time>
                                </p>
                            )}
                            <p className={styles.metaItem}>
                                <MapPinIcon />
                                <span>{event.location}</span>
                            </p>
                        </div>
                    </div>
                </section>

                <div className={styles.body}>
                    <div className={`${styles.container} ${styles.layout}`}>
                        <article className={styles.article}>
                            {event.imageUrl && (
                                <div className={styles.cover}>
                                    <Image
                                        src={event.imageUrl}
                                        alt=""
                                        fill
                                        priority
                                        sizes="(min-width: 1025px) 60vw, 95vw"
                                        className={styles.coverImage}
                                    />
                                </div>
                            )}

                            <p className={styles.lead}>{event.description}</p>

                            {recapParagraphs.length > 0 && (
                                <section aria-labelledby="recap-title" className={styles.section}>
                                    <h2 id="recap-title" className={styles.sectionTitle}>
                                        Compte rendu
                                    </h2>
                                    {recapParagraphs.map((paragraph, index) => (
                                        <p key={index} className={styles.paragraph}>
                                            {paragraph}
                                        </p>
                                    ))}
                                </section>
                            )}

                            {photos.length > 0 && (
                                <section aria-labelledby="photos-title" className={styles.section}>
                                    <h2 id="photos-title" className={styles.sectionTitle}>
                                        En images <span className={styles.sectionCount}>({photos.length})</span>
                                    </h2>
                                    <EventGallery photos={photos} title={event.title} />
                                </section>
                            )}
                        </article>

                        <aside className={styles.aside} aria-label="Informations pratiques">
                            <div className={styles.card}>
                                {showRegistration ? (
                                    <>
                                        <p className={styles.cardTitle}>Participer</p>
                                        <a
                                            href={event.linkUrl!}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={styles.cardButton}
                                        >
                                            {event.linkLabel}
                                            <span className="sr-only"> (nouvel onglet)</span>
                                        </a>
                                        <p className={styles.cardHint}>Inscription sur un formulaire externe.</p>
                                    </>
                                ) : (
                                    <>
                                        <p className={styles.cardTitle}>
                                            {isPast ? "Un événement à organiser ensemble ?" : "Une question ?"}
                                        </p>
                                        <Link href="/#contact" className={styles.cardButton}>
                                            Contactez-nous
                                        </Link>
                                    </>
                                )}
                            </div>
                            <Link href="/evenements" className={styles.backLink}>
                                ← Tous les événements
                            </Link>
                        </aside>
                    </div>
                </div>

                <div className={styles.ctaWrapper}>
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
