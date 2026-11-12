"use client";

import Link from "next/link";

export default function NavLinks({ session, pathname }) {
    const links = [
        { href: "/problems", label: "Practice" },
        ...(session ? [{ href: "/learning", label: "Study plan" }] : []),
        { href: "/solution", label: "Community" },
        { href: "/about", label: "Explore" },
        { href: "/store", label: "Store" },
        ...(session?.user?.userType === "admin" ? [{ href: "/add-problem", label: "Add problem" }] : []),
    ];

    return (
        <nav className="anux-nav flex flex-1 items-center justify-center gap-1">
            {links.map(({ href, label }) => (
                <Link
                    key={href}
                    href={href}
                    aria-current={pathname === href || pathname.startsWith(`${href}/`) ? "page" : undefined}
                >
                    {label}
                </Link>
            ))}
        </nav>
    );
}
