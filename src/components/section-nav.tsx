"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

type Item = { id: string; label: string; href: string };

/**
 * Navegação do topo com uma pílula que desliza (Motion, layout compartilhado):
 * segue o cursor e, parada, marca a seção em que o leitor está na home.
 */
export function SectionNav({ items, label, also = {} }: { items: Item[]; label: string; also?: Record<string, string> }) {
  const pathname = usePathname() || "/";
  const onHome = /^\/(pt|en)?\/?$/.test(pathname);
  const [active, setActive] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    if (!onHome) return;
    const ids = [...items.map((i) => i.id), ...Object.keys(also)];
    let raf = 0;
    const read = () => {
      raf = 0;
      let cur: string | null = null;
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= window.innerHeight * 0.4) {
          if (!cur || el.getBoundingClientRect().top > document.getElementById(cur)!.getBoundingClientRect().top) cur = id;
        }
      }
      setActive(cur ? (also[cur] ?? cur) : null);
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read);
    };
    read();
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("scroll", on);
      cancelAnimationFrame(raf);
    };
  }, [onHome, items, also]);

  const current = hover ?? (onHome ? active : null);
  return (
    <nav aria-label={label} className="ml-auto hidden md:block">
      <ul className="flex items-center gap-1 text-sm text-fg-2" onPointerLeave={() => setHover(null)}>
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={it.href}
              aria-current={onHome && active === it.id ? "true" : undefined}
              onPointerEnter={() => setHover(it.id)}
              onFocus={() => setHover(it.id)}
              onBlur={() => setHover(null)}
              className="relative isolate block rounded-full px-3 py-1.5 transition-colors duration-200 hover:text-fg aria-[current=true]:text-fg"
            >
              {current === it.id ? (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 -z-10 rounded-full bg-bg-2"
                  transition={{ type: "spring", stiffness: 520, damping: 40 }}
                />
              ) : null}
              {it.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
