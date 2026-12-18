"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFieldFocus } from "@/components/field/focus";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Guard, hasWebGL, useMedia } from "./support";
import type { FieldCluster } from "./field";

const JourneyScene = dynamic(() => import("./journey-scene"), { ssr: false });

type Props = {
  clusters: FieldCluster[];
  colors: string[];
};

/**
 * Palco da travessia "do vetor ao produto", preso na tela (sticky) atrás da seção de trabalho.
 * Só monta depois que a pessoa rola a página (o primeiro carregamento não paga nada por ele) e nunca
 * com movimento reduzido, com a animação pausada ou sem WebGL: nesses casos os prints ficam como estão.
 */
export function Journey({ clusters, colors }: Props) {
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { paused } = useFieldFocus();
  const small = useMedia("(max-width: 45rem)");
  const coarse = useMedia("(pointer: coarse)");
  const [armed, setArmed] = useState(false);
  const [running, setRunning] = useState(false);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // arma na primeira rolagem com a seção a menos de duas telas
  useEffect(() => {
    const scope = stage.current?.parentElement;
    if (!scope) return;
    const check = () => {
      if (window.scrollY <= 0) return false;
      if (scope.getBoundingClientRect().top > window.innerHeight * 2) return false;
      setArmed(true);
      return true;
    };
    if (check()) return;
    const onScroll = () => {
      if (check()) window.removeEventListener("scroll", onScroll);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // só anima sem parar com a seção ocupando o meio da tela; encostando na borda, só redesenha ao rolar
  useEffect(() => {
    const scope = stage.current?.parentElement;
    if (!scope) return;
    const near = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { threshold: 0 });
    const mid = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { rootMargin: "-20% 0px -20% 0px", threshold: 0 });
    near.observe(scope);
    mid.observe(scope);
    return () => {
      near.disconnect();
      mid.disconnect();
    };
  }, []);

  const sceneClusters = useMemo(
    () =>
      clusters.map((c, i) => ({
        id: c.id,
        center: c.center,
        spread: c.spread,
        count: small ? Math.round(c.count * 0.45) : c.count,
        color: colors[i],
      })),
    [clusters, colors, small],
  );
  const onReady = useCallback(() => setReady(true), []);
  const on = armed && !failed && !reduced && !paused && hasWebGL();

  return (
    <div ref={stage} className="journey-stage" data-ready={on && ready ? "true" : undefined} aria-hidden="true">
      {on ? (
        <Guard onError={() => setFailed(true)}>
          <JourneyScene clusters={sceneClusters} stage={stage} lite={coarse || small} running={running} near={near} onReady={onReady} />
        </Guard>
      ) : null}
    </div>
  );
}
