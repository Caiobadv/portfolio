"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import "lenis/dist/lenis.css";
import { gsap, ScrollTrigger } from "./gsap";

/**
 * Rolagem suave (Lenis) no documento inteiro, no mesmo relógio do GSAP,
 * para as cenas do ScrollTrigger andarem junto com a rolagem.
 * O Lenis desliga sozinho com prefers-reduced-motion; âncoras param abaixo do cabeçalho.
 */
export function SmoothScroll() {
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
