import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/public-header";
import { logoutAction } from "@/app/(auth)/actions";
import { NavLink } from "@/components/nav-link";

export interface NavItem {
  href: string;
  label: string;
  exact?: boolean;
}

/**
 * Layout for signed-in areas. Navigation only shows links the user may use;
 * the pages themselves still check permissions on the server.
 */
export function AppShell({
  nav,
  user,
  context,
  children,
}: {
  nav: NavItem[];
  user: { name: string; email: string };
  context?: string;
  children: ReactNode;
}) {
  const links = (
    <ul className="space-y-1">
      {nav.map((item) => (
        <li key={item.href}>
          <NavLink href={item.href} exact={item.exact}>
            {item.label}
          </NavLink>
        </li>
      ))}
    </ul>
  );

  const account = (
    <div className="border-t border-line pt-4 text-sm">
      <p className="truncate font-medium text-ink">{user.name}</p>
      <p className="truncate text-xs text-muted">{user.email}</p>
      <div className="mt-3 flex gap-2">
        <Link href="/account" className="rounded-lg px-2 py-1 text-brand-700 hover:bg-brand-50">
          Account
        </Link>
        <form action={logoutAction}>
          <button type="submit" className="rounded-lg px-2 py-1 text-muted hover:bg-canvas hover:text-ink">
            Log out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-full flex-1 flex-col md:flex-row">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col gap-6 border-r border-line bg-white p-5 md:flex">
        <Logo />
        {context && <p className="rounded-lg bg-brand-50 px-3 py-2 text-xs font-medium text-brand-800">{context}</p>}
        <nav aria-label="Main" className="flex-1">
          {links}
        </nav>
        {account}
      </aside>

      {/* Mobile header with a collapsible menu */}
      <details className="group border-b border-line bg-white md:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3">
          <Logo />
          <span className="rounded-lg border border-line px-3 py-1 text-sm">Menu</span>
        </summary>
        <div className="space-y-4 px-4 pb-4">
          {context && <p className="text-xs font-medium text-brand-800">{context}</p>}
          <nav aria-label="Main">{links}</nav>
          {account}
        </div>
      </details>

      <main className="flex-1 px-4 py-6 sm:px-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
