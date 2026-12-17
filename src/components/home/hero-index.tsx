"use client";

import Link from "next/link";
import { useFieldFocus } from "@/components/field/focus";

type Item = { slug: string; title: string; href: string; tint: string; year: string };

/** Índice do hero: passar o mouse (ou focar) numa linha acende o cluster correspondente no campo. */
export function HeroIndex({ items, label }: { items: Item[]; label: string }) {
  const { setSlug } = useFieldFocus();
  return (
    <nav aria-label={label} className="hero-index">
      <p className="label">{label}</p>
      <ol>
        {items.map((it, i) => (
          <li key={it.slug}>
            <Link
              href={it.href}
              transitionTypes={["nav-forward"]}
              className="hero-index-link"
              style={{ ["--c" as string]: it.tint }}
              onPointerEnter={() => setSlug(it.slug)}
              onPointerLeave={() => setSlug(null)}
              onFocus={() => setSlug(it.slug)}
              onBlur={() => setSlug(null)}
            >
              <span className="hero-index-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="hero-index-dot" aria-hidden="true" />
              <span className="hero-index-title">{it.title}</span>
              <span className="hero-index-year">{it.year}</span>
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
