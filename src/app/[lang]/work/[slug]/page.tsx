import type { Metadata } from "next";
import Link from "next/link";
import { ViewTransition, type ReactNode } from "react";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { absoluteCase, caseHref, hasLocale, href, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { cases, getCase, localizeNumber } from "@/content/cases";
import type { Shot } from "@/content/types";
import { Frame } from "@/components/frame";
import { Zoomable } from "@/components/zoomable";
import { ParallaxMedia } from "@/components/motion/parallax-media";
import { CountUp } from "@/components/motion/count-up";
import { ArchitectureDiagram } from "@/components/architecture";
import { caseStudy, JsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";
import { SITE_URL } from "@/i18n/config";
import { Button } from "@/components/ui/button";

/**
 * A página inteira depende do slug (não há casca compartilhada que valha a pena),
 * então ela renderiza por navegação. Continua estática: generateStaticParams gera as 8 URLs.
 */
export const instant = false;

export async function generateStaticParams() {
  return cases.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const l = await lang();
  const c = getCase(slug);
  if (!c || !hasLocale(l)) return {};
  // o tipo entra no título para PT e EN não repetirem (Esquadro, Vitrine e Halugo Concierge têm o mesmo nome)
  const kind = c.kind[l].replaceAll(" · ", ", ").replace(/^[A-ZÀ-Ú][a-zà-ú]/, (m) => m.toLowerCase());
  const title = `${c.title[l]}: ${kind}`;
  const description = c.tagline[l];
  return {
    title,
    description,
    alternates: {
      canonical: absoluteCase(l, slug),
      languages: { "pt-BR": absoluteCase("pt", slug), en: absoluteCase("en", slug), "x-default": absoluteCase("pt", slug) },
    },
    openGraph: { type: "article", title: `${title} · ${site.name}`, description, url: absoluteCase(l, slug) },
    twitter: { card: "summary_large_image", title: `${title} · ${site.name}`, description },
  };
}

function Block({ label, children, id }: { label: string; children: ReactNode; id?: string }) {
  return (
    <section className="case-block" aria-labelledby={id}>
      <h2 id={id} className="label case-block-label">
        {label}
      </h2>
      <div className="case-block-body">{children}</div>
    </section>
  );
}

/**
 * Resumo e resultado: a primeira frase vira o lead grande e o resto vai em texto corrido.
 * Antes o parágrafo inteiro (até 130 palavras) ficava no tamanho do lead e virava um paredão.
 */
const SENTENCE_END = /(?<=[.!?])\s+(?=[A-ZÀ-ÚÉÓ"“0-9])/u;

function Lead({ text }: { text: string }) {
  const i = text.search(SENTENCE_END);
  const first = i === -1 ? text : text.slice(0, i);
  const rest = i === -1 ? "" : text.slice(i).trim();
  return (
    <>
      <p className="case-lead">{first}</p>
      {rest ? <p className="prose-x case-lead-rest">{rest}</p> : null}
    </>
  );
}

function Caption({ n, children }: { n: number; children: ReactNode }) {
  return (
    <figcaption>
      <span className="fig-n">Fig. {n}</span>
      {children}
    </figcaption>
  );
}

type ZoomLabels = { zoom: string; close: string };

function Gallery({ shots, locale, labels }: { shots: Shot[]; locale: Locale; labels: ZoomLabels }) {
  const phones = shots.filter((s) => s.frame === "phone");
  const wide = shots.filter((s) => s.frame !== "phone");
  return (
    <div className="gallery">
      {phones.length ? (
        <div className="gallery-phones">
          {phones.map((s, i) => (
            <figure key={s.src.src} className="gallery-fig" data-reveal>
              <Zoomable shot={s} locale={locale} label={labels.zoom} closeLabel={labels.close}>
                <Frame shot={s} locale={locale} sizes="(min-width: 1024px) 18rem, 45vw" />
              </Zoomable>
              {s.caption ? <Caption n={i + 1}>{s.caption[locale]}</Caption> : null}
            </figure>
          ))}
        </div>
      ) : null}
      {wide.length ? (
        <div className="gallery-grid">
          {wide.map((s, i) => (
            <figure
              key={s.src.src}
              className={`gallery-fig${i === 0 && wide.length % 2 === 1 ? " is-wide" : ""}`}
              data-reveal
            >
              <Zoomable shot={s} locale={locale} label={labels.zoom} closeLabel={labels.close}>
                <Frame
                  shot={s}
                  locale={locale}
                  // gráfico ocupa as duas colunas (ver .gallery-fig:has(.frame-bare)): pede a imagem larga
                  sizes={(i === 0 && wide.length % 2 === 1) || s.frame === "bare" ? "(min-width: 1024px) 70vw, 100vw" : "(min-width: 1024px) 35vw, 100vw"}
                />
              </Zoomable>
              {s.caption ? <Caption n={phones.length + i + 1}>{s.caption[locale]}</Caption> : null}
            </figure>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default async function CasePage({ params }: PageProps<"/[lang]/work/[slug]">) {
  const { slug } = await params;
  const l = await lang();
  if (!hasLocale(l)) notFound();
  const c = getCase(slug);
  if (!c) notFound();
  const t = getDictionary(l);

  const index = cases.findIndex((x) => x.slug === c.slug);
  const next = cases[(index + 1) % cases.length];
  const n = String(index + 1).padStart(2, "0");

  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main className="case-page" style={{ ["--tint" as string]: c.tint }}>
        <div className="case-progress" aria-hidden="true" />
        <header className="container-x case-hero">
          <Link href={`${href(l, "/")}#work`.replace("//#", "/#")} className="case-back label" transitionTypes={["nav-back"]}>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M13 8H3M7 4L3 8l4 4" />
            </svg>
            {t.case.back}
          </Link>
          <p className="label case-kicker">
            <span className="text-fg">
              {t.work.caseLabel} {n}
            </span>
            <span aria-hidden="true" className="cf-dot" />
            {c.org} · {c.year}
          </p>
          {/* nome de produto igual nos dois idiomas: o tradutor do navegador não deve traduzir ("Esquadro", "Vitrine") */}
          <h1 className="case-title" translate={c.title.pt === c.title.en ? "no" : undefined}>
            {c.title[l]}
          </h1>
          <p className="case-tagline">{c.tagline[l]}</p>
          <p className="case-print-by">
            {site.name} · {SITE_URL.replace("https://", "")}
          </p>

          <dl className="case-meta">
            <div>
              <dt className="label">{t.work.role}</dt>
              <dd>{c.role[l]}</dd>
            </div>
            <div>
              <dt className="label">{t.work.context}</dt>
              <dd>{c.context[l]}</dd>
            </div>
            <div>
              <dt className="label">{t.work.status}</dt>
              <dd>{c.status[l]}</dd>
            </div>
            <div className="case-meta-stack">
              <dt className="label">{t.work.stack}</dt>
              <dd>
                <ul>
                  {c.stack.map((s) => (
                    <li key={s} className="tag">
                      {s}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            {c.links?.length ? (
              <div>
                <dt className="label">{t.case.links}</dt>
                <dd className="case-links">
                  {c.links.map((lk) => (
                    <a key={lk.href} href={lk.href} target="_blank" rel="noopener noreferrer" className="link-u">
                      {lk.label[l]} ↗
                    </a>
                  ))}
                </dd>
              </div>
            ) : null}
          </dl>
        </header>

        {c.cover ? (
          <div className="container-x case-cover">
            <ViewTransition name={`cover-${c.slug}`} share="morph" default="none">
              <ParallaxMedia variant="zoom">
                <Zoomable shot={c.cover} locale={l} label={t.case.zoom} closeLabel={t.nav.close}>
                  <Frame shot={c.cover} locale={l} sizes="(min-width: 1440px) 1360px, 100vw" priority />
                </Zoomable>
              </ParallaxMedia>
            </ViewTransition>
          </div>
        ) : null}

        <div className="container-x">
          <dl className="case-highlights">
            {c.highlights.map((h) => (
              <div key={h.label.pt}>
                <dt>
                  <CountUp value={localizeNumber(h.value, l)} locale={l} />
                </dt>
                <dd>{h.label[l]}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="container-x case-body">
          <Block label={t.case.overview} id="overview">
            <Lead text={c.summary[l]} />
          </Block>

          <Block label={t.case.problem} id="problem">
            <p className="prose-x">{c.problem[l]}</p>
          </Block>

          {c.architecture ? (
            <Block label={t.case.architecture} id="architecture">
              <div className="case-arch">
                <ArchitectureDiagram data={c.architecture} locale={l} tint={c.tint} labels={t.case.arch} />
              </div>
            </Block>
          ) : null}

          <Block label={t.case.decisions} id="decisions">
            <ol className="decisions">
              {c.decisions.map((d, i) => (
                <li key={d.title.pt} className="decision" data-reveal>
                  <span className="decision-n">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="decision-title">{d.title[l]}</h3>
                  <p className="decision-body">{d.body[l]}</p>
                </li>
              ))}
            </ol>
          </Block>

          {c.gallery?.length ? (
            <Block label={c.gallery.every((s) => s.frame === "bare") ? t.case.figures : t.case.screens} id="screens">
              <Gallery shots={c.gallery} locale={l} labels={{ zoom: t.case.zoom, close: t.nav.close }} />
            </Block>
          ) : null}

          <Block label={t.case.result} id="result">
            <Lead text={c.result[l]} />
            {c.metrics?.length ? (
              <dl className="case-metrics">
                {c.metrics.map((m) => (
                  <div key={m.label.pt}>
                    <dt>
                      <CountUp value={localizeNumber(m.value, l)} locale={l} />
                    </dt>
                    <dd>{m.label[l]}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </Block>

          {c.next ? (
            <Block label={c.nextLabel?.[l] ?? t.case.next} id="next">
              <p className="prose-x">{c.next[l]}</p>
              <p className="case-sources">{t.case.sources}</p>
            </Block>
          ) : null}
        </div>

        <aside className="container-x case-contact" aria-labelledby="case-contact-title">
          <p id="case-contact-title" className="case-contact-title">
            {c.slug === "esquadro" ? t.case.talkEsquadro : t.case.talk}
          </p>
          <div className="case-contact-actions">
            <Button asChild size="lg">
              <a href={`mailto:${site.email}`}>
                {t.contact.write}
                <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M4 12L12 4M6 4h6v6" />
                </svg>
              </a>
            </Button>
            <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link-u">
              LinkedIn ↗
            </a>
            <a href={href(l, "/cv")} className="link-u">
              {t.nav.cv}
            </a>
          </div>
        </aside>

        <nav className="container-x case-next" aria-label={t.case.nextCase}>
          <Link
            href={caseHref(l, next.slug)}
            className="case-next-link"
            style={{ ["--tint" as string]: next.tint }}
            transitionTypes={["nav-forward"]}
          >
            <span className="label">
              {t.case.nextCase} · {String(cases.indexOf(next) + 1).padStart(2, "0")} / {String(cases.length).padStart(2, "0")}
            </span>
            <span className="case-next-title">{next.title[l]}</span>
            <span className="case-next-tag">{next.tagline[l]}</span>
          </Link>
        </nav>
        <JsonLd data={caseStudy(l, c)} />
      </main>
    </ViewTransition>
  );
}
