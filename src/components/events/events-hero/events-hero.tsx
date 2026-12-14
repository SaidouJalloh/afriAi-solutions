import Image from "next/image";
import Link from "next/link";
import styles from "@components/events/events-hero/events-hero.module.scss";
import ChevronBottomIcon from "@icons/chevron-bottom";

export default function EventsHero() {
    return (
        <section aria-labelledby="events-hero-title" className={styles.hero}>
            <div className={styles.content}>
                <h1 id="events-hero-title" className={styles.title}>
                    Événements et cours pour <br className="sm:block hidden" /> enrichir votre parcours
                </h1>

                <nav aria-label="Fil d'Ariane" className={styles.breadcrumb}>
                    <Link href="/" className={styles.breadcrumbLink}>
                        AfriAI Solutions
                    </Link>
                    <span aria-hidden={true}>›</span>
                    <span className={styles.breadcrumbCurrent}>Événements</span>
                </nav>
            </div>

            {/* Images décoratives */}
            <div aria-hidden={true} className={styles.circleTop}>
                <Image src="/man-with-laptop.jpg" alt="" width={220} height={220} className={styles.circleImage} />
            </div>
            <div aria-hidden={true} className={styles.circleBottom}>
                <Image src="/black-man-with-costum.jpg" alt="" width={260} height={260} className={styles.circleImage} />
            </div>

            <a href="#events-list" className={styles.scrollDown} aria-label="Voir les événements">
                <ChevronBottomIcon />
            </a>
        </section>
    );
}
