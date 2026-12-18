"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import type { Shot } from "@/content/types";
import type { Locale } from "@/i18n/config";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

type Props = { shot: Shot; locale: Locale; label: string; closeLabel: string; children: ReactNode };

/**
 * Print que amplia ao clicar ou tocar (Radix Dialog: Esc, foco preso e devolvido, rolagem travada).
 * Na tela larga a imagem cabe inteira. No celular ela abre pela altura e rola de lado,
 * senão ampliar não mudaria nada (o print já ocupa a largura toda).
 */
export function Zoomable({ shot, locale, label, closeLabel, children }: Props) {
  const [open, setOpen] = useState(false);
  const alt = shot.alt[locale];
  const tall = shot.frame === "phone";
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div className="zoom">
        {children}
        <DialogTrigger className="zoom-btn">
          <span className="sr-only">
            {label}: {alt}
          </span>
          <span className="zoom-hint" aria-hidden="true">
            <svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M6.5 3.5h-3v3M9.5 12.5h3v-3M3.5 3.5 7 7M12.5 12.5 9 9" />
            </svg>
            <span className="zoom-hint-text label">{label}</span>
          </span>
        </DialogTrigger>
      </div>
      <DialogContent className="zoom-dialog" aria-describedby={undefined}>
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        <div className="zoom-bar">
          <DialogClose asChild>
            <Button variant="outline" className="bg-bg/80 backdrop-blur">
              {closeLabel}
            </Button>
          </DialogClose>
        </div>
        <div
          className="zoom-stage"
          data-tall={tall || undefined}
          onClick={(e) => {
            // tocar fora da imagem fecha; tocar na imagem não (no celular ela rola)
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <Image
            src={shot.src}
            alt={alt}
            sizes={tall ? "(min-width: 64rem) 40vw, 100vw" : "(min-width: 64rem) 100vw, 320vw"}
            quality={90}
            placeholder="blur"
            className="zoom-img"
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
