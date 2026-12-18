import Link from "next/link";
import { ViewTransition } from "react";
import clsx from "clsx";
import type { Architecture, ArchitectureNode, CaseStudy } from "@/content/types";
import { localizeNumber } from "@/content/cases";
import { caseHref, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { Frame } from "@/components/frame";
import { ArchitectureDiagram } from "@/components/architecture";
import { ParallaxMedia } from "@/components/motion/parallax-media";
import { CountUp } from "@/components/motion/count-up";
import { Spotlight } from "@/components/motion/spotlight";

/**
 * Bloco de um case na home: texto à esquerda, print (ou diagrama) à direita. O cartão inteiro é clicável.
 * `flagship` (o Esquadro) ganha título maior, celular sobre a capa e a faixa de setores.
 */
/** Nós do diagrama na ordem em que entram no fluxo (pelo primeiro passo em que aparecem). */
function flowOrder(a: Architecture): ArchitectureNode[] {
  const first = new Map<string, number>();
  for (const e of a.edges) {
    const st = e.step ?? 99;
    for (const id of [e.from, e.to]) first.set(id, Math.min(first.get(id) ?? 99, st));
  }
  return [...a.nodes].sort((x, y) => (first.get(x.id) ?? 99) - (first.get(y.id) ?? 99) || x.col - y.col || x.row - y.row);
}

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
      data-reveal
    >
      <Spotlight />
      <div className="cf-text">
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
            <ParallaxMedia className={c.cover.frame === "bare" ? "cf-shot cf-shot-bare" : "cf-shot"}>
              <Frame
                shot={c.cover}
                locale={locale}
                sizes="(min-width: 1024px) 58vw, 100vw"
                crop={c.cover.frame === "bare" ? undefined : "16 / 10"}
                priority={flagship}
              />
            </ParallaxMedia>
          </ViewTransition>
        ) : c.architecture ? (
          <div className="cf-arch">
            <p className="label cf-arch-note">{t.work.previewArch}</p>
            <div className="cf-arch-svg">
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
          <div className="cf-phone">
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
