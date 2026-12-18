"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "./gsap";

type Props = { as?: ElementType; id?: string; className?: string; children: ReactNode };

/** Frase que acende palavra por palavra enquanto rola (scrub): a leitura acompanha o scroll. */
export function ScrubWords({ as: Tag = "p", id, className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(el, {
          type: "words",
          autoSplit: true,
          onSplit: (self) =>
            gsap.fromTo(
              self.words,
              // 0,45: mesmo apagada a palavra passa no contraste de texto grande (3:1)
              { opacity: 0.45 },
              {
                opacity: 1,
                ease: "none",
                stagger: 0.1,
                scrollTrigger: { trigger: el, start: "top 82%", end: "bottom 42%", scrub: 0.6 },
              },
            ),
        });
        return () => split.revert();
      });
      return () => mm.revert();
    },
    { scope: ref },
  );
  return (
    <Tag ref={ref} id={id} className={className}>
      {children}
    </Tag>
  );
}
