"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

/** Motion (ex-Framer Motion) respeita prefers-reduced-motion em todo o site. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 36 }}>
      {children}
    </MotionConfig>
  );
}
