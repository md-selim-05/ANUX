"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { signOut, useSession } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import NavDropdown from "./NavDropdown";
import NavLinks from "./NavLinks";
import NavRunButtonsContainer from "./NavRunButtonsContainer";
import { Button } from "./ui/button";

export default function Header() {
    const [mounted, setMounted] = useState(false);
    const { theme } = useTheme();
    const { data: session } = useSession();
    const pathname = usePathname();

    useEffect(() => setMounted(true), []);

    if (!mounted || pathname === "/sign-in") return null;

    return (
        <header className="anux-header relative z-30 flex w-full items-center justify-between">
            <Link href="/" className="anux-brand" aria-label="ANUX home">
                <Image src="/anux-logo.svg" alt="" width={32} height={32} />
                <span>ANUX</span>
            </Link>
            {pathname.startsWith("/problem/")
                ? <NavRunButtonsContainer theme={theme} session={session} />
                : <NavLinks theme={theme} session={session} pathname={pathname} />}
            <div className="flex items-center gap-3">
                {!session && (
                    <div className="flex items-center gap-2">
                        <Link href="/sign-in">
                            <Button variant="ghost" className="font-medium">Sign in</Button>
                        </Link>
                        <Link href="/sign-up">
                            <Button className="bg-emerald-700 font-semibold text-white hover:bg-emerald-600">Get started</Button>
                        </Link>
                    </div>
                )}
                {session && <NavDropdown session={session} signOut={signOut} theme={theme} />}
            </div>
        </header>
    );
}
