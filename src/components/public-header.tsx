import Link from "next/link";
import { LayoutDashboard, LogIn, Map, Search, UserPlus } from "lucide-react";
import { ButtonLink } from "@/components/ui";
import { HeaderShell } from "@/components/header-shell";
import { MobileNav } from "@/components/mobile-nav";

/** A map pin holding a paw: clinics you can find, for the pets you bring. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className}>
      <rect width="32" height="32" rx="9" fill="#176B65" />
      <path d="M16 6.5c-4.4 0-8 3.4-8 7.8 0 5.6 8 11.7 8 11.7s8-6.1 8-11.7c0-4.4-3.6-7.8-8-7.8Z" fill="#fff" />
      <g fill="#176B65">
        <ellipse cx="16" cy="16.4" rx="2.6" ry="2.2" />
        <circle cx="12.7" cy="13.1" r="1.2" />
        <circle cx="15" cy="11.4" r="1.2" />
        <circle cx="17.6" cy="11.6" r="1.2" />
        <circle cx="19.5" cy="13.6" r="1.2" />
      </g>
    </svg>
  );
}

/** The product name with its mark. `compact` hides the words on very small screens. */
export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-brand-800"
    >
      <LogoMark />
      <span className={compact ? "sr-only sm:not-sr-only" : undefined}>Pet Clinic</span>
    </Link>
  );
}

const navLink =
  "relative rounded-lg px-3 py-2 text-ink after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-brand-600 after:transition-transform after:duration-200 hover:after:scale-x-100";

const drawerLink = "flex h-10 items-center gap-3 rounded-lg px-3 text-sm text-ink hover:bg-subtle [&_svg]:size-4 [&_svg]:text-muted";

export function PublicHeader({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <HeaderShell>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo />
        {/* Full navigation from 640 px */}
        <nav aria-label="Main" className="hidden items-center gap-1 text-sm sm:flex">
          <Link href="/clinics" className={navLink}>
            Find clinics
          </Link>
          <Link href="/clinics/map" className={navLink}>
            Clinic map
          </Link>
          {signedIn ? (
            <ButtonLink href="/dashboard">Dashboard</ButtonLink>
          ) : (
            <>
              <Link href="/login" className={navLink}>
                Log in
              </Link>
              <ButtonLink href="/register">Register</ButtonLink>
            </>
          )}
        </nav>
        {/* Phones: the same links in a drawer, so nothing is hidden */}
        <div className="sm:hidden">
          <MobileNav>
            <nav aria-label="Main">
              <ul className="space-y-0.5">
                <li>
                  <Link href="/clinics" className={drawerLink}>
                    <Search aria-hidden="true" />
                    Find clinics
                  </Link>
                </li>
                <li>
                  <Link href="/clinics/map" className={drawerLink}>
                    <Map aria-hidden="true" />
                    Clinic map
                  </Link>
                </li>
                {signedIn ? (
                  <li>
                    <Link href="/dashboard" className={drawerLink}>
                      <LayoutDashboard aria-hidden="true" />
                      Dashboard
                    </Link>
                  </li>
                ) : (
                  <>
                    <li>
                      <Link href="/login" className={drawerLink}>
                        <LogIn aria-hidden="true" />
                        Log in
                      </Link>
                    </li>
                    <li>
                      <Link href="/register" className={drawerLink}>
                        <UserPlus aria-hidden="true" />
                        Register
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </nav>
          </MobileNav>
        </div>
      </div>
    </HeaderShell>
  );
}

export function PublicFooter() {
  return (
    <footer className="app-chrome mt-auto border-t border-line bg-surface">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-8 text-sm text-muted sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-center gap-2.5">
          <LogoMark className="h-6 w-6" />
          <span className="font-display font-semibold text-brand-800">Pet Clinic</span>
        </div>
        <p className="max-w-xl text-xs leading-relaxed">
          An academic prototype using fictional demonstration data. Health information shown here is not veterinary
          advice. Map data from OpenStreetMap contributors.
        </p>
      </div>
    </footer>
  );
}
