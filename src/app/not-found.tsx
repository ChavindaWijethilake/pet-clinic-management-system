import { SearchX } from "lucide-react";
import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="max-w-md text-center">
        <span aria-hidden="true" className="mx-auto mb-4 grid size-12 place-items-center rounded-full bg-brand-100 text-brand-700">
          <SearchX className="size-6" />
        </span>
        <p className="text-sm font-medium text-brand-700">404</p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-ink">Page not found</h1>
        <p className="mt-2 text-muted">
          The page does not exist, or you do not have access to it.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <ButtonLink href="/dashboard">Go to dashboard</ButtonLink>
          <ButtonLink href="/" variant="outline">
            Home
          </ButtonLink>
        </div>
      </div>
    </main>
  );
}
