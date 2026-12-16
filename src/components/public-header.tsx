import Link from "next/link";
import { ButtonLink } from "@/components/ui";
import { HeaderShell } from "@/components/header-shell";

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

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-brand-800">
      <LogoMark />
      <span>Pet Clinic</span>
    </Link>
  );
}

const navLink =
  "relative rounded-lg px-3 py-2 text-ink after:absolute after:inset-x-3 after:bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-brand-600 after:transition-transform after:duration-200 hover:after:scale-x-100";

export function PublicHeader({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <HeaderShell>
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Logo />
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
          <Link href="/clinics" className={navLink}>
            Find clinics
          </Link>
          <Link href="/clinics/map" className={`${navLink} hidden sm:block`}>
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
      </div>
    </HeaderShell>
  );
}

export function PublicFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-white">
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
