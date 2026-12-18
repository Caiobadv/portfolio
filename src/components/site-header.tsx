import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { LangSwitch } from "./lang-switch";
import { CommandTrigger } from "./command-menu";
import { HeaderShell } from "./header-shell";

export function SiteHeader({ locale, t }: { locale: Locale; t: Dictionary }) {
  const home = href(locale, "/");
  const anchor = (id: string) => `${home === "/" ? "" : home}/#${id}`;
  return (
    <HeaderShell>
      <div className="container-x flex h-[var(--header-h)] items-center gap-6">
        <Link
          href={home}
          className="group flex items-center gap-2 text-[0.9375rem] font-medium tracking-[-0.01em]"
          transitionTypes={["nav-back"]}
        >
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-signal shadow-[0_0_12px_var(--color-signal)] transition-transform duration-300 group-hover:scale-150"
          />
          Caio Barreto
        </Link>

        <nav aria-label={locale === "pt" ? "Principal" : "Main"} className="ml-auto hidden md:block">
          <ul className="flex items-center gap-1 text-sm text-fg-2">
            {(
              [
                ["work", t.nav.work],
                ["about", t.nav.about],
                ["education", t.nav.education],
                ["contact", t.nav.contact],
              ] as const
            ).map(([id, label]) => (
              <li key={id}>
                <a
                  href={anchor(id)}
                  className="rounded-full px-3 py-1.5 transition-colors duration-200 hover:bg-bg-2 hover:text-fg"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-2">
          <span className="label hidden pr-2 sm:inline">
            {t.status.local} <span className="text-fg-2">· UTC−3</span>
          </span>
          <LangSwitch locale={locale} label={t.nav.lang} short={t.nav.langShort} />
          <CommandTrigger label={t.nav.command} menuLabel={t.nav.menu} />
        </div>
      </div>
    </HeaderShell>
  );
}
