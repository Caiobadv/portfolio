"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { caseHref, href } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { site } from "@/lib/site";
import { otherLocalePath } from "./lang-switch";

const OPEN_EVENT = "cmdk:open";

export function CommandTrigger({ label }: { label: string }) {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}
      title={label}
      className="label inline-flex h-8 items-center gap-1.5 rounded-full border border-line-2 px-2.5 text-fg-2 transition-colors duration-200 hover:border-fg-3 hover:text-fg"
    >
      <span className="sr-only">{label} </span>
      <kbd className="font-mono">⌘</kbd>
      <kbd className="font-mono">K</kbd>
    </button>
  );
}

type Item = {
  id: string;
  group: string;
  label: string;
  hint?: string;
  run: () => void;
};

/** Busca simples por subsequência (tolerante a acento). */
function norm(s: string) {
  return s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
}
function matches(q: string, text: string) {
  if (!q) return true;
  const t = norm(text);
  let i = 0;
  for (const ch of norm(q)) {
    i = t.indexOf(ch, i);
    if (i === -1) return false;
    i++;
  }
  return true;
}

export function CommandMenu({
  locale,
  t,
  cases,
}: {
  locale: Locale;
  t: Dictionary;
  cases: { slug: string; title: string; short: string }[];
}) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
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
      { id: "education", group: t.cmd.groups.pages, label: t.nav.education, run: () => go(anchor("education")) },
      { id: "contact", group: t.cmd.groups.pages, label: t.nav.contact, run: () => go(anchor("contact")) },
      { id: "cv", group: t.cmd.groups.pages, label: t.nav.cv, hint: "CV", run: () => go(href(locale, "/cv")) },
      ...cases.map((c) => ({
        id: `case-${c.slug}`,
        group: t.cmd.groups.cases,
        label: c.title,
        hint: c.short,
        run: () => go(caseHref(locale, c.slug)),
      })),
      {
        id: "copy",
        group: t.cmd.groups.actions,
        label: t.cmd.copyEmail,
        hint: site.email,
        run: () => {
          navigator.clipboard?.writeText(site.email);
          setToast(t.contact.copied);
          window.setTimeout(() => setToast(null), 1600);
        },
      },
      {
        id: "lang",
        group: t.cmd.groups.actions,
        label: t.cmd.switchLang,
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

  const filtered = useMemo(
    () => items.filter((i) => matches(q, `${i.label} ${i.hint ?? ""} ${i.group}`)),
    [items, q],
  );

  // abrir: ⌘K / Ctrl+K / "/" / evento do botão
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      } else if (e.key === "/" && !open) {
        const el = document.activeElement;
        if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA")) return;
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

  useEffect(() => {
    const d = dialog.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      setQ("");
      setActive(0);
      requestAnimationFrame(() => input.current?.focus());
    } else if (!open && d.open) {
      d.close();
    }
  }, [open]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(filtered.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      filtered[active]?.run();
    }
  };

  let lastGroup = "";

  return (
    <>
      <dialog
        ref={dialog}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === dialog.current) setOpen(false);
        }}
        aria-label={t.nav.command}
        className="cmdk"
      >
        <div className="cmdk-panel" onKeyDown={onKeyDown}>
          <div className="flex items-center gap-3 border-b border-line px-4">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-signal" />
            <input
              ref={input}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setActive(0);
              }}
              placeholder={t.cmd.placeholder}
              className="h-14 w-full bg-transparent text-[1.0625rem] text-fg outline-none placeholder:text-fg-3"
              role="combobox"
              aria-expanded="true"
              aria-controls="cmdk-list"
              aria-activedescendant={filtered[active] ? `cmdk-${filtered[active].id}` : undefined}
              autoComplete="off"
              spellCheck={false}
            />
            <kbd className="label rounded border border-line-2 px-1.5 py-0.5">esc</kbd>
          </div>
          <ul id="cmdk-list" role="listbox" className="max-h-[min(60vh,26rem)] overflow-y-auto p-2">
            {filtered.length === 0 && <li className="px-3 py-6 text-center text-sm text-fg-3">{t.cmd.empty}</li>}
            {filtered.map((item, i) => {
              const header = item.group !== lastGroup ? item.group : null;
              lastGroup = item.group;
              return (
                <li key={item.id} role="presentation">
                  {header && <div className="label px-3 pb-1.5 pt-3">{header}</div>}
                  <div
                    id={`cmdk-${item.id}`}
                    role="option"
                    aria-selected={i === active}
                    onMouseMove={() => setActive(i)}
                    onClick={() => item.run()}
                    className="flex cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-[0.9375rem] text-fg-2 aria-selected:bg-bg-3 aria-selected:text-fg"
                  >
                    <span>{item.label}</span>
                    {item.hint && <span className="label truncate">{item.hint}</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </dialog>
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-fg px-4 py-2 text-sm font-medium text-bg transition-all duration-300 data-[on=false]:translate-y-4 data-[on=false]:opacity-0"
        data-on={Boolean(toast)}
      >
        {toast}
      </div>
    </>
  );
}
