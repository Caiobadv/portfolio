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

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { heroScroll } from "./scroll-state";
import { buildClusters, buildDust, DRIFT, pointsMaterial } from "./points";
import { CANVAS_RESIZE, precompile } from "./support";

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
  /** celular: densidade de pixel menor e 30 quadros por segundo */
  lite?: boolean;
  onReady: () => void;
};

const MAX_HI = 12;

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
  const { clusters, accent, k, reduced, paused, autopilot, forced, pointer, onFrame, onReady } = props;
  const group = useRef<THREE.Group>(null);
  const dustGroup = useRef<THREE.Group>(null);
  const { camera, size, invalidate, gl, scene } = useThree();

  // Shaders compilados em paralelo (KHR_parallel_shader_compile) antes do primeiro quadro:
  // compilar no primeiro render trava a thread principal esperando a GPU (meio segundo num celular).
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

  // celular: 30 quadros por segundo bastam para um movimento lento e custam metade
  const { lite, running } = props;
  useEffect(() => {
    if (!lite || !running || paused || reduced) return;
    let raf = 0;
    let odd = false;
    const loop = () => {
      odd = !odd;
      if (odd) invalidate();
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [lite, running, paused, reduced, invalidate]);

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
    if (!g || !compiledRef.current) return;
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
      <group ref={dustGroup} visible={compiled}>
        <points geometry={dust} material={dustMat} frustumCulled={false} />
      </group>
      <group ref={group} visible={compiled}>
        <points geometry={built.geometry} material={mat} frustumCulled={false} />
        <lineSegments geometry={lines} material={lineMat} frustumCulled={false} />
        <points geometry={hi} material={hiMat} frustumCulled={false} />
      </group>
    </>
  );
}

export default function Scene(props: SceneProps) {
  const moving = props.running && !props.paused && !props.reduced;
  // em duas tarefas: primeiro o contexto WebGL, os pontos só na próxima folga do navegador
  // (juntas viravam uma tarefa longa só, que trava o toque no celular)
  const [withCloud, setWithCloud] = useState(false);
  const afterContext = () => {
    if ("requestIdleCallback" in window) window.requestIdleCallback(() => setWithCloud(true), { timeout: 600 });
    else setTimeout(() => setWithCloud(true), 50);
  };
  return (
    <Canvas
      className="field-canvas"
      resize={CANVAS_RESIZE}
      dpr={props.lite ? [1, 1.25] : [1, 1.75]}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      camera={{ fov: 50, near: 0.05, far: 60, position: [0, 0, 3.6] }}
      frameloop={moving && !props.lite ? "always" : "demand"}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        afterContext();
      }}
    >
      {withCloud ? <Cloud {...props} /> : null}
    </Canvas>
  );
}
