/**
 * Peças comuns do campo vetorial: o hero (scene.tsx) e a travessia da seção de trabalho
 * (journey-scene.tsx) desenham o MESMO espaço, com as mesmas nuvens, sementes e cores.
 */
import * as THREE from "three";
import type { SceneCluster } from "./scene";

export const DRIFT = 0.018;

/** PRNG determinístico: o campo é sempre o mesmo em todo carregamento. */
export function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function gaussian(rand: () => number) {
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

export function pointsMaterial(extra: Record<string, number> = {}) {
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

export type Built = {
  geometry: THREE.BufferGeometry;
  base: Float32Array;
  phase: Float32Array;
  ranges: { start: number; count: number }[];
};

export function buildClusters(clusters: SceneCluster[]): Built {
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
export function buildDust(count: number) {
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
