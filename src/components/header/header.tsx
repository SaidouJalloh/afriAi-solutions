"use client";
import MenuTablerIcon from "@icons/menu-tabler";
import { useEffect, useState } from "react";
import MenuCloseIcon from "@icons/menu-close";
import styles from "@components/header/header.module.scss";
import Logo from "@ui/logo/logo";
import { scrollToSection } from "@/utils/scroll-to-section";
import Link from "next/link";

type CurrentPageType = "landing-page" | "faq" | "events";

interface HeaderProps {
    currentPage?: CurrentPageType;
}

type MenuLinkType = {
    label: string;
    href: string;
};

const menuLink: MenuLinkType[] = [
    { label: "Accueil", href: "#home" },
    { label: "À Propos", href: "#about" },
    { label: "Services", href: "#services" },
    { label: "Réalisations", href: "#projects" },
    { label: "Événements", href: "/evenements" },
    { label: "Équipe", href: "#team" },
    { label: "Contact", href: "#contact" },
];

const isRoute = (href: string) => href.startsWith("/");

export default function Header({ currentPage = "landing-page" }: HeaderProps) {
    const [isMobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
    const isLanding = currentPage === "landing-page";

    useEffect(() => {
        const isCrolling = () => {
            setMobileMenuOpen(false);
        };
        window.addEventListener("scroll", isCrolling);

        return () => window.removeEventListener("scroll", isCrolling);
    }, []);

    // Rend un lien de navigation :
    // - lien de route (/…) → <Link>
    // - ancre depuis l'accueil → scroll fluide
    // - ancre depuis une autre page → navigation vers /#ancre
    const renderNavItem = (link: MenuLinkType, className: string, onNavigate?: () => void) => {
        if (isRoute(link.href)) {
            return (
                <Link href={link.href} className={className} onClick={onNavigate}>
                    {link.label}
                </Link>
            );
        }
        if (isLanding) {
            return (
                <button
                    type="button"
                    className={className}
                    onClick={() => {
                        onNavigate?.();
                        scrollToSection(link.href);
                    }}
                >
                    {link.label}
                </button>
            );
        }
        return (
            <Link href={`/${link.href}`} className={className} onClick={onNavigate}>
                {link.label}
            </Link>
        );
    };

    const renderCta = (onNavigate?: () => void) => {
        if (isLanding) {
            return (
                <button
                    type="button"
                    onClick={() => {
                        onNavigate?.();
                        scrollToSection("#contact");
                    }}
                    className={styles.ctaButton}
                >
                    Devis Gratuit
                </button>
            );
        }
        return (
            <Link href="/#contact" className={styles.ctaButton} onClick={onNavigate}>
                Devis Gratuit
            </Link>
        );
    };

    const closeMenu = () => setMobileMenuOpen(false);

    return (
        <>
            {/* Desktop Header */}
            <header className={styles.desktopHeader}>
                <Link href="/" className={styles.logoContainer}>
                    <Logo />
                </Link>

                <nav>
                    <ul className={styles.navList}>
                        {menuLink.map((link) => (
                            <li key={link.label}>{renderNavItem(link, styles.navItem)}</li>
                        ))}
                        <li>{renderCta()}</li>
                    </ul>
                </nav>
            </header>

            {/* Mobile and Tablet Navigation */}
            <aside className={styles.mobileAside}>
                <div className={styles.mobileHeader}>
                    <Link href="/" className={styles.mobileLogoContainer}>
                        <Logo />
                    </Link>
                    <button
                        type="button"
                        className={styles.menuButton}
                        aria-label={isMobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                        onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}
                    >
                        {isMobileMenuOpen ? <MenuCloseIcon /> : <MenuTablerIcon />}
                    </button>
                </div>
            </aside>

            {/* overlay */}
            {isMobileMenuOpen && <div onClick={closeMenu} className={styles.overlay} />}

            {/* Mobile Navigation Menu */}
            {isMobileMenuOpen && (
                <nav className={styles.mobileNav}>
                    <ul className={styles.mobileNavList}>
                        {menuLink.map((link) => (
                            <li key={link.label}>{renderNavItem(link, styles.mobileNavItem, closeMenu)}</li>
                        ))}
                        <li>{renderCta(closeMenu)}</li>
                    </ul>
                </nav>
            )}
        </>
    );
}
