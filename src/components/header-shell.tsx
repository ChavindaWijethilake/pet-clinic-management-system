"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Sticky header that gains a shadow once the page has scrolled. */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 8);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header
      className={`sticky top-0 z-[1100] border-b bg-surface/90 backdrop-blur-md transition-shadow duration-300 ${
        scrolled ? "border-line shadow-[0_6px_20px_-12px_rgba(14,67,64,0.35)]" : "border-transparent"
      }`}
    >
      {children}
    </header>
  );
}
