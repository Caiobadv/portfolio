"use client";

import { useEffect, useRef } from "react";
import { useFieldFocus } from "./focus";

/** Botão que pausa o movimento automático do hero (campo, pulso e seta). */
export function MotionToggle({ pauseLabel, playLabel, noun }: { pauseLabel: string; playLabel: string; noun: string }) {
  const { paused, setPaused } = useFieldFocus();
  const ref = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    ref.current?.closest(".hero")?.toggleAttribute("data-paused", paused);
  }, [paused]);

  return (
    <button ref={ref} type="button" className="hero-motion label" onClick={() => setPaused(!paused)}>
      <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M5 3.5v9l7-4.5z" /> : <path d="M4.5 3.5h2.25v9H4.5zM9.25 3.5h2.25v9H9.25z" />}
      </svg>
      {paused ? playLabel : pauseLabel}
      {/* no celular só o verbo aparece; o leitor de tela ouve o rótulo inteiro */}
      <span className="max-sm:sr-only"> {noun}</span>
    </button>
  );
}
