"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "@/app/admin/admin.module.scss";

/** Onglets de l'admin ; « Publications » couvre aussi création et modification. */
export default function AdminNav({ links }: { links: { href: string; label: string }[] }) {
    const pathname = usePathname();
    const sections = links.filter((link) => link.href !== "/admin").map((link) => link.href);

    const isActive = (href: string) =>
        href === "/admin" ? !sections.some((section) => pathname.startsWith(section)) : pathname.startsWith(href);

    return (
        <nav aria-label="Administration" className={styles.nav}>
            <div className={styles.navInner}>
                {links.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        aria-current={isActive(link.href) ? "page" : undefined}
                        className={`${styles.navLink} ${isActive(link.href) ? styles.navLinkActive : ""}`}
                    >
                        {link.label}
                    </Link>
                ))}
            </div>
        </nav>
    );
}
