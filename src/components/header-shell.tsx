"use client";

import { useEffect, useState, type ReactNode } from "react";

/** Header fixo: transparente no topo, ganha fundo com blur depois de rolar. */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 24);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header
      data-scrolled={scrolled}
      style={{ viewTransitionName: "site-header" }}
      className="no-print fixed inset-x-0 top-0 z-50 border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-300 data-[scrolled=true]:border-line data-[scrolled=true]:bg-bg/92 data-[scrolled=true]:backdrop-blur-xl"
    >
      {children}
    </header>
  );
}
