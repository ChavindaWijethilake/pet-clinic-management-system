import Link from "next/link";
import type { ReactNode } from "react";
import { LogOut, UserRound } from "lucide-react";
import { Logo } from "@/components/public-header";
import { logoutAction } from "@/app/(auth)/actions";
import { NavLink } from "@/components/nav-link";
import { MobileNav } from "@/components/mobile-nav";

export interface NavItem {
  href: string;
  label: string;
  exact?: boolean;
  /** An icon element, e.g. <PawPrint />. Rendered at 16 px and hidden from screen readers. */
  icon?: ReactNode;
  /** Optional count shown after the label (e.g. unread notifications). */
  badge?: number;
}

/**
 * Layout for signed-in areas: a sidebar from 1024 px, and a top bar with a
 * navigation drawer below that. Navigation only shows links the user may
 * use; every page still checks permissions on the server.
 */
export function AppShell({
  nav,
  user,
  context,
  contextDetail,
  children,
}: {
  nav: NavItem[];
  user: { name: string; email: string };
  /** The area the user is working in, e.g. "Pet owner" or a clinic name. */
  context?: string;
  /** A second line under the context, e.g. the user's roles at the clinic. */
  contextDetail?: string;
  children: ReactNode;
}) {
  const links = (
    <ul className="space-y-0.5">
      {nav.map((item) => (
        <li key={item.href}>
          <NavLink href={item.href} exact={item.exact} icon={item.icon ? <span aria-hidden="true">{item.icon}</span> : undefined}>
            <span className="flex-1">{item.label}</span>
            {item.badge ? (
              <span className="rounded-full bg-warning-soft px-1.5 text-xs font-semibold tabular-nums text-warning-ink">
                {item.badge}
                <span className="sr-only"> new</span>
              </span>
            ) : null}
          </NavLink>
        </li>
      ))}
    </ul>
  );

  const contextBlock = context ? (
    <div className="rounded-lg border border-brand-100 bg-brand-50 px-3 py-2.5">
      <p className="truncate text-sm font-semibold text-brand-800">{context}</p>
      {contextDetail && <p className="truncate text-xs text-brand-700">{contextDetail}</p>}
    </div>
  ) : null;

  const account = (
    <div className="border-t border-line pt-4 text-sm">
      <p className="truncate font-medium text-ink">{user.name}</p>
      <p className="truncate text-xs text-muted">{user.email}</p>
      <div className="mt-3 flex gap-1">
        <Link
          href="/account"
          className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-brand-700 hover:bg-brand-50"
        >
          <UserRound aria-hidden="true" className="size-4" />
          Account
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-muted hover:bg-subtle hover:text-ink"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Log out
          </button>
        </form>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-full flex-1 flex-col lg:flex-row">
      {/* Desktop sidebar */}
      {/* The outer column carries the background and border for the full page height; the inner part stays in view. */}
      <aside className="app-chrome hidden w-64 shrink-0 border-r border-line bg-surface lg:block">
        <div className="sticky top-0 flex h-dvh flex-col gap-5 overflow-y-auto p-5">
          <Logo />
          {contextBlock}
          <nav aria-label="Main" className="flex-1">
            {links}
          </nav>
          {account}
        </div>
      </aside>

      {/* Top bar with a navigation drawer on smaller screens */}
      <header className="app-chrome sticky top-0 z-[1100] flex items-center justify-between gap-3 border-b border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
        <div className="flex min-w-0 items-center gap-3">
          <Logo compact />
          {context && <span className="truncate text-sm font-medium text-brand-800">{context}</span>}
        </div>
        <MobileNav>
          {contextBlock}
          <nav aria-label="Main">{links}</nav>
          {account}
        </MobileNav>
      </header>

      <main id="main" className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">{children}</div>
      </main>
    </div>
  );
}
