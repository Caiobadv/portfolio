"use client";

import { Component, useEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type { Camera, Object3D, WebGLRenderer } from "three";

const noop = () => () => {};

/** Media query lida no cliente (no servidor é sempre false). */
export function useMedia(query: string) {
  return useSyncExternalStore(
    noop,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Vira true quando o navegador fica ocioso depois da hidratação (Safari não tem requestIdleCallback). */
export function useIdle() {
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(() => setIdle(true), { timeout: 1500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(() => setIdle(true), 400);
    return () => clearTimeout(id);
  }, []);
  return idle;
}

let webgl: boolean | null = null;
/**
 * O navegador cria um contexto WebGL? Pergunta antes de montar a cena: sem isso o Three.js
 * e o React escrevem erro no console quando o WebGL está desligado.
 */
export function hasWebGL() {
  if (webgl !== null) return webgl;
  try {
    const canvas = document.createElement("canvas");
    // (sem loseContext: o Firefox avisa no console; o canvas de teste some com o coletor de lixo)
    webgl = !!(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    webgl = false;
  }
  return webgl;
}

/**
 * Compila os shaders antes do primeiro quadro. Em paralelo quando o navegador deixa
 * (KHR_parallel_shader_compile); sem a extensão, compila na hora (o Three.js avisaria no console).
 */
export function precompile(gl: WebGLRenderer, scene: Object3D, camera: Camera): Promise<unknown> {
  if (gl.extensions.has("KHR_parallel_shader_compile")) return gl.compileAsync(scene, camera);
  gl.compile(scene, camera);
  return Promise.resolve();
}

/**
 * Medida do contêiner do <Canvas> da R3F sem acompanhar a rolagem. O padrão (react-use-measure com
 * `scroll: true` e 50 ms de espera) reinicia a espera a cada evento de rolagem, e o Lenis dispara um
 * por quadro: enquanto a página rola, o canvas nunca ganha tamanho e a cena não monta (a jornada só
 * começava quando a pessoa parava de rolar). Os dois canvas não usam eventos de ponteiro da R3F, que
 * é para o que serve a posição na página.
 */
export const CANVAS_RESIZE = { scroll: false, debounce: { scroll: 0, resize: 0 } };

/** Se a cena quebrar mesmo assim, a página continua de pé: a cena some e o resto não quebra. */
export class Guard extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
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
