"use client";

import { useRef } from "react";
import { DESKTOP, gsap, MOTION_OK, useGSAP } from "./gsap";
import { heroScroll } from "@/components/field3d/scroll-state";

/**
 * Saída do hero ligada à rolagem: o nome desce mais devagar que a página e apaga,
 * e a câmera 3D atravessa as nuvens (lê heroScroll.progress).
 * No desktop o lado direito também sobe e some; no celular ele é o conteúdo principal e fica.
 */
export function HeroScroll() {
  const marker = useRef<HTMLSpanElement>(null);
  useGSAP(() => {
    const hero = marker.current?.closest<HTMLElement>(".hero");
    if (!hero) return;
    const q = (sel: string) => hero.querySelector(sel);
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap
        .timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: hero,
            start: "top top",
            end: "bottom top",
            scrub: true,
            onUpdate: (self) => {
              heroScroll.progress = self.progress;
            },
          },
        })
        .to(q(".hero-name"), { yPercent: 38, opacity: 0.15 }, 0)
        .to(q(".hero-top"), { y: -24, opacity: 0 }, 0)
        .to(q(".hero-scroll"), { opacity: 0, duration: 0.25 }, 0)
        // o campo começa invisível até o WebGL subir: a rolagem mexe numa variável, não na opacidade dele
        .fromTo(hero, { "--field-fade": 1 }, { "--field-fade": 0.55 }, 0);
      return () => {
        heroScroll.progress = 0;
      };
    });
    mm.add(DESKTOP, () => {
      gsap.to(q(".hero-side"), {
        y: -64,
        opacity: 0,
        ease: "none",
        scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true },
      });
    });
    return () => mm.revert();
  });
  return <span ref={marker} hidden />;
}
