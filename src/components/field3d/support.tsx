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
