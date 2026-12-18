"use client";

import { useEffect, useRef } from "react";
import { motion, useMotionTemplate, useMotionValue, useSpring } from "motion/react";

/**
 * Luz suave que segue o cursor dentro do cartão pai, na cor do projeto (--tint).
 * Só em mouse; o pai precisa de `isolation: isolate` (a luz fica atrás do conteúdo).
 */
export function Spotlight({ size = 560 }: { size?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(-1000);
  const y = useMotionValue(-1000);
  const opacity = useSpring(0, { stiffness: 160, damping: 28 });

  useEffect(() => {
    const parent = ref.current?.parentElement;
    if (!parent || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const move = (e: PointerEvent) => {
      const r = parent.getBoundingClientRect();
      x.set(e.clientX - r.left);
      y.set(e.clientY - r.top);
    };
    const enter = () => opacity.set(1);
    const leave = () => opacity.set(0);
    parent.addEventListener("pointermove", move);
    parent.addEventListener("pointerenter", enter);
    parent.addEventListener("pointerleave", leave);
    return () => {
      parent.removeEventListener("pointermove", move);
      parent.removeEventListener("pointerenter", enter);
      parent.removeEventListener("pointerleave", leave);
    };
  }, [x, y, opacity]);

  const background = useMotionTemplate`radial-gradient(${size}px circle at ${x}px ${y}px, color-mix(in oklch, var(--tint, var(--color-signal)) 13%, transparent), transparent 62%)`;
  return <motion.div ref={ref} aria-hidden="true" className="spotlight" style={{ background, opacity }} />;
}
