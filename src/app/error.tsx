"use client";

import { Button } from "@/components/ui";

/** Shown when a page fails unexpectedly. No technical details are displayed. */
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-semibold text-ink">Something went wrong</h1>
        <p className="mt-2 text-muted">The page could not be loaded. Please try again.</p>
        <Button className="mt-6" onClick={reset}>
          Try again
        </Button>
      </div>
    </main>
  );
}
