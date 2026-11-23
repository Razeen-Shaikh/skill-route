"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { getAuthNavLink } from "@/lib/authNav";

export default function AuthNavLink() {
    const pathname = usePathname();
    const { href, label } = getAuthNavLink(pathname);

    return (
        <Link
            href={href}
            className="inline-flex items-center justify-center rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
        >
            {label}
        </Link>
    );
}
