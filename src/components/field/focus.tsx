"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

type FocusState = {
  slug: string | null;
  setSlug: (s: string | null) => void;
  /** movimento automático do campo pausado pelo visitante (fica salvo no navegador) */
  paused: boolean;
  setPaused: (p: boolean) => void;
};

const Ctx = createContext<FocusState>({ slug: null, setSlug: () => {}, paused: false, setPaused: () => {} });

const KEY = "field-paused";

/** Liga a lista de projetos ao campo vetorial (hover numa linha acende o cluster) e guarda a pausa. */
export function FieldFocusProvider({ children }: { children: ReactNode }) {
  const [slug, setSlug] = useState<string | null>(null);
  const [paused, setPausedState] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- preferência salva só existe no cliente
    if (localStorage.getItem(KEY) === "1") setPausedState(true);
  }, []);

  const value = useMemo(
    () => ({
      slug,
      setSlug,
      paused,
      setPaused: (p: boolean) => {
        setPausedState(p);
        try {
          if (p) localStorage.setItem(KEY, "1");
          else localStorage.removeItem(KEY);
        } catch {}
      },
    }),
    [slug, paused],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useFieldFocus = () => useContext(Ctx);
