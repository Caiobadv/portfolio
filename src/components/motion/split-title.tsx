"use client";

import { useRef, type ElementType, type ReactNode } from "react";
import { gsap, MOTION_OK, SplitText, useGSAP } from "./gsap";

type Props = { as?: ElementType; id?: string; className?: string; children: ReactNode };

/**
 * Título que entra linha a linha, de baixo para cima, quando chega na tela (GSAP SplitText com máscara).
 * O SplitText põe aria-label no título e esconde as linhas do leitor de tela, então o nome acessível não muda.
 * Sem JS ou com movimento reduzido, é só o título.
 */
export function SplitTitle({ as: Tag = "h2", id, className, children }: Props) {
  const ref = useRef<HTMLElement>(null);
  useGSAP(
    () => {
      const el = ref.current;
      if (!el) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const split = SplitText.create(el, {
          type: "lines",
          mask: "lines",
          autoSplit: true,
          // mantém o espaço que não quebra do texto ("O\u00a0primeiro"): o padrão troca por espaço comum
          reduceWhiteSpace: false,
          onSplit: (self) => {
            // a máscara corta no limite da linha: folga em cima (acentos) e embaixo (ç, p, g, j)
            for (const m of self.masks as HTMLElement[]) {
              m.style.paddingBlock = "0.1em 0.16em";
              m.style.marginBlock = "-0.1em -0.16em";
            }
            return gsap.from(self.lines, {
              yPercent: 130,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.08,
              scrollTrigger: { trigger: el, start: "top 88%", once: true },
            });
          },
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
