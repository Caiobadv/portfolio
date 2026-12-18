import Link from "next/link";
import { ViewTransition } from "react";
import clsx from "clsx";
import type { CaseStudy } from "@/content/types";
import { flowOrder } from "@/components/arch-flow";
import { localizeNumber } from "@/content/cases";
import { caseHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { Frame } from "@/components/frame";
import { ArchitectureDiagram } from "@/components/architecture";
import { CountUp } from "@/components/motion/count-up";
import { Spotlight } from "@/components/motion/spotlight";


/**
 * Bloco de um case na home: painel de texto à esquerda, print (ou diagrama) solto no espaço à direita.
 * O bloco inteiro é clicável. Na travessia (journey-scene.tsx) os elementos com `data-form` nascem
 * dos pontos da nuvem do projeto. `flagship` (o Esquadro) ganha título maior, celular e a faixa de setores.
 */
export function CaseFeature({
  c,
  index,
  locale,
  t,
  flagship = false,
}: {
  c: CaseStudy;
  index: number;
  locale: Locale;
  t: Dictionary;
  flagship?: boolean;
}) {
  const url = caseHref(locale, c.slug);
  const n = String(index + 1).padStart(2, "0");

  return (
    <article
      className={clsx("case-feature", flagship && "cf-flagship")}
      style={{ ["--tint" as string]: c.tint }}
      data-journey-case={c.slug}
    >
      {/* painel opaco: os pontos da travessia nunca passam por trás do texto */}
      <div className="cf-text">
        <Spotlight />
        <p className="label cf-kicker">
          <span className="cf-n">{n}</span>
          <span aria-hidden="true" className="cf-dot" />
          {c.org}
          {flagship ? <span className="cf-badge">{t.work.flagship}</span> : null}
          <span className="cf-year">{c.year}</span>
        </p>
        <h3
          className={clsx("cf-title", flagship ? "h-flagship" : "h-case")}
          translate={c.title.pt === c.title.en ? "no" : undefined}
        >
          <Link href={url} className="cf-link" transitionTypes={["nav-forward"]}>
            {c.title[locale]}
          </Link>
        </h3>
        <p className="cf-tagline">{c.tagline[locale]}</p>
        {flagship ? (
          <p className="cf-role">
            <span className="label">{t.work.myRole}</span>
            {c.role[locale]}
          </p>
        ) : null}

        <dl className="cf-highlights">
          {c.highlights.map((h) => (
            <div key={h.label.pt}>
              <dt className="cf-hl-value">
                <CountUp value={localizeNumber(h.value, locale)} locale={locale} />
              </dt>
              <dd className="cf-hl-label">{h.label[locale]}</dd>
            </div>
          ))}
        </dl>

        <div className="cf-foot">
          <span className="label">{c.status[locale]}</span>
          <span className="cf-cta" aria-hidden="true">
            {t.work.read}
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </span>
        </div>
      </div>

      <div className="cf-visual">
        {c.cover ? (
          <ViewTransition name={`cover-${c.slug}`} share="morph" default="none">
            <div className={c.cover.frame === "bare" ? "cf-shot cf-shot-bare" : "cf-shot"} data-form="main">
              <Frame
                shot={c.cover}
                locale={locale}
                sizes="(min-width: 1024px) 58vw, 100vw"
                crop={c.cover.frame === "bare" ? undefined : "16 / 10"}
                priority={flagship}
              />
            </div>
          </ViewTransition>
        ) : c.architecture ? (
          <div className="cf-arch">
            <p className="label cf-arch-note">{t.work.previewArch}</p>
            <div className="cf-arch-svg" data-form="main">
              <ArchitectureDiagram data={c.architecture} locale={locale} tint={c.tint} mode="static" />
            </div>
            {/* no celular o SVG ficaria com letra de 4 px: mostra o caminho em texto */}
            <ol className="cf-arch-flow" aria-label={c.architecture.caption[locale]}>
              {flowOrder(c.architecture).map((n) => (
                <li key={n.id}>{n.label[locale]}</li>
              ))}
            </ol>
          </div>
        ) : null}
        {flagship && c.coverPhone ? (
          <div className="cf-phone" data-form="phone">
            <Frame shot={c.coverPhone} locale={locale} sizes="(min-width: 1024px) 14vw, 36vw" />
          </div>
        ) : null}
      </div>

      {flagship && c.sectors ? (
        <div className="cf-sectors">
          <p className="label cf-sectors-label">{t.work.sectors}</p>
          <ul className="cf-sector-list">
            {c.sectors.map((s) => (
              <li key={s.name.pt} className={clsx("cf-sector", s.live && "is-live")}>
                <span className="cf-sector-name">{s.name[locale]}</span>
                <span className="cf-sector-state">{s.state[locale]}</span>
              </li>
            ))}
          </ul>
          <p className="cf-sectors-note">{t.work.sectorsNote}</p>
        </div>
      ) : null}
    </article>
  );
}
