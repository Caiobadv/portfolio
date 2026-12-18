import type { Metadata } from "next";
import Link from "next/link";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { absolute, absoluteCase, hasLocale, href, SITE_URL, tr } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { cases, localizeNumber } from "@/content/cases";
import { education, experience, sideProjects, stackGroups } from "@/content/profile";
import { site } from "@/lib/site";
import { PrintButton } from "@/components/print-button";
import { JsonLd, profilePage } from "@/lib/jsonld";
import { CV_PDF } from "@/lib/site";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const l = await lang();
  if (!hasLocale(l)) return {};
  const t = getDictionary(l);
  return {
    title: t.cv.title,
    description: t.hero.lede,
    alternates: {
      canonical: absolute(l, "/cv"),
      languages: { "pt-BR": absolute("pt", "/cv"), en: absolute("en", "/cv"), "x-default": absolute("pt", "/cv") },
    },
  };
}

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

/**
 * Currículo em uma folha: na tela aparece como papel sobre o fundo escuro,
 * na impressão vira A4 limpo (cabeçalho, rodapé e barra de ações somem).
 * Tudo vem das mesmas fontes de conteúdo do site, então não diverge.
 */
export default async function CvPage() {
  const l = await lang();
  if (!hasLocale(l)) notFound();
  const t = getDictionary(l);

  return (
    <main className="cv-page">
      <div className="container-x cv-toolbar">
        <Link href={href(l, "/")} className="case-back label" transitionTypes={["nav-back"]}>
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M13 8H3M7 4L3 8l4 4" />
          </svg>
          {t.cv.back}
        </Link>
        <div className="cv-actions">
          <PrintButton label={t.cv.print} />
          <Button asChild>
            <a href={CV_PDF[l]} download>
              {t.cv.download}
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                <path d="M8 2v8M4.5 6.5 8 10l3.5-3.5M3 13h10" />
              </svg>
            </a>
          </Button>
        </div>
      </div>

      <article className="cv-sheet" aria-labelledby="cv-name">
        <header className="cv-head">
          <div>
            <h1 id="cv-name" className="cv-name">
              {site.fullName}
            </h1>
            <p className="cv-role">{t.hero.kicker}</p>
          </div>
          <ul className="cv-contact" aria-label={t.cv.contact}>
            <li>
              <a href={`mailto:${site.email}`}>{site.email}</a>
            </li>
            <li>
              <a href={SITE_URL}>{bare(SITE_URL)}</a>
            </li>
            <li>
              <a href={site.github} target="_blank" rel="noopener noreferrer">
                {bare(site.github)}
              </a>
            </li>
            <li>
              <a href={site.linkedin} target="_blank" rel="noopener noreferrer">
                {bare(site.linkedin)}
              </a>
            </li>
          </ul>
        </header>

        <section className="cv-sec" aria-labelledby="cv-summary">
          <h2 id="cv-summary" className="cv-label">
            {t.cv.summary}
          </h2>
          <div className="cv-body">
            <p className="cv-lede">{t.hero.lede}</p>
          </div>
        </section>

        <section className="cv-sec" aria-labelledby="cv-exp">
          <h2 id="cv-exp" className="cv-label">
            {t.about.experience}
          </h2>
          <div className="cv-body cv-items">
            {experience.map((e) => (
              <div key={e.org + e.period.pt} className="cv-item">
                <p className="cv-item-head">
                  <strong>{e.org}</strong>
                  <span className="cv-item-role">{e.role[l]}</span>
                  <span className="cv-item-period">{e.period[l]}</span>
                </p>
                <p className="cv-item-body">{e.body[l]}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="cv-sec" aria-labelledby="cv-projects">
          <h2 id="cv-projects" className="cv-label">
            {t.cv.projects}
          </h2>
          <div className="cv-body cv-items">
            {cases.map((c) => (
              <div key={c.slug} className="cv-item" style={{ ["--tint" as string]: c.tint }}>
                <p className="cv-item-head">
                  <strong>{c.title[l]}</strong>
                  {c.org !== c.title[l] ? <span className="cv-item-role">{c.org}</span> : null}
                  <span className="cv-item-period">{c.year}</span>
                </p>
                <p className="cv-item-body">{c.tagline[l]}</p>
                <ul className="cv-hl">
                  {/* dois números por case para caber em duas folhas A4 */}
                  {c.highlights.slice(0, 2).map((h) => (
                    <li key={h.label.pt}>
                      <strong>{localizeNumber(h.value, l)}</strong> {h.label[l]}
                    </li>
                  ))}
                </ul>
                <p className="cv-item-link">
                  <a href={absoluteCase(l, c.slug)}>{bare(absoluteCase(l, c.slug))}</a>
                </p>
              </div>
            ))}
            <div className="cv-item">
              <p className="cv-item-head">
                <strong>{t.cv.more}</strong>
              </p>
              <ul className="cv-more">
                {sideProjects.map((p) => (
                  <li key={p.slug}>
                    <strong>{tr(p.title, l)}</strong>{"\u00a0· "}{p.kind[l]}{"\u00a0· "}{p.stack.join(", ")}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <section className="cv-sec" aria-labelledby="cv-edu">
          <h2 id="cv-edu" className="cv-label">
            {t.about.education}
          </h2>
          <div className="cv-body">
            <p className="cv-item-head">
              <strong>{education.school}</strong>
              <span className="cv-item-role">{education.degree[l]}</span>
              <span className="cv-item-period">{education.period}</span>
            </p>
            <p className="cv-item-body">{education.note[l]}</p>
            <ul className="cv-more">
              {education.roles.map((r) => (
                <li key={r.title.pt}>
                  <strong>{r.title[l]}</strong> · {r.period}
                </li>
              ))}
              <li>
                <strong>{t.education.projects}</strong> · {education.projects.map((p) => tr(p.title, l)).join(", ")}
              </li>
            </ul>
          </div>
        </section>

        <section className="cv-sec" aria-labelledby="cv-skills">
          <h2 id="cv-skills" className="cv-label">
            {t.cv.skills}
          </h2>
          <dl className="cv-body cv-skills">
            {stackGroups.map((g) => (
              <div key={g.title.pt}>
                <dt>{g.title[l]}</dt>
                <dd>{g.items.map((it) => tr(it, l)).join(", ")}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="cv-sec" aria-labelledby="cv-lang">
          <h2 id="cv-lang" className="cv-label">
            {t.cv.languages}
          </h2>
          <div className="cv-body">
            <p>{t.cv.languagesBody}</p>
          </div>
        </section>

        <footer className="cv-foot">
          {t.cv.full} <a href={absolute(l, "/")}>{bare(absolute(l, "/"))}</a>
        </footer>
      </article>
      <JsonLd data={profilePage(l, "/cv")} />
    </main>
  );
}
