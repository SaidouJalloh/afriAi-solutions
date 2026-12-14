import Image from "next/image";
import Link from "next/link";
import styles from "@components/events/events-hero/events-hero.module.scss";
import ChevronBottomIcon from "@icons/chevron-bottom";

export default function EventsHero() {
    return (
        <section aria-labelledby="events-hero-title" className={styles.hero}>
            {/* Décor : quadrillages, grand cercle photo, disque clair et médaillons */}
            <div aria-hidden={true} className={`${styles.grid} ${styles.gridTop}`} />
            <div aria-hidden={true} className={`${styles.grid} ${styles.gridBottom}`} />

            <div aria-hidden={true} className={styles.spotlight}>
                <Image
                    src="/evenements/hero-orateur.webp"
                    alt=""
                    width={612}
                    height={323}
                    priority
                    sizes="(min-width: 1025px) 88vw, 170vw"
                    className={styles.spotlightImage}
                />
            </div>

            <div aria-hidden={true} className={styles.disc} />

            <div aria-hidden={true} className={`${styles.medallion} ${styles.medallionTop}`}>
                <Image
                    src="/evenements/hero-podcast.webp"
                    alt=""
                    fill
                    sizes="16rem"
                    className={styles.medallionImage}
                />
            </div>
            <div aria-hidden={true} className={`${styles.medallion} ${styles.medallionBottom}`}>
                <Image
                    src="/evenements/hero-conference.webp"
                    alt=""
                    fill
                    sizes="25rem"
                    className={`${styles.medallionImage} ${styles.medallionImageRight}`}
                />
            </div>

            <div className={styles.content}>
                <h1 id="events-hero-title" className={styles.title}>
                    Événements et cours pour <br className="sm:block hidden" /> enrichir votre parcours
                </h1>

                <nav aria-label="Fil d'Ariane">
                    <ol className={styles.breadcrumb}>
                        <li>
                            <Link href="/" className={styles.breadcrumbLink}>
                                AfriAI Solutions
                            </Link>
                        </li>
                        <li aria-hidden={true} className={styles.breadcrumbSeparator}>
                            &gt;
                        </li>
                        <li aria-current="page" className={styles.breadcrumbCurrent}>
                            Événements
                        </li>
                    </ol>
                </nav>
            </div>

            <a href="#events-list" className={styles.scrollDown} aria-label="Voir les événements">
                <ChevronBottomIcon />
            </a>
        </section>
    );
}
