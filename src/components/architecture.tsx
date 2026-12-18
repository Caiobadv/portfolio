"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import type { Architecture, ArchitectureNode } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { gsap, ScrollTrigger, useGSAP } from "@/components/motion/gsap";
import { flowOrder } from "@/components/arch-flow";

/** Tela larga e alta o bastante para fixar o diagrama enquanto a rolagem conta a história. */
const SCROLLY = "(min-width: 64rem) and (min-height: 700px) and (prefers-reduced-motion: no-preference)";

const CELL_W = 228;
const CELL_H = 124;
const NODE_W = 190;
const NODE_H = 66;

type Labels = { step: string; prev: string; next: string; play: string; pause: string; overview: string; text: string };

type Props = {
  data: Architecture;
  locale: Locale;
  tint: string;
  /** "static": só desenha, com pacotes circulando (prévia na home). "interactive": passo a passo. */
  mode?: "static" | "interactive";
  labels?: Labels;
};

type Box = { x: number; y: number; cx: number; cy: number };

function box(n: ArchitectureNode): Box {
  const x = n.col * CELL_W + (CELL_W - NODE_W) / 2;
  const y = n.row * CELL_H + (CELL_H - NODE_H) / 2;
  return { x, y, cx: x + NODE_W / 2, cy: y + NODE_H / 2 };
}

/** Caminho entre dois nós: lateral quando muda de coluna, vertical quando é a mesma coluna. */
function edgePath(a: ArchitectureNode, b: ArchitectureNode) {
  const A = box(a);
  const B = box(b);
  if (a.col === b.col) {
    const down = b.row > a.row;
    const y1 = down ? A.y + NODE_H : A.y;
    const y2 = down ? B.y : B.y + NODE_H;
    return `M ${A.cx} ${y1} L ${B.cx} ${y2}`;
  }
  const right = b.col > a.col;
  const x1 = right ? A.x + NODE_W : A.x;
  const x2 = right ? B.x : B.x + NODE_W;
  if (a.row === b.row) return `M ${x1} ${A.cy} L ${x2} ${B.cy}`;
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${A.cy} C ${mx} ${A.cy}, ${mx} ${B.cy}, ${x2} ${B.cy}`;
}

function MobileNode({ n, locale }: { n: ArchitectureNode; locale: Locale }) {
  return (
    <span className="arch-m-node" data-kind={n.kind}>
      <span className="arch-m-label">{n.label[locale]}</span>
      {/* o "·" não fica pendurado no fim da linha */}
      {n.sub ? <span className="arch-m-sub">{n.sub[locale].replace(/ · /g, "\u00a0· ")}</span> : null}
    </span>
  );
}

export function ArchitectureDiagram({ data, locale, tint, mode = "interactive", labels }: Props) {
  const uid = useId().replace(/:/g, "");
  const nodes = useMemo(() => new Map(data.nodes.map((n) => [n.id, n])), [data.nodes]);
  const cols = Math.max(...data.nodes.map((n) => n.col)) + 1;
  const rows = Math.max(...data.nodes.map((n) => n.row)) + 1;
  const W = cols * CELL_W;
  const H = rows * CELL_H;
  const total = data.steps.length;

  // 0 = visão geral (tudo aceso); 1..total = passo
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const reduced = useReducedMotion();
  const root = useRef<HTMLDivElement>(null);
  const touched = useRef(false);
  // no desktop o diagrama fica fixo e cada trecho de rolagem acende um passo (scroll storytelling)
  const [scrolly, setScrolly] = useState(false);
  const scrollyRef = useRef(false);

  useGSAP(
    () => {
      const el = root.current;
      if (mode !== "interactive" || !el) return;
      const mm = gsap.matchMedia();
      mm.add(SCROLLY, () => {
        scrollyRef.current = true;
        setScrolly(true);
        setPlaying(false);
        const st = ScrollTrigger.create({
          trigger: el,
          start: "top top+=88",
          end: `+=${total * 38}%`,
          pin: true,
          anticipatePin: 1,
          onUpdate: (self) => setStep(Math.min(total, 1 + Math.floor(self.progress * total * 0.999))),
          onLeaveBack: () => setStep(0),
        });
        return () => {
          st.kill();
          scrollyRef.current = false;
          setScrolly(false);
        };
      });
      return () => mm.revert();
    },
    { dependencies: [mode, total] },
  );

  // começa a tocar sozinho quando aparece na tela (uma vez), se o usuário não mexeu
  useEffect(() => {
    if (mode !== "interactive" || reduced) return;
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (scrollyRef.current) return;
        if (e.isIntersecting && !touched.current) {
          setStep((s) => (s === 0 ? 1 : s));
          setPlaying(true);
        }
        if (!e.isIntersecting) setPlaying(false);
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [mode, reduced]);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => {
      setStep((s) => (s >= total ? 1 : s + 1));
    }, 2800);
    return () => window.clearTimeout(t);
  }, [playing, step, total]);

  const go = (s: number) => {
    touched.current = true;
    setPlaying(false);
    setStep(Math.max(0, Math.min(total, s)));
  };

  const activeEdges = new Set(
    data.edges.map((e, i) => (step === 0 || e.step === step ? i : -1)).filter((i) => i >= 0),
  );
  const activeNodes = new Set<string>();
  data.edges.forEach((e, i) => {
    if (activeEdges.has(i)) {
      activeNodes.add(e.from);
      activeNodes.add(e.to);
    }
  });

  const showPackets = !reduced;
  const maxPairs = Math.max(1, ...data.steps.map((_, i) => data.edges.filter((e) => e.step === i + 1).length));
  const flow = useMemo(() => flowOrder(data), [data]);

  // tablet: o diagrama rola de lado (no celular viram cartões). Segue o passo ativo e mostra que há mais para os lados.
  const scroller = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ left: false, right: false });
  useEffect(() => {
    const el = scroller.current;
    if (!el || mode !== "interactive") return;
    const measure = () => {
      const max = el.scrollWidth - el.clientWidth;
      setEdges({ left: el.scrollLeft > 4, right: el.scrollLeft < max - 4 });
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [mode]);
  useEffect(() => {
    const el = scroller.current;
    if (!el || mode !== "interactive" || step === 0 || el.scrollWidth <= el.clientWidth + 4) return;
    const ids = new Set<string>();
    data.edges.forEach((e) => {
      if (e.step === step) {
        ids.add(e.from);
        ids.add(e.to);
      }
    });
    const xs = [...ids].map((id) => nodes.get(id)?.col ?? 0);
    if (!xs.length) return;
    const scale = el.scrollWidth / W;
    const from = Math.min(...xs) * CELL_W * scale;
    const to = (Math.max(...xs) + 1) * CELL_W * scale;
    // cabe: centraliza o passo; não cabe: começa pelo nó de origem inteiro (o fluxo lê da esquerda)
    const left = to - from <= el.clientWidth ? (from + to) / 2 - el.clientWidth / 2 : from - 8;
    el.scrollTo({ left, behavior: reduced ? "auto" : "smooth" });
  }, [step, mode, data.edges, nodes, W, reduced]);

  return (
    <div
      ref={root}
      className={clsx("arch", mode === "static" && "arch-static")}
      data-scrolly={scrolly || undefined}
      style={{ ["--tint" as string]: tint }}
    >
      {/* no tablet o diagrama rola de lado: a área precisa de foco para quem usa teclado */}
      <div
        ref={scroller}
        className="arch-scroll"
        tabIndex={0}
        role="region"
        aria-label={data.caption[locale]}
        data-more-left={edges.left || undefined}
        data-more-right={edges.right || undefined}
      >
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="arch-svg"
          role="img"
          aria-label={data.caption[locale]}
          style={{ minWidth: mode === "static" ? undefined : `${Math.round(W * 0.88)}px` }}
        >
          <defs>
            <marker
              id={`${uid}-arrow`}
              viewBox="0 0 8 8"
              refX="7"
              refY="4"
              markerWidth="7"
              markerHeight="7"
              orient="auto-start-reverse"
            >
              <path d="M0 0 L8 4 L0 8 z" fill="currentColor" />
            </marker>
          </defs>

          {data.edges.map((e, i) => {
            const a = nodes.get(e.from);
            const b = nodes.get(e.to);
            if (!a || !b) return null;
            const d = edgePath(a, b);
            const on = activeEdges.has(i);
            const done = step > 0 && (e.step ?? 0) < step;
            const pid = `${uid}-e${i}`;
            return (
              <g key={i} className={clsx("arch-edge", on && "is-on", done && "is-done")}>
                <path id={pid} d={d} className="arch-edge-line" markerEnd={`url(#${uid}-arrow)`} />
                {on && showPackets ? (
                  <circle r="4" className="arch-packet">
                    <animateMotion
                      dur={mode === "static" ? "2.4s" : "1.4s"}
                      repeatCount="indefinite"
                      begin={mode === "static" ? `${((e.step ?? 1) - 1) * 0.35}s` : "0s"}
                      keyPoints="0;1"
                      keyTimes="0;1"
                      calcMode="spline"
                      keySplines="0.4 0 0.2 1"
                    >
                      <mpath href={`#${pid}`} />
                    </animateMotion>
                  </circle>
                ) : null}
              </g>
            );
          })}

          {data.nodes.map((n) => {
            const b = box(n);
            const on = activeNodes.has(n.id);
            return (
              <g
                key={n.id}
                className={clsx("arch-node", `kind-${n.kind ?? "service"}`, on && "is-on")}
                transform={`translate(${b.x} ${b.y})`}
              >
                <rect width={NODE_W} height={NODE_H} rx="10" className="arch-node-box" />
                <text x="14" y={n.sub ? 28 : 38} className="arch-node-label">
                  {n.label[locale]}
                </text>
                {n.sub ? (
                  <text x="14" y="48" className="arch-node-sub">
                    {n.sub[locale]}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
      </div>

      {mode === "interactive" ? (
        // celular: o passo vira pares "de → para" em letra de leitura (o SVG ficaria pequeno ou cortado)
        <ol
          className="arch-mobile"
          aria-label={data.caption[locale]}
          data-overview={step === 0 || undefined}
          style={{ ["--pairs" as string]: maxPairs }}
        >
          {step === 0
            ? flow.map((n) => (
                <li key={n.id} className="arch-m-pill">
                  {n.label[locale]}
                </li>
              ))
            : data.edges
                .filter((e) => e.step === step)
                .map((e) => {
                  const a = nodes.get(e.from);
                  const b = nodes.get(e.to);
                  if (!a || !b) return null;
                  return (
                    <li key={`${e.from}-${e.to}`} className="arch-m-pair">
                      <MobileNode n={a} locale={locale} />
                      <span className="arch-m-arrow" aria-hidden="true">
                        →
                      </span>
                      <MobileNode n={b} locale={locale} />
                    </li>
                  );
                })}
        </ol>
      ) : null}

      {mode === "interactive" && labels ? (
        <div className="arch-controls">
          <div className="arch-steps" role="group" aria-label={labels.step}>
            <button
              type="button"
              className={clsx("arch-dot arch-dot-all", step === 0 && "is-on")}
              onClick={() => go(0)}
              aria-pressed={step === 0}
            >
              <span>{labels.overview}</span>
            </button>
            {data.steps.map((_, i) => (
              <button
                key={i}
                type="button"
                className={clsx("arch-dot", step === i + 1 && "is-on")}
                onClick={() => go(i + 1)}
                aria-label={`${labels.step} ${i + 1}`}
                aria-pressed={step === i + 1}
              >
                <span>{i + 1}</span>
              </button>
            ))}
          </div>
          <p className="arch-narration" aria-live="polite">
            {step === 0 ? data.caption[locale] : data.steps[step - 1][locale]}
          </p>
          <div className="arch-buttons">
            <button type="button" className="arch-btn" onClick={() => go(step - 1)} disabled={step === 0}>
              {labels.prev}
            </button>
            <button
              type="button"
              className="arch-btn"
              hidden={scrolly}
              onClick={() => {
                touched.current = true;
                if (playing) setPlaying(false);
                else {
                  setStep((s) => (s === 0 || s >= total ? 1 : s));
                  setPlaying(true);
                }
              }}
              disabled={reduced}
            >
              {playing ? labels.pause : labels.play}
            </button>
            <button type="button" className="arch-btn" onClick={() => go(step + 1)} disabled={step === total}>
              {labels.next}
            </button>
          </div>
          <details className="arch-text">
            <summary>{labels.text}</summary>
            <ol>
              {data.steps.map((st, i) => (
                <li key={i}>{st[locale]}</li>
              ))}
            </ol>
          </details>
        </div>
      ) : null}
    </div>
  );
}
