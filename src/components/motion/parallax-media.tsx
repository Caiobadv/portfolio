"use client";

import { useRef, type ReactNode } from "react";
import { gsap, MOTION_OK, useGSAP } from "./gsap";

type Props = {
  className?: string;
  children: ReactNode;
  /** "reveal": abre a máscara ao entrar e o print desliza dentro dela. "zoom": só aproxima ao sair (topo da página). */
  variant?: "reveal" | "zoom";
};

/**
 * Print com profundidade: a moldura abre ao entrar na tela e a imagem anda mais devagar que a página.
 * Na variante "zoom" o estado inicial é o natural (não pula quando a página hidrata).
 */
export function ParallaxMedia({ className, children, variant = "reveal" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const imgs = el.querySelectorAll<HTMLElement>(":scope .frame-viewport .frame-img, :scope .frame-bare .frame-img");
        if (variant === "zoom") {
          gsap.to(imgs, {
            scale: 1.07,
            yPercent: 3,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 15%", end: "bottom top", scrub: true },
          });
          return;
        }
        gsap.fromTo(
          el,
          { clipPath: "inset(7% 5% 7% 5% round 18px)" },
          {
            clipPath: "inset(0% 0% 0% 0% round 0px)",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 96%", end: "top 50%", scrub: 0.5 },
          },
        );
        gsap.fromTo(
          imgs,
          { yPercent: -2, scale: 1.045 },
          {
            yPercent: 2,
            scale: 1.045,
            ease: "none",
            scrollTrigger: { trigger: el, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
