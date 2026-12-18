"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { FieldRenderer, type FieldCluster, type FieldFrame } from "./renderer";
import { useFieldFocus } from "./focus";

export type VectorFieldCluster = FieldCluster & { href: string };

type Props = {
  clusters: VectorFieldCluster[];
  /** cores em hex, na ordem dos clusters */
  colors: string[];
  accent: string;
  /** rótulo do HUD (ex.: "consulta") */
  queryLabel: string;
  scopeLabel: string;
};

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const n = parseInt(h.length === 3 ? h.replace(/./g, "$&$&") : h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

export function VectorField({ clusters, colors, accent, queryLabel, scopeLabel }: Props) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<(HTMLSpanElement | null)[]>([]);
  const hud = useRef<HTMLDivElement>(null);
  const hudText = useRef<HTMLSpanElement>(null);
  const renderer = useRef<FieldRenderer | null>(null);
  const activeRef = useRef(-1);
  const router = useRouter();
  const focus = useFieldFocus();

  useEffect(() => {
    const el = canvas.current;
    const host = wrap.current;
    if (!el || !host) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const small = window.innerWidth < 720;

    let r: FieldRenderer;
    try {
      r = new FieldRenderer(el, {
        clusters: clusters.map((c) => ({ ...c, count: small ? Math.round(c.count * 0.45) : c.count })),
        colors: colors.map(hexToRgb),
        accent: hexToRgb(accent),
        k: small ? 6 : 8,
        reducedMotion: reduced,
        autopilot: coarse,
      });
    } catch (err) {
      if (process.env.NODE_ENV !== "production") console.error("[field]", err);
      // sem WebGL2: esconde o campo pelo CSS (o hero continua de pé sem ele)
      host.dataset.failed = "true";
      return;
    }
    renderer.current = r;

    r.onFrame = (f: FieldFrame) => {
      activeRef.current = f.active;
      f.centers.forEach((c, i) => {
        const l = labels.current[i];
        if (!l) return;
        l.style.transform = `translate3d(${c.x}px, ${c.y}px, 0)`;
        l.dataset.active = String(f.active === i);
        l.dataset.dim = String(f.active >= 0 && f.active !== i);
      });
      const h = hud.current;
      if (h) {
        if (f.query && f.active >= 0) {
          h.style.opacity = "1";
          h.style.transform = `translate3d(${f.query.x}px, ${f.query.y}px, 0)`;
          if (hudText.current) {
            hudText.current.textContent = `${scopeLabel}=${clusters[f.active].id} · k=${f.k} · d̄=${f.meanDistance.toFixed(3)}`;
          }
        } else {
          h.style.opacity = "0";
        }
      }
    };

    const ro = new ResizeObserver(() => r.resize());
    ro.observe(host);

    // só anima quando visível
    const io = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? r.start() : r.stop()),
      { threshold: 0 },
    );
    io.observe(host);

    const onVis = () => (document.hidden ? r.stop() : r.start());
    document.addEventListener("visibilitychange", onVis);

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = host.getBoundingClientRect();
      const inside =
        e.clientX >= rect.left && e.clientX <= rect.right && e.clientY >= rect.top && e.clientY <= rect.bottom;
      r.setPointer(inside ? { x: e.clientX - rect.left, y: e.clientY - rect.top } : null);
    };
    const onLeave = () => r.setPointer(null);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    host.dataset.ready = "true";
    return () => {
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      r.destroy();
      renderer.current = null;
    };
    // o campo é montado uma vez; props são estáticas por página
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // pausa pedida pelo botão do hero
  useEffect(() => {
    renderer.current?.setPaused(focus.paused);
  }, [focus.paused]);

  // foco vindo de fora (hover na lista de projetos)
  useEffect(() => {
    const idx = focus.slug ? clusters.findIndex((c) => c.id === focus.slug) : -1;
    renderer.current?.focusCluster(idx);
  }, [focus.slug, clusters]);


  return (
    <div
      ref={wrap}
      className="field"
      onClick={() => {
        const i = activeRef.current;
        if (i >= 0) router.push(clusters[i].href);
      }}
      aria-hidden="true"
    >
      <canvas ref={canvas} className="field-canvas" />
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
