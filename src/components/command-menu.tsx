"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import type { Locale } from "@/i18n/config";
import { caseHref, href } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { site } from "@/lib/site";
import { otherLocalePath } from "./lang-switch";

const OPEN_EVENT = "cmdk:open";

/** Mac mostra ⌘, os outros mostram Ctrl. No servidor assume Mac (troca sem piscar no cliente). */
const noop = () => () => {};
function useIsMac() {
  return useSyncExternalStore(
    noop,
    () => /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent),
    () => true,
  );
}

/** No desktop mostra o atalho (⌘K); no celular, onde não há teclado nem a navegação do topo, vira "Menu". */
export function CommandTrigger({ label, menuLabel }: { label: string; menuLabel: string }) {
  const mac = useIsMac();
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      title={label}
      className="label inline-flex h-8 items-center gap-1.5 rounded-full border border-line-2 px-2.5 text-fg-2 transition-[color,border-color,scale] duration-200 hover:border-fg-3 hover:text-fg active:scale-97"
    >
      <span className="sr-only">{label} </span>
      <span className="inline-flex items-center gap-1.5 md:hidden">
        <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
          <path d="M2.5 5h11M2.5 11h11" />
        </svg>
        {menuLabel}
      </span>
      <span className="hidden items-center gap-1.5 md:inline-flex" aria-hidden="true">
        <kbd className="font-mono">{mac ? "⌘" : "Ctrl"}</kbd>
        <kbd className="font-mono">K</kbd>
      </span>
    </button>
  );
}

type Item = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  /** termos extras que a busca enxerga mas não aparecem (tipo do projeto, empresa) */
  terms?: string;
  run: () => void;
};

/** Busca tolerante a acento, com ranking: começo do nome > começo de palavra > trecho > dica > subsequência. */
function norm(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}
function subsequence(q: string, t: string) {
  let i = 0;
  for (const ch of q) {
    i = t.indexOf(ch, i);
    if (i === -1) return false;
    i++;
  }
  return true;
}
const words = (t: string) => t.split(/[\s·/()-]+/);
/** Pontuação de 0 a 1 no formato do filtro do cmdk. keywords = [rótulo, dica, grupo, termos]. */
function score(query: string, label: string, rest: string) {
  const q = norm(query.trim());
  if (!q) return 1;
  const l = norm(label);
  const r = norm(rest);
  if (l.startsWith(q)) return 1;
  if (words(l).some((w) => w.startsWith(q))) return 0.8;
  // trecho no meio da palavra só a partir de 3 letras ("ia" não acha "copIAr")
  if (q.length >= 3 && l.includes(q)) return 0.6;
  if (words(r).some((w) => w.startsWith(q))) return 0.4;
  if (q.length >= 3 && subsequence(q, l)) return 0.2;
  return 0;
}

export function CommandMenu({
  locale,
  t,
  cases,
}: {
  locale: Locale;
  t: Dictionary;
  cases: { slug: string; title: string; short: string; kind: string; org: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("");
  const [toast, setToast] = useState<string | null>(null);
  const content = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname() || "/";

  const go = useCallback(
    (path: string) => {
      setOpen(false);
      router.push(path);
    },
    [router],
  );

  const items = useMemo<Item[]>(() => {
    const home = href(locale, "/");
    const anchor = (id: string) => `${home === "/" ? "" : home}/#${id}`;
    return [
      { id: "home", group: t.cmd.groups.pages, label: t.nav.home, run: () => go(home) },
      { id: "work", group: t.cmd.groups.pages, label: t.nav.work, run: () => go(anchor("work")) },
      { id: "about", group: t.cmd.groups.pages, label: t.nav.about, run: () => go(anchor("about")) },
      { id: "education", group: t.cmd.groups.pages, label: t.nav.education, terms: "CESAR", run: () => go(anchor("education")) },
      { id: "contact", group: t.cmd.groups.pages, label: t.nav.contact, terms: "email e-mail", run: () => go(anchor("contact")) },
      { id: "cv", group: t.cmd.groups.pages, label: t.nav.cv, hint: "CV", terms: "pdf resume", run: () => go(href(locale, "/cv")) },
      ...cases.map((c) => ({
        id: `case-${c.slug}`,
        group: t.cmd.groups.cases,
        label: c.title,
        hint: c.kind,
        terms: `${c.short} ${c.org}`,
        run: () => go(caseHref(locale, c.slug)),
      })),
      {
        id: "copy",
        group: t.cmd.groups.actions,
        label: t.cmd.copyEmail,
        hint: site.email,
        run: () => {
          navigator.clipboard?.writeText(site.email);
          setOpen(false);
          setToast(t.contact.copied);
          window.setTimeout(() => setToast(null), 1600);
        },
      },
      {
        id: "lang",
        group: t.cmd.groups.actions,
        label: t.cmd.switchLang,
        terms: "idioma language english portugues",
        run: () => go(otherLocalePath(pathname, locale)),
      },
      {
        id: "gh",
        group: t.cmd.groups.links,
        label: "GitHub",
        hint: "Caiobadv",
        run: () => window.open(site.github, "_blank", "noopener"),
      },
      {
        id: "li",
        group: t.cmd.groups.links,
        label: "LinkedIn",
        run: () => window.open(site.linkedin, "_blank", "noopener"),
      },
    ];
  }, [cases, go, locale, pathname, t]);

  const groups = useMemo(() => {
    const out: { name: string; items: Item[] }[] = [];
    for (const it of items) {
      const g = out.find((x) => x.name === it.group);
      if (g) g.items.push(it);
      else out.push({ name: it.group, items: [it] });
    }
    return out;
  }, [items]);

  // abrir: ⌘K / Ctrl+K / "/" / evento do botão
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !open) {
        const el = document.activeElement;
        if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || (el as HTMLElement).isContentEditable)) return;
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, [open]);

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          ref={content}
          className="cmdk-panel inset-x-0 top-[12vh] mx-auto w-[min(36rem,calc(100vw-2rem))]"
          onOpenAutoFocus={(e) => {
            // no toque, focar a busca abriria o teclado e cobriria a lista: foca o painel
            if (window.matchMedia("(pointer: coarse)").matches) {
              e.preventDefault();
              content.current?.focus();
            }
          }}
        >
          <DialogTitle className="sr-only">{t.nav.command}</DialogTitle>
          <DialogDescription className="sr-only">{t.cmd.placeholder}</DialogDescription>
          <Command
            label={t.nav.command}
            value={selected}
            onValueChange={setSelected}
            filter={(_value, search, keywords = []) =>
              score(search, keywords[0] ?? "", keywords.slice(1).join(" "))
            }
            loop
          >
            <div className="flex items-center gap-3 border-b border-line px-4">
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-signal" />
              <CommandInput placeholder={t.cmd.placeholder} autoComplete="off" spellCheck={false} />
              <kbd className="label hide-coarse rounded border border-line-2 px-1.5 py-0.5">esc</kbd>
              <DialogClose className="label show-coarse -mr-2 rounded-full px-3 py-2 text-fg-2">{t.nav.close}</DialogClose>
            </div>
            <CommandList>
              <CommandEmpty>{t.cmd.empty}</CommandEmpty>
              {groups.map((g) => (
                <CommandGroup key={g.name} heading={g.name}>
                  {g.items.map((item) => (
                    <CommandItem
                      key={item.id}
                      value={item.id}
                      keywords={[item.label, item.hint ?? "", item.group, item.terms ?? ""]}
                      onSelect={() => item.run()}
                    >
                      {selected === item.id ? (
                        // destaque que desliza entre os itens (Motion, layout compartilhado)
                        <motion.span
                          layoutId="cmdk-highlight"
                          className="absolute inset-0 -z-10 rounded-lg bg-bg-3"
                          transition={{ type: "spring", stiffness: 600, damping: 44 }}
                        />
                      ) : null}
                      <span>{item.label}</span>
                      {item.hint && <span className="label truncate">{item.hint}</span>}
                    </CommandItem>
                  ))}
                </CommandGroup>
              ))}
            </CommandList>
          </Command>
        </DialogContent>
      </Dialog>
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-all duration-300 data-[on=false]:translate-y-4 data-[on=false]:opacity-0"
        data-on={Boolean(toast)}
      >
        {toast}
      </div>
    </>
  );
}
