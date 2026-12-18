"use client";
/* eslint-disable react-hooks/immutability -- padrão do R3F: buffers e uniforms do Three.js são mutados a cada quadro dentro do useFrame, fora do ciclo de render do React */

/**
 * Campo do hero em 3D (React Three Fiber + Three.js).
 *
 * Metáfora: um espaço de embeddings com clusters isolados (tenants). O cursor é a consulta:
 * a cena acha a nuvem mais próxima e liga a consulta aos top-k vizinhos SÓ dentro dela,
 * do mesmo jeito que o retrieval dos cases exige o tenant por contrato.
 * A câmera tem perspectiva de verdade: segue o mouse de leve e, ao rolar, atravessa as nuvens.
 */

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { heroScroll } from "./scroll-state";

export type SceneCluster = {
  id: string;
  /** centro no espaço do mundo, aproximadamente em [-1.4, 1.4] */
  center: [number, number, number];
  spread: number;
  count: number;
  /** cor em hex */
  color: string;
};

export type SceneFrame = {
  /** cluster ativo (consulta escopada) ou -1 */
  active: number;
  /** posição da consulta em px relativos ao canvas */
  query: { x: number; y: number } | null;
  /** centros projetados em px; hidden quando ficam atrás da câmera */
  centers: { x: number; y: number; hidden: boolean }[];
  /** distância média (normalizada) dos top-k */
  meanDistance: number;
  k: number;
};

export type SceneProps = {
  clusters: SceneCluster[];
  accent: string;
  k: number;
  reduced: boolean;
  paused: boolean;
  /** consulta automática (toque, sem mouse) */
  autopilot: boolean;
  /** o hero está na tela */
  running: boolean;
  /** nuvem acesa de fora (hover no índice de projetos) */
  forced: number;
  /** cursor em px relativos ao canvas */
  pointer: RefObject<{ x: number; y: number } | null>;
  onFrame: (f: SceneFrame) => void;
  onReady: () => void;
};

const DRIFT = 0.018;
const MAX_HI = 12;

/** PRNG determinístico: o campo é sempre o mesmo em todo carregamento. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function gaussian(rand: () => number) {
  let u = 0;
  let v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

const VERT = /* glsl */ `
attribute float aPhase;
attribute float aCluster;
attribute float aSize;
attribute vec3 aColor;
uniform float uTime;
uniform float uDrift;
uniform float uActive;
uniform float uReveal;
uniform float uPixelRatio;
uniform float uCamDist;
uniform float uBoost;
varying vec4 vColor;

void main() {
  vec3 p = position + uDrift * vec3(
    sin(uTime * 0.61 + aPhase),
    cos(uTime * 0.53 + aPhase * 1.31),
    sin(uTime * 0.47 + aPhase * 0.73)
  );
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;

  float d = max(0.05, -mv.z);
  // perto da câmera: maior e mais forte; longe: menor e apagado (profundidade de verdade)
  float depth = clamp((uCamDist + 1.6 - d) / 3.2, 0.0, 1.0);
  float alpha = mix(0.34, 1.0, depth);
  float size = aSize * (0.75 + depth * 0.9) * uBoost;

  if (uActive >= 0.0) {
    if (abs(aCluster - uActive) < 0.5) alpha = min(1.0, alpha * 1.25);
    else alpha *= 0.26;
  }

  // revelação inicial: os pontos acendem em ondas
  float r = smoothstep(aPhase / 6.2831 * 0.8, aPhase / 6.2831 * 0.8 + 0.2, uReveal);
  // quando a câmera atravessa, o que está colado nela some em vez de virar um borrão
  float nearFade = smoothstep(0.25, 0.9, d);
  vColor = vec4(aColor, alpha * r * nearFade);
  gl_PointSize = min(48.0, size * uPixelRatio * (5.4 / d));
}
`;

const FRAG = /* glsl */ `
uniform float uCore;
varying vec4 vColor;
void main() {
  vec2 c = gl_PointCoord - 0.5;
  float d = length(c);
  if (d > 0.5) discard;
  float soft = smoothstep(0.5, 0.0, d);
  float core = smoothstep(0.22, 0.0, d);
  float a = vColor.a * (soft * soft + core * (0.6 + uCore));
  gl_FragColor = vec4(vColor.rgb * a, a);
}
`;

function pointsMaterial(extra: Record<string, number> = {}) {
  const u: Record<string, { value: number }> = {
    uTime: { value: 0 },
    uDrift: { value: DRIFT },
    uActive: { value: -1 },
    uReveal: { value: 0 },
    uPixelRatio: { value: 1 },
    uCamDist: { value: 3.6 },
    uBoost: { value: 1 },
    uCore: { value: 0 },
  };
  for (const [k, v] of Object.entries(extra)) u[k] = { value: v };
  return new THREE.ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FRAG,
    uniforms: u,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    // a cor já sai pré-multiplicada pelo alfa
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
  });
}

type Built = {
  geometry: THREE.BufferGeometry;
  base: Float32Array;
  phase: Float32Array;
  ranges: { start: number; count: number }[];
};

function buildClusters(clusters: SceneCluster[]): Built {
  const rand = mulberry32(20260611);
  const total = clusters.reduce((a, c) => a + c.count, 0);
  const base = new Float32Array(total * 3);
  const phase = new Float32Array(total);
  const cluster = new Float32Array(total);
  const size = new Float32Array(total);
  const color = new Float32Array(total * 3);
  const ranges: Built["ranges"] = [];
  const c3 = new THREE.Color();
  let i = 0;
  clusters.forEach((c, ci) => {
    ranges.push({ start: i, count: c.count });
    c3.set(c.color);
    for (let n = 0; n < c.count; n++, i++) {
      // núcleo gaussiano e um halo mais solto: nuvens orgânicas
      const halo = rand() < 0.22;
      const s = c.spread * (halo ? 1.9 : 1);
      base[i * 3] = c.center[0] + gaussian(rand) * s;
      base[i * 3 + 1] = c.center[1] + gaussian(rand) * s * 0.8;
      base[i * 3 + 2] = c.center[2] + gaussian(rand) * s;
      phase[i] = rand() * Math.PI * 2;
      cluster[i] = ci;
      size[i] = halo ? 1.4 + rand() * 1.2 : 2 + rand() * 2.6;
      color[i * 3] = c3.r;
      color[i * 3 + 1] = c3.g;
      color[i * 3 + 2] = c3.b;
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(base, 3));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
  geometry.setAttribute("aCluster", new THREE.BufferAttribute(cluster, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
  return { geometry, base, phase, ranges };
}

/** Poeira ao fundo: dá a sensação de profundidade quando a câmera se mexe. */
function buildDust(count: number) {
  const rand = mulberry32(7);
  const pos = new Float32Array(count * 3);
  const phase = new Float32Array(count);
  const cluster = new Float32Array(count).fill(-1);
  const size = new Float32Array(count);
  const color = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (rand() - 0.5) * 12;
    pos[i * 3 + 1] = (rand() - 0.5) * 7 + 0.5;
    pos[i * 3 + 2] = -1.5 - rand() * 6;
    phase[i] = rand() * Math.PI * 2;
    size[i] = 0.8 + rand() * 1.1;
    const g = 0.55 + rand() * 0.2;
    color[i * 3] = g;
    color[i * 3 + 1] = g * 0.97;
    color[i * 3 + 2] = g * 0.95;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geometry.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
  geometry.setAttribute("aCluster", new THREE.BufferAttribute(cluster, 1));
  geometry.setAttribute("aSize", new THREE.BufferAttribute(size, 1));
  geometry.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
  return geometry;
}

/**
 * Enquadramento por formato de tela. Largo: nuvens no meio, como um mapa.
 * Estreito (celular em pé): câmera mais longe, mirando abaixo, para as nuvens ficarem no alto,
 * atrás do nome, e não sob o texto; as das pontas entram e saem conforme o campo gira.
 */
function framing(aspect: number) {
  if (aspect < 0.9) return { dist: 5.2, lookY: -0.66, boost: 1.35 };
  return { dist: Math.max(3.6, 3.6 * (1.6 / aspect) * 0.75), lookY: 0, boost: 1 };
}

function Cloud(props: SceneProps) {
  const { clusters, accent, k, reduced, paused, autopilot, forced, pointer, onFrame } = props;
  const group = useRef<THREE.Group>(null);
  const dustGroup = useRef<THREE.Group>(null);
  const { camera, size, invalidate, gl } = useThree();

  const built = useMemo(() => buildClusters(clusters), [clusters]);
  const dust = useMemo(() => buildDust(clusters.reduce((a, c) => a + c.count, 0) > 2000 ? 650 : 280), [clusters]);
  const mat = useMemo(() => pointsMaterial(), []);
  const dustMat = useMemo(() => pointsMaterial({ uDrift: 0.04 }), []);
  const hiMat = useMemo(() => pointsMaterial({ uDrift: 0, uBoost: 2.3, uCore: 1 }), []);

  // vizinhos acesos (top-k) e as linhas da consulta até eles
  const hi = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const accentC = new THREE.Color(accent);
    const color = new Float32Array(MAX_HI * 3);
    for (let i = 0; i < MAX_HI; i++) color.set([accentC.r, accentC.g, accentC.b], i * 3);
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAX_HI * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("aPhase", new THREE.BufferAttribute(new Float32Array(MAX_HI).fill(6.2831), 1));
    g.setAttribute("aCluster", new THREE.BufferAttribute(new Float32Array(MAX_HI).fill(-1), 1));
    g.setAttribute("aSize", new THREE.BufferAttribute(new Float32Array(MAX_HI).fill(3.2), 1));
    g.setAttribute("aColor", new THREE.BufferAttribute(color, 3));
    g.setDrawRange(0, 0);
    return g;
  }, [accent]);
  const lines = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(MAX_HI * 2 * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute("color", new THREE.BufferAttribute(new Float32Array(MAX_HI * 2 * 4), 4).setUsage(THREE.DynamicDrawUsage));
    g.setDrawRange(0, 0);
    return g;
  }, []);
  const lineMat = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(
    () => () => {
      for (const o of [built.geometry, dust, hi, lines, mat, dustMat, hiMat, lineMat]) o.dispose();
    },
    [built, dust, hi, lines, mat, dustMat, hiMat, lineMat],
  );

  const s = useRef({
    time: 0,
    reveal: reduced ? 2 : 0,
    tiltX: 0,
    tiltY: 0,
    q: { x: 0, y: 0 },
    autoT: 0,
    autoTarget: 0,
  });

  // parado (pausa ou movimento reduzido): só desenha quando algo muda
  useEffect(() => {
    invalidate();
    if (!(paused || reduced)) return;
    if (paused && !reduced) s.current.reveal = 2;
    const on = () => invalidate();
    window.addEventListener("pointermove", on, { passive: true });
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      window.removeEventListener("pointermove", on);
      window.removeEventListener("scroll", on);
    };
  }, [paused, reduced, invalidate]);
  useEffect(() => invalidate(), [forced, invalidate]);

  const tmp = useMemo(
    () => ({
      v: new THREE.Vector3(),
      w: new THREE.Vector3(),
      accent: new THREE.Color(accent),
      best: [] as { i: number; d: number }[],
    }),
    [accent],
  );

  useFrame((_, delta) => {
    const g = group.current;
    if (!g) return;
    const st = s.current;
    const dt = Math.min(0.05, delta);
    const moving = !reduced && !paused;
    if (moving) st.time += dt;
    if (!reduced) st.reveal = Math.min(2, st.reveal + dt * 0.55);
    const W = size.width;
    const H = size.height;
    const p = pointer.current;

    // inclinação suave na direção do cursor
    const tx = p ? p.x / W - 0.5 : 0;
    const ty = p ? p.y / H - 0.5 : 0;
    st.tiltX += (tx - st.tiltX) * 0.05;
    st.tiltY += (ty - st.tiltY) * 0.05;
    const a = (reduced ? 0.35 : st.time * 0.035 + 0.35) + st.tiltX * 0.35;
    const b = 0.18 + st.tiltY * 0.2;
    g.rotation.set(b, a, 0);
    if (dustGroup.current) dustGroup.current.rotation.set(b * 0.4, a * 0.35, 0);

    // rolagem: a câmera avança por dentro das nuvens
    const sp = reduced ? 0 : heroScroll.progress;
    const { dist, lookY, boost } = framing(W / H);
    camera.position.set(st.tiltX * 0.3, lookY - st.tiltY * 0.18 + sp * 0.55, dist - sp * (dist - 0.6));
    camera.lookAt(0, lookY + sp * (0.7 - lookY), 0);
    camera.updateMatrixWorld();
    g.updateMatrixWorld();

    const dpr = gl.getPixelRatio();
    for (const m of [mat, dustMat, hiMat]) {
      m.uniforms.uTime.value = st.time;
      m.uniforms.uReveal.value = st.reveal;
      m.uniforms.uPixelRatio.value = dpr;
      m.uniforms.uCamDist.value = camera.position.length();
    }
    mat.uniforms.uDrift.value = reduced ? 0 : DRIFT;
    mat.uniforms.uBoost.value = boost;
    hiMat.uniforms.uBoost.value = 2.3 * boost;
    dustMat.uniforms.uDrift.value = reduced ? 0 : 0.04;

    // centros projetados (rótulos e escopo da consulta)
    const centers = clusters.map((c) => {
      tmp.v.set(c.center[0], c.center[1], c.center[2]).applyMatrix4(g.matrixWorld).project(camera);
      return { x: ((tmp.v.x + 1) / 2) * W, y: ((1 - tmp.v.y) / 2) * H, z: tmp.v.z, hidden: tmp.v.z > 1 || sp > 0.55 };
    });

    // consulta: cursor ou piloto automático (toque)
    let q: { x: number; y: number } | null = p;
    if (!q && autopilot && moving) {
      st.autoT += dt;
      if (st.autoT > 3.2) {
        st.autoT = 0;
        st.autoTarget = (st.autoTarget + 1) % clusters.length;
      }
      const c = centers[st.autoTarget];
      q = { x: c.x + Math.cos(st.time * 0.9) * 38, y: c.y + Math.sin(st.time * 1.3) * 23 };
    }
    if (q) {
      st.q.x += (q.x - st.q.x) * 0.22;
      st.q.y += (q.y - st.q.y) * 0.22;
    }

    // escopo: a nuvem mais próxima (o "tenant" da consulta)
    let active = -1;
    if (forced >= 0) active = forced;
    else if (q && sp < 0.35) {
      let best = Infinity;
      centers.forEach((c, i) => {
        if (c.hidden) return;
        const d = Math.hypot(c.x - st.q.x, c.y - st.q.y);
        if (d < best) {
          best = d;
          active = i;
        }
      });
      if (best > Math.min(W, H) * 0.42) active = -1;
    }
    mat.uniforms.uActive.value = active;

    // top-k só dentro da nuvem ativa
    let meanDistance = 0;
    let n = 0;
    if (active >= 0) {
      const origin = forced >= 0 && !q ? centers[forced] : st.q;
      const { start, count } = built.ranges[active];
      const best = tmp.best;
      best.length = 0;
      const t = st.time;
      const drift = reduced ? 0 : DRIFT;
      for (let i = start; i < start + count; i++) {
        const ph = built.phase[i];
        tmp.v
          .set(
            built.base[i * 3] + drift * Math.sin(t * 0.61 + ph),
            built.base[i * 3 + 1] + drift * Math.cos(t * 0.53 + ph * 1.31),
            built.base[i * 3 + 2] + drift * Math.sin(t * 0.47 + ph * 0.73),
          )
          .applyMatrix4(g.matrixWorld)
          .project(camera);
        const d = Math.hypot(((tmp.v.x + 1) / 2) * W - origin.x, ((1 - tmp.v.y) / 2) * H - origin.y);
        if (best.length < k || d < best[best.length - 1].d) {
          best.push({ i, d });
          best.sort((m, o) => m.d - o.d);
          if (best.length > k) best.pop();
        }
      }

      // a consulta vira um ponto 3D na profundidade da nuvem
      const cz = centers[active].z;
      tmp.w.set((origin.x / W) * 2 - 1, 1 - (origin.y / H) * 2, cz).unproject(camera);
      g.worldToLocal(tmp.w);

      const hp = hi.attributes.position as THREE.BufferAttribute;
      const lp = lines.attributes.position as THREE.BufferAttribute;
      const lc = lines.attributes.color as THREE.BufferAttribute;
      const accentC = tmp.accent;
      const diag = Math.hypot(W, H);
      best.forEach((b, j) => {
        const ph = built.phase[b.i];
        const x = built.base[b.i * 3] + drift * Math.sin(t * 0.61 + ph);
        const y = built.base[b.i * 3 + 1] + drift * Math.cos(t * 0.53 + ph * 1.31);
        const z = built.base[b.i * 3 + 2] + drift * Math.sin(t * 0.47 + ph * 0.73);
        hp.setXYZ(j, x, y, z);
        lp.setXYZ(j * 2, tmp.w.x, tmp.w.y, tmp.w.z);
        lp.setXYZ(j * 2 + 1, x, y, z);
        const alpha = 0.9 * (1 - j / (k + 4));
        lc.setXYZW(j * 2, accentC.r * alpha, accentC.g * alpha, accentC.b * alpha, alpha);
        lc.setXYZW(j * 2 + 1, accentC.r * alpha * 0.35, accentC.g * alpha * 0.35, accentC.b * alpha * 0.35, alpha * 0.35);
        meanDistance += b.d / diag;
      });
      n = best.length;
      meanDistance /= Math.max(1, n);
      hp.needsUpdate = true;
      lp.needsUpdate = true;
      lc.needsUpdate = true;
    }
    hi.setDrawRange(0, n);
    lines.setDrawRange(0, n * 2);

    onFrame({
      active,
      query: q && active >= 0 && forced < 0 ? { x: st.q.x, y: st.q.y } : null,
      centers: centers.map((c) => ({ x: c.x, y: c.y, hidden: c.hidden })),
      meanDistance,
      k,
    });

    // a revelação inicial precisa de quadros mesmo parado
    if (!moving && st.reveal < 2 && !reduced) invalidate();
  });

  return (
    <>
      <group ref={dustGroup}>
        <points geometry={dust} material={dustMat} frustumCulled={false} />
      </group>
      <group ref={group}>
        <points geometry={built.geometry} material={mat} frustumCulled={false} />
        <lineSegments geometry={lines} material={lineMat} frustumCulled={false} />
        <points geometry={hi} material={hiMat} frustumCulled={false} />
      </group>
    </>
  );
}

export default function Scene(props: SceneProps) {
  const moving = props.running && !props.paused && !props.reduced;
  return (
    <Canvas
      className="field-canvas"
      dpr={[1, 1.75]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 50, near: 0.05, far: 60, position: [0, 0, 3.6] }}
      frameloop={moving ? "always" : "demand"}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        props.onReady();
      }}
    >
      <Cloud {...props} />
    </Canvas>
  );
}
