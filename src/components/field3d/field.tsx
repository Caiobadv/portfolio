"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useFieldFocus } from "@/components/field/focus";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import type { SceneFrame } from "./scene";

// Three.js só carrega no navegador e depois do resto da página (não atrasa o nome nem o texto)
const Scene = dynamic(() => import("./scene"), { ssr: false });

export type FieldCluster = {
  id: string;
  label: string;
  href: string;
  center: [number, number, number];
  spread: number;
  count: number;
};

type Props = {
  clusters: FieldCluster[];
  /** cores em hex, na ordem dos clusters */
  colors: string[];
  accent: string;
  /** rótulo do HUD (ex.: "consulta") */
  queryLabel: string;
  scopeLabel: string;
};

const noop = () => () => {};
function useMedia(query: string) {
  return useSyncExternalStore(
    noop,
    () => window.matchMedia(query).matches,
    () => false,
  );
}
const useMounted = () => useSyncExternalStore(noop, () => true, () => false);

/** Sem WebGL o hero continua de pé: o campo some e o resto não quebra. */
class Guard extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Field3D({ clusters, colors, accent, queryLabel, scopeLabel }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const hud = useRef<HTMLDivElement>(null);
  const hudText = useRef<HTMLSpanElement>(null);
  const pointer = useRef<{ x: number; y: number } | null>(null);
  const activeRef = useRef(-1);
  const router = useRouter();
  const focus = useFieldFocus();
  const reduced = useReducedMotion();
  const mounted = useMounted();
  const coarse = useMedia("(pointer: coarse)");
  const small = useMedia("(max-width: 45rem)");
  const [running, setRunning] = useState(true);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // só anima com o hero na tela
  useEffect(() => {
    const host = wrap.current;
    if (!host) return;
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { threshold: 0 });
    io.observe(host);
    return () => io.disconnect();
  }, []);

  // cursor (só mouse; no toque a consulta anda sozinha)
  useEffect(() => {
    const host = wrap.current;
    if (!host) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = host.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      pointer.current = inside ? { x: e.clientX - r.left, y: e.clientY - r.top } : null;
    };
    const onLeave = () => {
      pointer.current = null;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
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
  const forced = focus.slug ? clusters.findIndex((c) => c.id === focus.slug) : -1;

  const onFrame = useCallback(
    (f: SceneFrame) => {
      activeRef.current = f.active;
      f.centers.forEach((c, i) => {
        const l = labels.current[i];
        if (!l) return;
        l.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
        l.style.visibility = c.hidden ? "hidden" : "";
        l.dataset.active = String(f.active === i);
        l.dataset.dim = String(f.active >= 0 && f.active !== i);
      });
      const h = hud.current;
      if (!h) return;
      if (f.query && f.active >= 0) {
        h.style.opacity = "1";
        h.style.transform = `translate3d(${f.query.x}px, ${f.query.y}px, 0)`;
        if (hudText.current) {
          hudText.current.textContent = `${scopeLabel}=${clusters[f.active].id} · k=${f.k} · d̄=${f.meanDistance.toFixed(3)}`;
        }
      } else {
        h.style.opacity = "0";
      }
    },
    [clusters, scopeLabel],
  );
  const onReady = useCallback(() => setReady(true), []);

  return (
    <div
      ref={wrap}
      className="field"
      data-ready={ready ? "true" : undefined}
      data-failed={failed ? "true" : undefined}
      onClick={() => {
        // no toque, um toque no vazio não deve abrir um projeto qualquer
        if (coarse) return;
        const i = activeRef.current;
        if (i >= 0) router.push(clusters[i].href);
      }}
      aria-hidden="true"
    >
      {mounted && !failed ? (
        <Guard onError={() => setFailed(true)}>
          <Scene
            clusters={sceneClusters}
            accent={accent}
            k={small ? 6 : 8}
            reduced={reduced}
            paused={focus.paused}
            autopilot={coarse}
            running={running}
            forced={forced}
            pointer={pointer}
            onFrame={onFrame}
            onReady={onReady}
          />
        </Guard>
      ) : null}
      {clusters.map((c, i) => (
        <span
          key={c.id}
          ref={(n) => {
            labels.current[i] = n;
          }}
          className="field-label"
          style={{ ["--c" as string]: colors[i] }}
        >
          <span className="field-label-dot" />
          {c.label}
        </span>
      ))}
      <div ref={hud} className="field-hud">
        <span className="field-hud-ring" />
        <span className="field-hud-text">
          <span className="field-hud-k">{queryLabel}</span>
          <span ref={hudText} />
        </span>
      </div>
    </div>
  );
}
