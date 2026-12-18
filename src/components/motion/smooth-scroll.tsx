"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "./gsap";

/**
 * Rolagem suave (Lenis) no documento inteiro, no mesmo relógio do GSAP,
 * para as cenas do ScrollTrigger andarem junto com a rolagem.
 * Com prefers-reduced-motion o Lenis nem monta: fica a rolagem nativa do navegador
 * (as âncoras param abaixo do cabeçalho pelo scroll-padding-top do CSS).
 */
const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
};

export function SmoothScroll() {
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(REDUCED).matches, () => true);
  return reduced ? null : <Smooth />;
}

function Smooth() {
  const ref = useRef<LenisRef>(null);
  const pathname = usePathname();

  useEffect(() => {
    const tick = (time: number) => ref.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(tick);
  }, []);

  // página nova: recalcula alturas e posições das cenas
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      ref.current?.lenis?.resize();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(id);
  }, [pathname]);

  return (
    <ReactLenis
      root
      ref={ref}
      options={{
        autoRaf: false,
        lerp: 0.11,
        anchors: { offset: -72 },
        allowNestedScroll: true,
        stopInertiaOnNavigate: true,
      }}
    >
      <Sync />
    </ReactLenis>
  );
}

function Sync() {
  useLenis(() => ScrollTrigger.update());
  return null;
}
