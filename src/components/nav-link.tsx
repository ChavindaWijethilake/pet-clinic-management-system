"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function NavLink({
  href,
  exact,
  icon,
  children,
}: {
  href: string;
  exact?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors [&_svg]:size-4 [&_svg]:shrink-0 ${
        active ? "bg-brand-600 font-medium text-white" : "text-ink hover:bg-subtle [&_svg]:text-muted"
      }`}
    >
      {icon}
      {children}
    </Link>
  );
}
