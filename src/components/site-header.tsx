import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { href } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { LangSwitch } from "./lang-switch";
import { CommandTrigger } from "./command-menu";
import { HeaderShell } from "./header-shell";
import { SectionNav } from "./section-nav";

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

        <SectionNav
          label={locale === "pt" ? "Principal" : "Main"}
          // "Mais projetos" fica entre Trabalho e Sobre: conta como Trabalho
          also={{ more: "work" }}
          items={[
            { id: "work", label: t.nav.work, href: anchor("work") },
            { id: "about", label: t.nav.about, href: anchor("about") },
            { id: "education", label: t.nav.education, href: anchor("education") },
            { id: "contact", label: t.nav.contact, href: anchor("contact") },
          ]}
        />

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
