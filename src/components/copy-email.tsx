"use client";

import { useState } from "react";
import clsx from "clsx";

type Props = { email: string; copyLabel: string; copiedLabel: string; className?: string };

/** Botão que copia o e-mail. O e-mail continua visível e selecionável; o mailto fica num link ao lado. */
export function CopyEmail({ email, copyLabel, copiedLabel, className }: Props) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={clsx("copy-email", done && "is-done", className)}
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setDone(true);
          window.setTimeout(() => setDone(false), 2200);
        } catch {
          window.location.href = `mailto:${email}`;
        }
      }}
    >
      <span className="copy-email-text">
        {email.split("@")[0]}
        <wbr />@{email.split("@")[1]}
      </span>
      <span className="copy-email-state" aria-live="polite">
        {done ? copiedLabel : copyLabel}
      </span>
    </button>
  );
}
