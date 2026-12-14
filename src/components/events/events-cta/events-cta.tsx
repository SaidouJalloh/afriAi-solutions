import Link from "next/link";
import styles from "@components/events/events-cta/events-cta.module.scss";
import SectionReveal from "@ui/section-reveal/section-reveal";

export default function EventsCta() {
    return (
        <section aria-labelledby="events-cta-title" className={styles.section}>
            <SectionReveal variant="fadeUp" className={styles.wrapper}>
                <p id="events-cta-title" className={styles.text}>
                    Rejoignez l’aventure dès aujourd’hui et faites entendre votre voix !
                </p>
                <Link href="/#contact" className={styles.button}>
                    Contactez-nous
                </Link>
            </SectionReveal>
        </section>
    );
}
