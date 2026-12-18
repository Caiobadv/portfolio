"use client";

import { useEffect, useRef } from "react";
import { animate, useInView } from "motion/react";
import type { Locale } from "@/i18n/config";

const PT = /^(\d{1,3}(?:\.\d{3})+|\d+)(\s?%)?$/;
const EN = /^(\d{1,3}(?:,\d{3})+|\d+)(\s?%)?$/;

/**
 * Número que conta de zero até o valor quando aparece (Motion).
 * Só inteiros simples ("183", "1.796", "69%"); frações, faixas e textos ficam como estão.
 * O leitor de tela lê sempre o valor final; a contagem é só visual.
 */
export function CountUp({ value, locale }: { value: string; locale: Locale }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const m = (locale === "pt" ? PT : EN).exec(value);
  const target = m ? Number(m[1].replace(/[.,]/g, "")) : null;
  const suffix = m?.[2] ?? "";

  // fora da tela, começa do zero (sem piscar o valor final antes da contagem)
  useEffect(() => {
    const el = ref.current;
    if (!el || target === null || target < 3) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (el.getBoundingClientRect().top > window.innerHeight) el.dataset.pending = "true";
  }, [target]);

  useEffect(() => {
    const el = ref.current;
    if (!el || !inView || target === null || el.dataset.pending !== "true") return;
    const fmt = new Intl.NumberFormat(locale === "pt" ? "pt-BR" : "en-US");
    const controls = animate(0, target, {
      duration: Math.min(1.6, 0.6 + target / 400),
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = fmt.format(Math.round(v)) + suffix;
      },
      onComplete: () => {
        delete el.dataset.pending;
      },
    });
    return () => controls.stop();
  }, [inView, target, suffix, locale]);

  if (target === null) return <>{value}</>;
  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={ref} aria-hidden="true" className="count-up">
        {value}
      </span>
    </>
  );
}
