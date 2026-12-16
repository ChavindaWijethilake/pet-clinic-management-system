"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { Menu, X } from "lucide-react";

/**
 * Navigation drawer for small screens, built on the native <dialog> element
 * (focus stays inside while it is open; Esc closes it). It closes itself
 * after the user follows a link.
 */
export function MobileNav({ children, label = "Menu" }: { children: ReactNode; label?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    dialog.current?.close();
  }, [pathname]);

  return (
    <>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong/60 bg-surface px-3 text-sm font-medium text-ink hover:bg-subtle"
        aria-haspopup="dialog"
      >
        <Menu aria-hidden="true" className="size-4" />
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-label="Navigation"
        className="drawer w-[min(20rem,85vw)] border-r border-line bg-surface p-0 text-ink shadow-xl"
        // Clicking the backdrop (the dialog element itself, outside its content) closes the drawer.
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="flex h-full flex-col gap-5 overflow-y-auto p-5">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => dialog.current?.close()}
              className="inline-flex size-10 items-center justify-center rounded-lg text-muted hover:bg-subtle hover:text-ink"
              aria-label="Close menu"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </>
  );
}
