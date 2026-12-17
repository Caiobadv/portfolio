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
import { ArchitectureDiagram } from "@/components/architecture";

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
  const title = c.title[l];
  const description = c.tagline[l];
  return {
    title,
    description,
    alternates: {
      canonical: absoluteCase(l, slug),
      languages: { "pt-BR": absoluteCase("pt", slug), en: absoluteCase("en", slug), "x-default": absoluteCase("pt", slug) },
    },
    openGraph: { type: "article", title, description, url: absoluteCase(l, slug) },
    twitter: { card: "summary_large_image", title, description },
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

function Gallery({ shots, locale }: { shots: Shot[]; locale: Locale }) {
  const phones = shots.filter((s) => s.frame === "phone");
  const wide = shots.filter((s) => s.frame !== "phone");
  return (
    <div className="gallery">
      {phones.length ? (
        <div className="gallery-phones">
          {phones.map((s) => (
            <figure key={s.src.src} className="gallery-fig" data-reveal>
              <Frame shot={s} locale={locale} sizes="(min-width: 1024px) 18rem, 45vw" />
              {s.caption ? <figcaption>{s.caption[locale]}</figcaption> : null}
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
              <Frame
                shot={s}
                locale={locale}
                sizes={i === 0 && wide.length % 2 === 1 ? "(min-width: 1024px) 70vw, 100vw" : "(min-width: 1024px) 35vw, 100vw"}
              />
              {s.caption ? <figcaption>{s.caption[locale]}</figcaption> : null}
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
          <h1 className="case-title">{c.title[l]}</h1>
          <p className="case-tagline">{c.tagline[l]}</p>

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
              <div>
                <Frame shot={c.cover} locale={l} sizes="(min-width: 1440px) 1360px, 100vw" priority />
              </div>
            </ViewTransition>
          </div>
        ) : null}

        <div className="container-x">
          <dl className="case-highlights">
            {c.highlights.map((h) => (
              <div key={h.label.pt}>
                <dt>{localizeNumber(h.value, l)}</dt>
                <dd>{h.label[l]}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="container-x case-body">
          <Block label={t.case.overview} id="overview">
            <p className="case-lead">{c.summary[l]}</p>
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
            <Block label={t.case.screens} id="screens">
              <Gallery shots={c.gallery} locale={l} />
            </Block>
          ) : null}

          <Block label={t.case.result} id="result">
            <p className="case-lead">{c.result[l]}</p>
            {c.metrics?.length ? (
              <dl className="case-metrics">
                {c.metrics.map((m) => (
                  <div key={m.label.pt}>
                    <dt>{localizeNumber(m.value, l)}</dt>
                    <dd>{m.label[l]}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </Block>

          {c.next ? (
            <Block label={t.case.next} id="next">
              <p className="prose-x">{c.next[l]}</p>
              <p className="case-sources">{t.case.sources}</p>
            </Block>
          ) : null}
        </div>

        <nav className="container-x case-next" aria-label={t.case.nextCase}>
          <Link
            href={caseHref(l, next.slug)}
            className="case-next-link"
            style={{ ["--tint" as string]: next.tint }}
            transitionTypes={["nav-forward"]}
          >
            <span className="label">{t.case.nextCase}</span>
            <span className="case-next-title">{next.title[l]}</span>
            <span className="case-next-tag">{next.tagline[l]}</span>
          </Link>
        </nav>
      </main>
    </ViewTransition>
  );
}
