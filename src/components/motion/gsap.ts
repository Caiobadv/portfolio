"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

// registro único dos plugins (GSAP 3.13+: todos gratuitos, inclusive SplitText)
gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export { gsap, ScrollTrigger, SplitText, useGSAP };

/** Movimento ligado só para quem não pediu menos movimento. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Cenas mais pesadas (pin, parallax) só em tela larga com mouse. */
export const DESKTOP = "(min-width: 64rem) and (prefers-reduced-motion: no-preference)";
