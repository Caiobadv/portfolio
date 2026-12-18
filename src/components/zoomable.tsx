"use client";

import Image from "next/image";
import { useRef, type ReactNode } from "react";
import type { Shot } from "@/content/types";
import type { Locale } from "@/i18n/config";

type Props = { shot: Shot; locale: Locale; label: string; closeLabel: string; children: ReactNode };

/**
 * Print que amplia ao clicar ou tocar: no celular as telas ficam pequenas demais para ler.
 * O botão cobre a moldura; o <dialog> modal cuida de Esc, foco e de devolver o foco ao fechar.
 * A imagem grande só carrega quando o diálogo abre (lazy dentro de elemento oculto).
 */
export function Zoomable({ shot, locale, label, closeLabel, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const alt = shot.alt[locale];
  return (
    <div className="zoom">
      {children}
      <button type="button" className="zoom-btn" onClick={() => dialog.current?.showModal()}>
        <span className="sr-only">
          {label}: {alt}
        </span>
        <span className="zoom-hint label" aria-hidden="true">
          <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="M6.5 3.5h-3v3M9.5 12.5h3v-3M3.5 3.5 7 7M12.5 12.5 9 9" />
          </svg>
          {label}
        </span>
      </button>
      <dialog
        ref={dialog}
        className="zoom-dialog"
        aria-label={alt}
        onClick={(e) => {
          // clique fora da imagem ou na própria imagem fecha (o cursor já indica "diminuir")
          const el = e.target as HTMLElement;
          if (el === e.currentTarget || el.classList.contains("zoom-img")) dialog.current?.close();
        }}
      >
        <form method="dialog" className="zoom-bar">
          <button type="submit" className="btn-ghost">
            {closeLabel}
          </button>
        </form>
        <Image src={shot.src} alt={alt} sizes="100vw" quality={90} className="zoom-img" />
      </dialog>
    </div>
  );
}
