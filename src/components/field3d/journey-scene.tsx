"use client";
/* eslint-disable react-hooks/immutability -- padrão do R3F: buffers, uniforms e a câmera são mutados a cada quadro dentro do useFrame */

/**
 * Travessia da seção de trabalho: "do vetor ao produto".
 *
 * O mesmo espaço do hero continua atrás dos cases. A câmera voa até a nuvem do projeto que está
 * chegando na tela, e os pontos dessa nuvem saem voando e se condensam no print real do produto
 * (amostrado da própria página, célula por célula). Quando o case chega no meio da tela, o print
 * de verdade aparece por cima, nítido; ao seguir rolando, ele se desfaz de novo em pontos.
 *
 * Os pontos voam em coordenadas de tela: a origem é a nuvem projetada pela câmera, o destino é o
 * retângulo do print no DOM (lido a cada quadro). Assim o mosaico pousa exatamente onde a imagem está.
 */

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { buildClusters, buildDust, DRIFT, gaussian, mulberry32, pointsMaterial } from "./points";
import { gridFor, sampleImage, sampleSvg, type Grid } from "./sample";
import { CANVAS_RESIZE, precompile } from "./support";
import type { SceneCluster } from "./scene";

export type JourneyProps = {
  clusters: SceneCluster[];
  /** palco fixo (sticky) que contém o canvas; recebe as máscaras de entrada e saída */
  stage: RefObject<HTMLDivElement | null>;
  /** celular: densidade de pixel menor e 30 quadros por segundo */
  lite: boolean;
  /** a seção de trabalho ocupa o meio da tela: anima sem parar */
  running: boolean;
  /** a seção encosta na tela (borda de cima ou de baixo): só redesenha quando a página rola */
  near: boolean;
  onReady: () => void;
};

const FORM_VERT = /* glsl */ `
attribute vec2 aUv;
attribute vec3 aColor;
attribute vec3 aTint;
attribute float aDelay;
attribute float aPhase;
attribute float aSize;
attribute float aRect;
uniform float uMorph;
/* 1: chegando (o print se forma), 0: saindo (o print se desfaz e some) */
uniform float uArrive;
uniform float uTime;
uniform float uDrift;
uniform float uPixelRatio;
uniform vec4 uRect0;
uniform vec4 uRect1;
uniform vec2 uCell0;
uniform vec2 uCell1;
varying vec4 vColor;
varying float vSquare;

void main() {
  // cada ponto sai num instante: as bordas do print pousam primeiro, o miolo por último. O último
  // pousa em uMorph 0,86 (0,36 + 0,5), antes do fechamento e de o print de verdade aparecer
  // (settleAt): se ainda houvesse ponto voando, ele vazaria como um fantasma deslocado na troca.
  float k = clamp((uMorph - aDelay * 0.36) / 0.5, 0.0, 1.0);
  float e = k * k * (3.0 - 2.0 * k);
  vec3 p = position + uDrift * (1.0 - e) * vec3(
    sin(uTime * 0.61 + aPhase),
    cos(uTime * 0.53 + aPhase * 1.31),
    sin(uTime * 0.47 + aPhase * 0.73)
  );
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vec4 clip = projectionMatrix * mv;

  bool second = aRect > 0.5;
  vec4 r = second ? uRect1 : uRect0;
  vec2 target = vec2(mix(r.x, r.z, aUv.x), mix(r.y, r.w, aUv.y));
  // ponto atrás da câmera inverteria na projeção: ele já nasce no destino
  vec2 from = clip.w > 0.01 ? clip.xy / clip.w : target;
  vec2 dir = target - from;
  // um leve redemoinho perpendicular ao voo: os pontos entram girando, não deslizando em linha reta
  vec2 curl = vec2(-dir.y, dir.x) * 0.5 * sin(e * 3.14159) * (1.0 - e) * (aDelay - 0.5);
  gl_Position = vec4(from + dir * e + curl, 0.0, 1.0);

  float d = max(0.05, -mv.z);
  float cloud = min(22.0, aSize * 0.55 * uPixelRatio * (5.4 / d));
  vec2 cell = second ? uCell1 : uCell0;
  // o tamanho de pixel só no fim: no voo o ponto é pequeno, não um bloco
  // meio-tom: até a formação quase terminar, o ponto que pousou é redondo e com a metade do tamanho
  // (chegando e saindo). Só no fim ele cresce até fechar a imagem, logo antes do print real aparecer.
  float closing = smoothstep(0.86, 0.99, uMorph);
  gl_PointSize = mix(cloud, max(cell.x, cell.y) + 0.75, e * e * e) * mix(0.5, 1.0, closing);

  float appear = smoothstep(0.0, 0.08, uMorph);
  // saindo, o mosaico se apaga enquanto se desfaz: não vira uma segunda nuvem brigando com a que chega
  float leave = mix(smoothstep(0.35, 0.9, uMorph), 1.0, uArrive);
  // o ponto do print principal que pousa debaixo do celular some: as duas grades juntas fazem moiré,
  // e no fim o celular cobre essa parte (sem celular, uRect1 tem área zero e nada some)
  float under = !second && target.x > uRect1.x && target.x < uRect1.z && target.y < uRect1.y && target.y > uRect1.w ? 1.0 : 0.0;
  float shown = 1.0 - under * smoothstep(0.7, 1.0, e);
  vColor = vec4(mix(aTint, aColor, smoothstep(0.45, 0.95, e)), appear * leave * shown * mix(0.5, 1.0, smoothstep(0.0, 0.6, e)));
  vSquare = smoothstep(0.9, 1.0, e) * closing;
}
`;

const FORM_FRAG = /* glsl */ `
varying vec4 vColor;
varying float vSquare;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float rd = length(c);
  float sd = max(abs(c.x), abs(c.y));
  // no voo é um ponto redondo e macio; pousado vira um pixel quadrado do mosaico
  if (mix(rd, sd, vSquare) > 0.5) discard;
  float soft = mix(smoothstep(0.5, 0.0, rd) * 0.85 + 0.15, 1.0, vSquare);
  float a = vColor.a * soft;
  gl_FragColor = vec4(vColor.rgb * a, a);
}
`;

function formationMaterial() {
  return new THREE.ShaderMaterial({
    vertexShader: FORM_VERT,
    fragmentShader: FORM_FRAG,
    uniforms: {
      uMorph: { value: 0 },
      uArrive: { value: 1 },
      uTime: { value: 0 },
      uDrift: { value: DRIFT },
      uPixelRatio: { value: 1 },
      uRect0: { value: new THREE.Vector4(-1, 1, 1, -1) },
      uRect1: { value: new THREE.Vector4(0, 0, 0, 0) },
      uCell0: { value: new THREE.Vector2(8, 8) },
      uCell1: { value: new THREE.Vector2(8, 8) },
    },
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
}

/** Um ponto por célula do print, nascendo na nuvem do projeto. */
function buildFormation(cluster: SceneCluster, grids: { grid: Grid; slot: number; glow: boolean }[], seed: number) {
  const rand = mulberry32(seed);
  let total = 0;
  for (const { grid } of grids) for (let i = 3; i < grid.rgba.length; i += 4) if (grid.rgba[i] > 24) total++;
  const position = new Float32Array(total * 3);
  const uv = new Float32Array(total * 2);
  const color = new Float32Array(total * 3);
  const tint = new Float32Array(total * 3);
  const delay = new Float32Array(total);
  const phase = new Float32Array(total);
  const size = new Float32Array(total);
  const rect = new Float32Array(total);
  const t3 = new THREE.Color(cluster.color);
  // a mesma cor em sRGB, para clarear o mosaico de um diagrama escuro
  const glowC = new THREE.Color(cluster.color).convertLinearToSRGB();
  const [cx, cy, cz] = cluster.center;
  let n = 0;
  for (const { grid, slot, glow } of grids) {
    const { cols, rows, rgba } = grid;
    // diagrama (fundo escuro, caixas quase pretas): o mosaico ganha a cor da nuvem para aparecer no voo
    const lift = glow ? 0.45 : 0;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = (r * cols + c) * 4;
        const alpha = rgba[i + 3];
        if (alpha <= 24) continue;
        const u = (c + 0.5) / cols;
        const v = (r + 0.5) / rows;
        const halo = rand() < 0.22;
        const s = cluster.spread * (halo ? 1.9 : 1) * 1.1;
        position[n * 3] = cx + gaussian(rand) * s;
        position[n * 3 + 1] = cy + gaussian(rand) * s * 0.8;
        position[n * 3 + 2] = cz + gaussian(rand) * s;
        uv[n * 2] = u;
        uv[n * 2 + 1] = v;
        const a = alpha / 255;
        // cor do print em sRGB, direto para a tela: o mosaico bate com a imagem quando ela aparece
        color[n * 3] = ((rgba[i] / 255) * (1 - lift) + glowC.r * lift) * a;
        color[n * 3 + 1] = ((rgba[i + 1] / 255) * (1 - lift) + glowC.g * lift) * a;
        color[n * 3 + 2] = ((rgba[i + 2] / 255) * (1 - lift) + glowC.b * lift) * a;
        tint[n * 3] = t3.r;
        tint[n * 3 + 1] = t3.g;
        tint[n * 3 + 2] = t3.b;
        // as bordas pousam primeiro: o contorno do print aparece cedo, depois ele se enche
        const inner = Math.min(u, 1 - u, v, 1 - v) * 2;
        delay[n] = Math.min(1, 0.75 * inner + 0.25 * rand());
        phase[n] = rand() * Math.PI * 2;
        size[n] = halo ? 1.4 + rand() * 1.2 : 2 + rand() * 2.6;
        rect[n] = slot;
        n++;
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(position, 3));
  g.setAttribute("aUv", new THREE.BufferAttribute(uv, 2));
  g.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
  g.setAttribute("aTint", new THREE.BufferAttribute(tint, 3));
  g.setAttribute("aDelay", new THREE.BufferAttribute(delay, 1));
  g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
  g.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  g.setAttribute("aRect", new THREE.BufferAttribute(rect, 1));
  return g;
}

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Formação pela posição do print na tela (c = 0: centro do print no meio da tela, c = 1: uma tela abaixo).
 * Chegando: os pontos voam e se condensam. Perto do meio: pousados, o print aparece. Saindo: se desfaz.
 */
export function morphAt(c: number) {
  return c >= 0 ? 1 - smooth(0.18, 0.7, c) : 1 - smooth(0.22, 0.7, -c);
}
/** Opacidade do print de verdade: só no fim da formação, quando o mosaico já está no lugar. */
export function settleAt(m: number) {
  return smooth(0.88, 0.99, m);
}

type Target = { host: HTMLElement; src: HTMLImageElement | SVGSVGElement; slot: number };
type Track = {
  el: HTMLElement;
  visual: HTMLElement | null;
  cluster: number;
  targets: Target[];
  grids: Map<number, Grid>;
  state: "idle" | "sampling" | "ready" | "failed";
  controlled: boolean;
  points: THREE.Points | null;
  mat: THREE.ShaderMaterial | null;
  /** o que esmaece na troca: os alvos, ou o bloco do visual quando há mais de um (ver "ready") */
  fade: HTMLElement[];
  lastOpacity: string;
  lastMorph: string;
};

function collect(scope: HTMLElement, clusters: SceneCluster[]): Track[] {
  return [...scope.querySelectorAll<HTMLElement>("[data-journey-case]")].map((el) => {
    const targets: Target[] = [];
    el.querySelectorAll<HTMLElement>("[data-form]").forEach((host) => {
      const src = host.querySelector<HTMLImageElement | SVGSVGElement>("img, svg");
      if (src) targets.push({ host, src, slot: host.dataset.form === "phone" ? 1 : 0 });
    });
    return {
      el,
      visual: el.querySelector<HTMLElement>(".cf-visual"),
      cluster: clusters.findIndex((c) => c.id === el.dataset.journeyCase),
      targets,
      grids: new Map(),
      state: targets.length ? "idle" : "failed",
      controlled: false,
      points: null,
      mat: null,
      fade: [],
      lastOpacity: "",
      lastMorph: "",
    };
  });
}

/** O retângulo que os pontos preenchem: a imagem em si (sem a barra da moldura). */
function rectOf(t: Target) {
  return t.src.getBoundingClientRect();
}

function Journey(props: JourneyProps) {
  const { clusters, stage, lite, running, near, onReady } = props;
  const group = useRef<THREE.Group>(null);
  const dustGroup = useRef<THREE.Group>(null);
  const { camera, size, invalidate, gl, scene } = useThree();
  const cam = camera as THREE.PerspectiveCamera;

  const built = useMemo(() => buildClusters(clusters), [clusters]);
  const dust = useMemo(() => buildDust(clusters.reduce((a, c) => a + c.count, 0) > 2000 ? 650 : 280), [clusters]);
  const mat = useMemo(() => pointsMaterial(), []);
  const dustMat = useMemo(() => pointsMaterial({ uDrift: 0.04 }), []);
  // programa do shader de formação compilado junto com o resto (todas as formações reaproveitam)
  const warm = useMemo(() => {
    const g = new THREE.BufferGeometry();
    for (const [name, n] of [["position", 3], ["aUv", 2], ["aColor", 3], ["aTint", 3], ["aDelay", 1], ["aPhase", 1], ["aSize", 1], ["aRect", 1]] as const)
      g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n), n));
    return { g, m: formationMaterial() };
  }, []);

  const [compiled, setCompiled] = useState(false);
  const compiledRef = useRef(false);
  useEffect(() => {
    let on = true;
    const done = () => {
      if (!on) return;
      compiledRef.current = true;
      setCompiled(true);
      onReady();
      invalidate();
    };
    precompile(gl, scene, camera).then(done, done);
    return () => {
      on = false;
    };
  }, [gl, scene, camera, onReady, invalidate]);

  // cases da página (lidos do DOM) e limpeza: ao desmontar, todo print volta a aparecer normal
  const tracks = useRef<Track[]>([]);
  useEffect(() => {
    const scope = stage.current?.parentElement;
    if (!scope) return;
    const list = collect(scope, clusters);
    tracks.current = list;
    return () => {
      for (const t of list) {
        for (const target of t.targets) target.host.style.opacity = "";
        for (const h of t.fade) h.style.opacity = "";
        t.el.removeAttribute("data-morph");
        t.el.removeAttribute("data-journey");
        if (t.points) {
          t.points.removeFromParent();
          t.points.geometry.dispose();
        }
        t.mat?.dispose();
      }
      tracks.current = [];
    };
  }, [stage, clusters]);

  useEffect(
    () => () => {
      for (const o of [built.geometry, dust, mat, dustMat, warm.g, warm.m]) o.dispose();
      cam.clearViewOffset();
    },
    [built, dust, mat, dustMat, warm, cam],
  );

  // celular: 30 quadros por segundo
  useEffect(() => {
    if (!lite || !running) return;
    let raf = 0;
    let odd = false;
    const loop = () => {
      odd = !odd;
      if (odd) invalidate();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [lite, running, invalidate]);

  // na borda da seção o palco está quase todo no degradê: desenhar a nuvem inteira a 60 quadros
  // por segundo ali (por exemplo, com o hero na tela) triplicava o uso de GPU. Só redesenha quando
  // a página rola, para o degradê e os prints acompanharem a rolagem.
  useEffect(() => {
    if (!near || running) return;
    const onScroll = () => invalidate();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [near, running, invalidate]);

  const s = useRef({
    time: 0,
    reveal: 0,
    frame: 0,
    target: new THREE.Vector3(),
    anchor: { x: 0, y: 0 },
    init: false,
    mask: { t: "", b: "" },
  });
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), w: new THREE.Vector3(), centers: [] as THREE.Vector3[] }), []);

  /** Amostra o próximo case que está chegando (um por vez, fora do quadro). */
  const sampleNext = (vh: number) => {
    const t = tracks.current.find((tr) => {
      if (tr.state !== "idle") return false;
      const r = tr.el.getBoundingClientRect();
      return r.top < vh * 2.5 && r.bottom > -vh;
    });
    if (!t) return;
    const pending = t.targets.filter((tg) => tg.src instanceof HTMLImageElement && !(tg.src.complete && tg.src.naturalWidth));
    if (pending.length) return; // imagem preguiçosa ainda carregando: tenta de novo depois
    t.state = "sampling";
    const cell = size.width >= 768 ? 7 : 6;
    Promise.all(
      t.targets.map(async (tg) => {
        const r = rectOf(tg);
        if (r.width < 10 || r.height < 10) return null;
        const { cols, rows } = gridFor(r.width, r.height, cell, tg.slot === 0 ? 9000 : 1600);
        const grid = tg.src instanceof HTMLImageElement ? await sampleImage(tg.src, cols, rows) : await sampleSvg(tg.src as SVGSVGElement, cols, rows);
        return grid ? { grid, slot: tg.slot, glow: !(tg.src instanceof HTMLImageElement) } : null;
      }),
    ).then(
      (res) => {
        const grids = res.filter((x): x is { grid: Grid; slot: number; glow: boolean } => !!x);
        // só controla os alvos que viraram grade (o resto do visual fica sempre visível)
        t.targets = t.targets.filter((tg) => grids.some((g) => g.slot === tg.slot));
        if (!grids.length || t.cluster < 0 || !group.current) {
          t.state = "failed";
          return;
        }
        for (const g of grids) t.grids.set(g.slot, g.grid);
        // print + celular: o esmaecer vai no bloco do visual, que compõe como um grupo só. Com
        // opacidades separadas, na troca o print de baixo vazava através do celular.
        const v = t.visual;
        t.fade = v && t.targets.length > 1 && t.targets.every((tg) => v.contains(tg.host)) ? [v] : t.targets.map((tg) => tg.host);
        const geo = buildFormation(clusters[t.cluster], grids, 1000 + t.cluster);
        t.mat = formationMaterial();
        t.points = new THREE.Points(geo, t.mat);
        t.points.frustumCulled = false;
        t.points.visible = false;
        t.points.renderOrder = 2;
        group.current.add(t.points);
        t.state = "ready";
      },
      () => {
        t.state = "failed";
      },
    );
  };

  useFrame((_, delta) => {
    const g = group.current;
    if (!g || !compiledRef.current) return;
    const st = s.current;
    const dt = Math.min(0.05, delta);
    st.time += dt;
    st.reveal = Math.min(2, st.reveal + dt * 0.7);
    st.frame++;
    const W = size.width;
    const H = size.height;
    const vh = window.innerHeight;
    const cr = gl.domElement.getBoundingClientRect();

    // bordas do palco: entra e sai em degradê, sem linha seca entre as seções
    const scope = stage.current?.parentElement;
    if (scope && stage.current) {
      const sr = scope.getBoundingClientRect();
      const top = `${Math.round(Math.min(Math.max(sr.top, 0), vh * 0.35))}px`;
      const bottom = `${Math.round(Math.min(Math.max(vh - sr.bottom, 0), vh * 0.35))}px`;
      if (top !== st.mask.t) stage.current.style.setProperty("--jt", (st.mask.t = top));
      if (bottom !== st.mask.b) stage.current.style.setProperty("--jb", (st.mask.b = bottom));
    }

    if (st.frame % 12 === 1) sampleNext(vh);

    // o campo gira devagar, como no hero
    const a = st.time * 0.02 + 0.35;
    g.rotation.set(0.18, a, 0);
    if (dustGroup.current) dustGroup.current.rotation.set(0.07, a * 0.35, 0);
    g.updateMatrixWorld();

    // diretor de câmera: média ponderada dos cases perto do meio da tela
    const list = tracks.current;
    let wSum = 0;
    let best = -1;
    let bestW = 0;
    let nearest = -1;
    let nearestC = Infinity;
    tmp.w.set(0, 0, 0);
    let ax = 0;
    let ay = 0;
    const cs: number[] = [];
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      // alvo escondido (diagrama no celular) mede 0 × 0: aí vale o bloco do visual
      const tr0 = t.state !== "failed" && t.targets[0] ? rectOf(t.targets[0]) : null;
      const r = tr0 && tr0.width > 0 ? tr0 : (t.visual ?? t.el).getBoundingClientRect();
      const c = (r.top + r.height / 2 - vh / 2) / vh;
      cs.push(c);
      if (t.cluster < 0) continue;
      const w = Math.exp(-((c / 0.5) ** 2));
      if (Math.abs(c) < nearestC) {
        nearestC = Math.abs(c);
        nearest = i;
      }
      if (w > bestW) {
        bestW = w;
        best = t.cluster;
      }
      const ctr = clusters[t.cluster].center;
      tmp.v.set(ctr[0], ctr[1], ctr[2]).applyMatrix4(g.matrixWorld);
      tmp.w.addScaledVector(tmp.v, w);
      ax += (r.left + r.width / 2 - cr.left) * w;
      ay += (r.top + r.height / 2 - cr.top) * w;
      wSum += w;
    }
    if (wSum > 1e-9) {
      tmp.w.multiplyScalar(1 / wSum);
      ax /= wSum;
      ay /= wSum;
    } else if (nearest >= 0) {
      const t = list[nearest];
      const ctr = clusters[t.cluster].center;
      tmp.w.set(ctr[0], ctr[1], ctr[2]).applyMatrix4(g.matrixWorld);
      const r = (t.visual ?? t.el).getBoundingClientRect();
      ax = r.left + r.width / 2 - cr.left;
      ay = r.top + r.height / 2 - cr.top;
    } else {
      ax = W / 2;
      ay = H / 2;
    }
    const k = st.init ? 1 - Math.exp(-dt * 7) : 1;
    st.init = true;
    st.target.lerp(tmp.w, k);
    st.anchor.x += (ax - st.anchor.x) * k;
    st.anchor.y += (ay - st.anchor.y) * k;

    // a câmera fica de frente para a nuvem, um pouco acima, e o deslocamento de vista põe a nuvem
    // exatamente onde o print vai aparecer
    const dist = W / H < 0.9 ? 2.5 : 2;
    cam.position.set(st.target.x + Math.sin(st.time * 0.07) * 0.22, st.target.y + 0.16, st.target.z + dist);
    cam.lookAt(st.target);
    cam.setViewOffset(W, H, W / 2 - st.anchor.x, H / 2 - st.anchor.y, W, H);
    cam.updateMatrixWorld();

    const dpr = gl.getPixelRatio();
    for (const m of [mat, dustMat]) {
      m.uniforms.uTime.value = st.time;
      m.uniforms.uReveal.value = st.reveal;
      m.uniforms.uPixelRatio.value = dpr;
      m.uniforms.uCamDist.value = dist;
    }
    mat.uniforms.uBoost.value = W / H < 0.9 ? 0.95 : 0.8;
    mat.uniforms.uActive.value = bestW > 0.35 ? best : -1;

    // formações: cada case com grade pronta segue a própria posição na tela
    for (let i = 0; i < list.length; i++) {
      const t = list[i];
      const c = cs[i];
      const m = morphAt(c);
      const morph = m.toFixed(2);
      if (morph !== t.lastMorph) t.el.dataset.morph = t.lastMorph = morph;
      if (t.state !== "ready" || !t.points || !t.mat) continue;

      // só assume o print quando ele está fora da tela: nada some debaixo dos olhos de quem lê
      if (!t.controlled) {
        const vr = (t.visual ?? t.el).getBoundingClientRect();
        if (vr.bottom < 0 || vr.top > vh) {
          t.controlled = true;
          t.el.dataset.journey = "on";
        } else continue;
      }

      const u = t.mat.uniforms;
      u.uMorph.value = m;
      u.uArrive.value = c >= 0 ? 1 : 0;
      u.uTime.value = st.time;
      u.uPixelRatio.value = dpr;
      for (const tg of t.targets) {
        const grid = t.grids.get(tg.slot);
        if (!grid) continue;
        const r = rectOf(tg);
        const x0 = ((r.left - cr.left) / W) * 2 - 1;
        const x1 = ((r.right - cr.left) / W) * 2 - 1;
        const y0 = 1 - ((r.top - cr.top) / H) * 2;
        const y1 = 1 - ((r.bottom - cr.top) / H) * 2;
        (tg.slot === 1 ? u.uRect1 : u.uRect0).value.set(x0, y0, x1, y1);
        (tg.slot === 1 ? u.uCell1 : u.uCell0).value.set((r.width / grid.cols) * dpr, (r.height / grid.rows) * dpr);
      }
      t.points.visible = m > 0.002 && m < 0.995;

      const op = settleAt(m).toFixed(3);
      if (op !== t.lastOpacity) {
        t.lastOpacity = op;
        for (const h of t.fade) h.style.opacity = op;
      }
    }
  });

  return (
    <>
      <group ref={dustGroup} visible={compiled}>
        <points geometry={dust} material={dustMat} frustumCulled={false} />
      </group>
      <group ref={group} visible={compiled}>
        <points geometry={built.geometry} material={mat} frustumCulled={false} />
        <points geometry={warm.g} material={warm.m} frustumCulled={false} visible={false} />
      </group>
    </>
  );
}

export default function JourneyScene(props: JourneyProps) {
  const moving = props.running;
  return (
    <Canvas
      className="journey-canvas"
      resize={CANVAS_RESIZE}
      dpr={props.lite ? [1, 1.25] : [1, 1.5]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 50, near: 0.05, far: 60, position: [0, 0, 3.6] }}
      frameloop={moving && !props.lite ? "always" : "demand"}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <Journey {...props} />
    </Canvas>
  );
}
