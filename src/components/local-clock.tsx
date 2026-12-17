"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site";

const fmt = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  timeZone: site.timeZone,
});

/** Hora local de Recife. Renderiza vazio no servidor para não divergir na hidratação. */
export function LocalClock({ label }: { label: string }) {
  const [now, setNow] = useState<string | null>(null);
  useEffect(() => {
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span className="label hidden items-center gap-2 pr-2 sm:inline-flex" aria-live="off">
      <span>{label}</span>
      <span className="tabular-nums text-fg-2" suppressHydrationWarning>
        {now ?? "--:--"}
      </span>
    </span>
  );
}
