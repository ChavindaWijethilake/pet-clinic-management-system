"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function NavLink({ href, exact, children }: { href: string; exact?: boolean; children: ReactNode }) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={
        active
          ? "block rounded-lg bg-brand-600 px-3 py-2 text-sm font-medium text-white"
          : "block rounded-lg px-3 py-2 text-sm text-ink hover:bg-canvas"
      }
    >
      {children}
    </Link>
  );
}
