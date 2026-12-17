"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type FocusState = { slug: string | null; setSlug: (s: string | null) => void };

const Ctx = createContext<FocusState>({ slug: null, setSlug: () => {} });

/** Liga a lista de projetos ao campo vetorial: hover numa linha acende o cluster. */
export function FieldFocusProvider({ children }: { children: ReactNode }) {
  const [slug, setSlug] = useState<string | null>(null);
  const value = useMemo(() => ({ slug, setSlug }), [slug]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useFieldFocus = () => useContext(Ctx);
