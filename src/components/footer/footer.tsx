// "use client";
// import ChevronDoubleRight from "@icons/chevron-double-right";
// import FacebookLogoIcon from "@icons/facebook-logo";
// import LinkedInLogoIcon from "@icons/linkedIn-logo";
// import SendPlaneIcon from "@icons/send-plane";
// import TwitterLogoIcon from "@icons/twitter-logo";
// import Link from "next/link";
// import styles from "@components/footer/footer.module.scss";
// import { scrollToSection } from "@/utils/scroll-to-section";
// import Image from "next/image";

// type currentPageType = "landing-page" | "faq";
// interface FooterProps {
//     currentPage?: currentPageType;
// }
// interface InfoLinkProps {
//     href: string;
//     label: string;
//     isInternal: boolean;
//     currentPage: currentPageType;
// }
// interface BottomLinkProps {
//     href: string;
//     label: string;
//     isInternal: boolean;
//     currentPage?: currentPageType;
// }

// const infoLinks = [
//     { href: "#services", label: "Services", isInternal: true },
//     { href: "#projects", label: "Projets", isInternal: true },
//     { href: "#team", label: "Équipe", isInternal: true },
//     { href: "#faq", label: "FAQ", isInternal: true },
//     { href: "/conditions-generales", label: "Conditions Générales", isInternal: false },
//     { href: "/politique-utilisation", label: "Politique d'Utilisation", isInternal: false },
// ];

// const socialLinks = [
//     { Icon: FacebookLogoIcon, href: "https://www.facebook.com/share/1BamMnqKN3/?mibextid=wwXIfr", label: "Facebook" },
//     { Icon: LinkedInLogoIcon, href: "https://www.linkedin.com/company/afriai-solutions/", label: "LinkedIn" },
// ];

// const footerBottomLinks = [
//     { href: "#home", label: "Accueil", isInternal: true },
//     { href: "#about", label: "À propos", isInternal: true },
//     { href: "/conditions-generales", label: "Conditions Générales", isInternal: false },
//     { href: "/politique-utilisation", label: "Politique d'Utilisation", isInternal: false },
//     { href: "#contact", label: "Contact", isInternal: true },
// ];

// function InfoLink({ href, label, isInternal, currentPage = "landing-page" }: InfoLinkProps) {
//     const handleClick = (e: React.MouseEvent) => {
//         e.preventDefault();
//         scrollToSection(href);
//     };

//     if (currentPage === "faq") {
//         return (
//             <li>
//                 <Link href={`/${href}`} className={styles.infoLink}>
//                     <ChevronDoubleRight className={styles.chevronIcon} />
//                     <span>{label}</span>
//                 </Link>
//             </li>
//         );
//     }
//     if (isInternal && href.startsWith("#")) {
//         return (
//             <li>
//                 <button onClick={handleClick} className={styles.infoLink}>
//                     <ChevronDoubleRight className={styles.chevronIcon} />
//                     <span>{label}</span>
//                 </button>
//             </li>
//         );
//     }

//     return (
//         <li>
//             <Link href={href} className={styles.infoLink}>
//                 <ChevronDoubleRight className={styles.chevronIcon} />
//                 <span>{label}</span>
//             </Link>
//         </li>
//     );
// }

// function BottomLink({ href, label, isInternal, currentPage = "landing-page" }: BottomLinkProps) {
//     const handleClick = (e: React.MouseEvent) => {
//         e.preventDefault();
//         scrollToSection(href);
//     };

//     if (currentPage === "faq") {
//         return (
//             <li>
//                 <Link href={`/${href}`} className={styles.bottomLink}>
//                     {label}
//                 </Link>
//             </li>
//         );
//     }

//     if (isInternal && href.startsWith("#")) {
//         return (
//             <li>
//                 <button onClick={handleClick} className={styles.bottomLink}>
//                     {label}
//                 </button>
//             </li>
//         );
//     }

//     return (
//         <li>
//             <Link href={href} className={styles.bottomLink}>
//                 {label}
//             </Link>
//         </li>
//     );
// }

// export default function Footer({ currentPage = "landing-page" }: FooterProps) {
//     const currentYear = new Date().getFullYear();

//     return (
//         <footer className={styles.footer}>
//             <div className={styles.container}>
//                 <div className={styles.topSection}>
//                     {/* Logo + Description + Réseaux sociaux */}
//                     <section className={styles.logoSection}>
//                         <div className={styles.logoWrapper}>
//                             <Image src="/logo.png" alt="AfriAi Solutions Logo" width={50} height={50} quality={75} />
//                             <h2 className={styles.logoText}>
//                                 Afri<span className={styles.logoTextSpan}>AI</span> Solutions
//                             </h2>
//                         </div>
//                         <p className={styles.description}>
//                             Nous concevons des interfaces sur mesure et développons des solutions adaptées à vos
//                             besoins. Nous connectons les idées aux technologies.
//                         </p>
//                         <h3 className={styles.socialTitle}>Suivez-nous</h3>
//                         <ul className={styles.socialList}>
//                             {socialLinks.map((social, i) => (
//                                 <li key={i}>
//                                     <Link href={social.href}>
//                                         <span className="sr-only">{social.label}</span>
//                                         <social.Icon className={`${styles.socialIcon} ${social.className || ""}`} />
//                                     </Link>
//                                 </li>
//                             ))}
//                         </ul>
//                     </section>

//                     {/* Informations */}
//                     <section className={styles.infoSection}>
//                         <h3>
//                             Informations <span></span>
//                         </h3>
//                         <ul>
//                             {infoLinks.map((link, i) => (
//                                 <InfoLink
//                                     key={i}
//                                     href={link.href}
//                                     label={link.label}
//                                     isInternal={link.isInternal}
//                                     currentPage={currentPage}
//                                 />
//                             ))}
//                         </ul>
//                     </section>

//                     {/* Newsletter */}
//                     <section className={styles.newsletterSection}>
//                         <h3>
//                             Newsletter <span></span>
//                         </h3>
//                         <p>Un concentré d'inspiration et de tech, une fois de temps en temps. Ça vous dit ?.</p>
//                         <form>
//                             <div className={styles.newsletterForm}>
//                                 <input type="email" name="email" placeholder="Votre adresse mail" />
//                                 <button aria-label="Envoyer" type="submit" disabled={true}>
//                                     <SendPlaneIcon />
//                                 </button>
//                             </div>
//                         </form>
//                     </section>
//                 </div>
//             </div>

//             {/* Footer bas */}
//             <div className={styles.bottomBar}>
//                 <section className={styles.bottomContent}>
//                     <p>© {currentYear} AfriAi Solutions Tous droits réservés</p>
//                     <ul>
//                         {footerBottomLinks.map((link, i) => (
//                             <BottomLink
//                                 key={i}
//                                 href={link.href}
//                                 label={link.label}
//                                 isInternal={link.isInternal}
//                                 currentPage={currentPage}
//                             />
//                         ))}
//                     </ul>
//                 </section>
//             </div>
//         </footer>
//     );
// }







// new version update fix bug
"use client";
// import ChevronDoubleRight from "@icons/chevron-double-right";
// import FacebookLogoIcon from "@icons/facebook-logo";
// import LinkedInLogoIcon from "@icons/linkedIn-logo";
// import SendPlaneIcon from "@icons/send-plane";
// import TwitterLogoIcon from "@icons/twitter-logo";
// import Link from "next/link";
// import styles from "@components/footer/footer.module.scss";
// import { scrollToSection } from "@/utils/scroll-to-section";
// import Image from "next/image";
// import InstagramLogoIcon from "@icons/instagram-logo"; // Vérifie le nom exact dans ton dossier @icons
// // import TwitterLogoIcon from "@icons/twitter-logo";


// Icônes
import ChevronDoubleRight from "@icons/chevron-double-right";
import FacebookLogoIcon from "@icons/facebook-logo";
import InstagramLogoIcon from "@icons/instagram-logo";
import LinkedInLogoIcon from "@icons/linkedIn-logo";
import SendPlaneIcon from "@icons/send-plane";
import TwitterLogoIcon from "@icons/twitter-logo";

// Next.js & React
import Link from "next/link";
import Image from "next/image";

// Styles & Utils
import styles from "@components/footer/footer.module.scss";
import { scrollToSection } from "@/utils/scroll-to-section";



type currentPageType = "landing-page" | "faq" | "events";
interface FooterProps {
    currentPage?: currentPageType;
}
interface InfoLinkProps {
    href: string;
    label: string;
    isInternal: boolean;
    currentPage: currentPageType;
}
interface BottomLinkProps {
    href: string;
    label: string;
    isInternal: boolean;
    currentPage?: currentPageType;
}

const infoLinks = [
    { href: "#services", label: "Services", isInternal: true },
    { href: "#projects", label: "Projets", isInternal: true },
    { href: "/evenements", label: "Événements", isInternal: false },
    { href: "#team", label: "Équipe", isInternal: true },
    { href: "#faq", label: "FAQ", isInternal: true },
    { href: "/conditions-generales", label: "Conditions Générales", isInternal: false },
    { href: "/politique-utilisation", label: "Politique d'Utilisation", isInternal: false },
];

const socialLinks = [
    { 
        Icon: FacebookLogoIcon, 
        href: "https://www.facebook.com/share/1BamMnqKN3/?mibextid=wwXIfr", 
        label: "Facebook" 
    },
    { 
        Icon: LinkedInLogoIcon, 
        href: "https://www.linkedin.com/company/afriai-solutions/", 
        label: "LinkedIn" 
    },
    { 
        Icon: InstagramLogoIcon, 
        href: "https://www.instagram.com/afriai_solutions/", 
        label: "Instagram" 
    },
    { 
        Icon: TwitterLogoIcon, 
        href: "https://x.com/AfriaiSolutions", 
        label: "X (Twitter)" 
    },
];
const footerBottomLinks = [
    { href: "#home", label: "Accueil", isInternal: true },
    { href: "#about", label: "À propos", isInternal: true },
    { href: "/conditions-generales", label: "Conditions Générales", isInternal: false },
    { href: "/politique-utilisation", label: "Politique d'Utilisation", isInternal: false },
    { href: "#contact", label: "Contact", isInternal: true },
];

function InfoLink({ href, label, isInternal, currentPage = "landing-page" }: InfoLinkProps) {
    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        scrollToSection(href);
    };

    const isAnchor = href.startsWith("#");

    // Ancre : scroll fluide sur l'accueil, sinon navigation vers /#ancre
    if (isInternal && isAnchor) {
        if (currentPage === "landing-page") {
            return (
                <li>
                    <button onClick={handleClick} className={styles.infoLink}>
                        <ChevronDoubleRight className={styles.chevronIcon} />
                        <span>{label}</span>
                    </button>
                </li>
            );
        }
        return (
            <li>
                <Link href={`/${href}`} className={styles.infoLink}>
                    <ChevronDoubleRight className={styles.chevronIcon} />
                    <span>{label}</span>
                </Link>
            </li>
        );
    }

    return (
        <li>
            <Link href={href} className={styles.infoLink}>
                <ChevronDoubleRight className={styles.chevronIcon} />
                <span>{label}</span>
            </Link>
        </li>
    );
}

function BottomLink({ href, label, isInternal, currentPage = "landing-page" }: BottomLinkProps) {
    const handleClick = (e: React.MouseEvent) => {
        e.preventDefault();
        scrollToSection(href);
    };

    const isAnchor = href.startsWith("#");

    if (isInternal && isAnchor) {
        if (currentPage === "landing-page") {
            return (
                <li>
                    <button onClick={handleClick} className={styles.bottomLink}>
                        {label}
                    </button>
                </li>
            );
        }
        return (
            <li>
                <Link href={`/${href}`} className={styles.bottomLink}>
                    {label}
                </Link>
            </li>
        );
    }

    return (
        <li>
            <Link href={href} className={styles.bottomLink}>
                {label}
            </Link>
        </li>
    );
}

export default function Footer({ currentPage = "landing-page" }: FooterProps) {
    const currentYear = new Date().getFullYear();

    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.topSection}>
                    {/* Logo + Description + Réseaux sociaux */}
                    <section className={styles.logoSection}>
                        <div className={styles.logoWrapper}>
                            <Image src="/logo.png" alt="AfriAi Solutions Logo" width={50} height={50} quality={75} />
                            <h2 className={styles.logoText}>
                                Afri<span className={styles.logoTextSpan}>AI</span> Solutions
                            </h2>
                        </div>
                        <p className={styles.description}>
                            Nous concevons des interfaces sur mesure et développons des solutions adaptées à vos
                            besoins. Nous connectons les idées aux technologies.
                        </p>
                        <h3 className={styles.socialTitle}>Suivez-nous</h3>
                        <ul className={styles.socialList}>
                            {socialLinks.map((social, i) => (
                                <li key={i}>
                                    <Link href={social.href}>
                                        <span className="sr-only">{social.label}</span>
                                        {/* CORRECTION ICI : Suppression de social.className qui n'existait pas */}
                                        <social.Icon className={styles.socialIcon} />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </section>

                    {/* Informations */}
                    <section className={styles.infoSection}>
                        <h3>
                            Informations <span></span>
                        </h3>
                        <ul>
                            {infoLinks.map((link, i) => (
                                <InfoLink
                                    key={i}
                                    href={link.href}
                                    label={link.label}
                                    isInternal={link.isInternal}
                                    currentPage={currentPage}
                                />
                            ))}
                        </ul>
                    </section>

                    {/* Newsletter */}
                    <section className={styles.newsletterSection}>
                        <h3>
                            Newsletter <span></span>
                        </h3>
                        <p>Un concentré d'inspiration et de tech, une fois de temps en temps. Ça vous dit ?.</p>
                        <form>
                            <div className={styles.newsletterForm}>
                                <input type="email" name="email" placeholder="Votre adresse mail" />
                                <button aria-label="Envoyer" type="submit" disabled={true}>
                                    <SendPlaneIcon />
                                </button>
                            </div>
                        </form>
                    </section>
                </div>
            </div>

            {/* Footer bas */}
            <div className={styles.bottomBar}>
                <section className={styles.bottomContent}>
                    <p>© {currentYear} AfriAi Solutions Tous droits réservés</p>
                    <ul>
                        {footerBottomLinks.map((link, i) => (
                            <BottomLink
                                key={i}
                                href={link.href}
                                label={link.label}
                                isInternal={link.isInternal}
                                currentPage={currentPage}
                            />
                        ))}
                    </ul>
                </section>
            </div>
        </footer>
    );
}