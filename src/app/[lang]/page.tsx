import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { caseHref, hasLocale, href, tr, type Locale } from "@/i18n/config";
import { getDictionary, type Dictionary } from "@/i18n/dictionary";
import { cases } from "@/content/cases";
import { bio, education, experience, sideProjects, stackGroups, superstarExtra } from "@/content/profile";
import { site } from "@/lib/site";
import { FieldFocusProvider } from "@/components/field/focus";
import { Field3D, type FieldCluster } from "@/components/field3d/field";
import { Journey } from "@/components/field3d/journey";
import { MotionToggle } from "@/components/field/motion-toggle";
import { HeroIndex } from "@/components/home/hero-index";
import { CaseFeature } from "@/components/home/case-feature";
import { CopyEmail } from "@/components/copy-email";
import { Frame } from "@/components/frame";
import { JsonLd, profilePage } from "@/lib/jsonld";
import { SplitTitle } from "@/components/motion/split-title";
import { ScrubWords } from "@/components/motion/scrub-words";
import { HeroScroll } from "@/components/motion/hero-scroll";
import { Button } from "@/components/ui/button";

/** Posição de cada projeto no campo vetorial (espaço do mundo ~[-1.4, 1.4]). */
const FIELD: Record<string, { center: [number, number, number]; spread: number; count: number }> = {
  esquadro: { center: [1.25, 0.62, -0.1], spread: 0.24, count: 640 },
  "pms-halugo": { center: [0.45, 0.98, -0.45], spread: 0.18, count: 380 },
  "halugo-concierge": { center: [0.35, 0.42, 0.15], spread: 0.19, count: 400 },
  vitrine: { center: [-0.3, 0.72, -0.2], spread: 0.16, count: 300 },
  "cloudin-ia": { center: [-0.85, 0.98, -0.5], spread: 0.15, count: 260 },
  "tcc-inflacao-veiculos": {
    center: [-1.3, 0.5, 0.5],
    spread: 0.14,
    count: 220,
  },
  "reinvent-flow": { center: [-0.75, 0.25, 0.35], spread: 0.12, count: 160 },
  "superstar-tour": { center: [1.05, 1.18, -0.7], spread: 0.12, count: 180 },
};

/** Cor dos projetos paralelos no campo (os cases usam o `tint` de cases.ts). */
const SIDE_TINT: Record<string, string> = {
  "superstar-tour": "#e694bb",
  "reinvent-flow": "#c79bbd",
};

function SectionHead({ n, label, title, id }: { n: string; label: string; title: string; id: string }) {
  return (
    <header className="section-head">
      <p className="label" data-reveal>
        <span className="text-signal">{n}</span> · {label}
      </p>
      <SplitTitle id={id} className="h-section">
        {title}
      </SplitTitle>
    </header>
  );
}

export default async function Home() {
  const l = await lang();
  if (!hasLocale(l)) notFound();
  const t = getDictionary(l);

  const clusters: FieldCluster[] = [
    ...cases.map((c) => ({
      id: c.slug,
      label: tr(c.short, l),
      href: caseHref(l, c.slug),
      ...FIELD[c.slug],
    })),
    ...sideProjects
      .filter((p) => FIELD[p.slug])
      .map((p) => ({
        id: p.slug,
        label: tr(p.title, l),
        href: `${href(l, "/")}#more`.replace("//#", "/#"),
        ...FIELD[p.slug],
      })),
  ];
  const colors = [
    ...cases.map((c) => c.tint),
    ...sideProjects.filter((p) => FIELD[p.slug]).map((p) => SIDE_TINT[p.slug] ?? "#c1bdba"),
  ];

  return (
    <ViewTransition enter="page" exit="page" default="none">
      <main>
        <FieldFocusProvider>
          <Hero locale={l} t={t} clusters={clusters} colors={colors} />
          {/* a travessia: o mesmo espaço do hero continua atrás dos cases */}
          <div className="journey-scope">
            <Journey clusters={clusters} colors={colors} />
            <Work locale={l} t={t} />
          </div>
        </FieldFocusProvider>
        <More locale={l} t={t} />
        <About locale={l} t={t} />
        <Education locale={l} t={t} />
        <Contact locale={l} t={t} />
        <JsonLd data={profilePage(l, "/")} />
      </main>
    </ViewTransition>
  );
}

function Hero({
  locale,
  t,
  clusters,
  colors,
}: {
  locale: Locale;
  t: Dictionary;
  clusters: FieldCluster[];
  colors: string[];
}) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <Field3D
        clusters={clusters}
        colors={colors}
        accent="#f77367"
        queryLabel={t.hero.query}
        scopeLabel={t.hero.scope}
      />
      <div className="hero-veil" aria-hidden="true" />
      <HeroScroll />

      <div className="hero-inner container-x">
        <div className="hero-top">
          <p className="label hero-kicker">
            <span className="hero-pulse" aria-hidden="true" />
            {t.hero.kicker}
          </p>
          <div className="hero-aside">
            <p className="hero-hint">
              <span className="hide-coarse">{t.hero.hint}</span>
              <span className="show-coarse">{t.hero.hintTouch}</span>
            </p>
            <MotionToggle pauseLabel={t.hero.pause} playLabel={t.hero.play} noun={t.hero.motion} />
          </div>
        </div>

        <div className="hero-bottom">
          <h1 id="hero-title" className="display hero-name">
            <span className="hero-line">
              <span>Caio</span>
            </span>{" "}
            <span className="hero-line">
              <span>Barreto</span>
            </span>
          </h1>
          <div className="hero-side">
            <p className="hero-lede">{t.hero.lede}</p>
            <ul className="hero-links" aria-label={t.contact.label}>
              <li>
                <a href={`mailto:${site.email}`} className="link-u">
                  {t.hero.email}
                </a>
              </li>
              <li>
                <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link-u">
                  LinkedIn ↗
                </a>
              </li>
              <li>
                <a href={site.github} target="_blank" rel="noopener noreferrer" className="link-u">
                  GitHub ↗
                </a>
              </li>
              <li>
                <a href={href(locale, "/cv")} className="link-u">
                  {t.nav.cv}
                </a>
              </li>
            </ul>
            <HeroIndex
              label={t.hero.index}
              items={cases.map((c) => ({
                slug: c.slug,
                title: c.title[locale],
                href: caseHref(locale, c.slug),
                tint: c.tint,
                kind: c.kind[locale],
              }))}
            />
          </div>
        </div>
      </div>

      <a href="#work" className="hero-scroll label">
        <span>{t.hero.scroll}</span>
        <svg
          viewBox="0 0 16 16"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <path d="M8 3v10M4 9l4 4 4-4" />
        </svg>
      </a>
    </section>
  );
}

function Work({ locale, t }: { locale: Locale; t: Dictionary }) {
  return (
    <section id="work" className="section container-x" aria-labelledby="work-title">
      <SectionHead n="01" label={t.work.label} title={t.work.title} id="work-title" />
      <div className="case-list">
        {cases.map((c, i) => (
          <CaseFeature key={c.slug} c={c} index={i} locale={locale} t={t} flagship={i === 0 && !!c.sectors} />
        ))}
      </div>
    </section>
  );
}

function More({ locale, t }: { locale: Locale; t: Dictionary }) {
  return (
    <section id="more" className="section container-x" aria-labelledby="more-title">
      <SectionHead n="02" label={t.work.more} title={t.work.moreTitle} id="more-title" />
      <ul className="more-list">
        {sideProjects.map((p) => (
          <li key={p.slug} className="more-item" data-reveal>
            <div className="more-meta">
              <span className="label">{p.year}</span>
              <span className="label">{p.kind[locale]}</span>
            </div>
            <div className="more-body">
              <h3 className="more-title">{tr(p.title, locale)}</h3>
              <p className="more-blurb">{p.blurb[locale]}</p>
              <ul className="more-stack" aria-label="Stack">
                {p.stack.map((s) => (
                  <li key={s} className="tag">
                    {s}
                  </li>
                ))}
              </ul>
              {p.repo || p.href ? (
                <p className="more-links">
                  {p.href ? (
                    <a href={p.href} target="_blank" rel="noopener noreferrer" className="link-u">
                      {t.work.visit} ↗
                    </a>
                  ) : null}
                  {p.repo ? (
                    <a href={p.repo} target="_blank" rel="noopener noreferrer" className="link-u">
                      {t.work.repo} ↗
                    </a>
                  ) : null}
                </p>
              ) : null}
            </div>
            {p.shot ? (
              <div className="more-visual">
                {p.slug === "superstar-tour" ? (
                  <div className="more-pair">
                    <Frame shot={p.shot} locale={locale} sizes="(min-width: 1024px) 18vw, 50vw" crop="16 / 9" />
                    <div className="frame-bare">
                      <Image
                        src={superstarExtra.src}
                        alt={superstarExtra.alt[locale]}
                        sizes="(min-width: 1024px) 18vw, 50vw"
                        placeholder="blur"
                        className="frame-img frame-img-cover"
                        style={{ aspectRatio: "16 / 9" }}
                      />
                    </div>
                  </div>
                ) : (
                  <Frame shot={p.shot} locale={locale} sizes="(min-width: 1024px) 36vw, 100vw" crop="16 / 10" />
                )}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

function About({ locale, t }: { locale: Locale; t: Dictionary }) {
  return (
    <section id="about" className="section container-x" aria-labelledby="about-title">
      <header className="section-head">
        <p className="label">
          <span className="text-signal">03</span> · {t.about.label}
        </p>
        <ScrubWords as="h2" id="about-title" className="about-lede">
          {bio.lede[locale]}
        </ScrubWords>
      </header>

      <div className="about-grid">
        <div className="about-col-label">
          <h3 className="label">{t.about.now}</h3>
        </div>
        <div className="about-col-body prose-x" data-reveal>
          {bio.body.map((p) => (
            <p key={p.pt}>{p[locale]}</p>
          ))}
        </div>
      </div>

      <div className="about-grid">
        <div className="about-col-label">
          <h3 className="label">{t.about.experience}</h3>
        </div>
        <ol className="rows">
          {experience.map((e) => (
            <li key={e.org + e.period.pt} className="row" data-reveal>
              <span className="row-period label">{e.period[locale]}</span>
              <div className="row-main">
                <p className="row-title">
                  {e.href ? (
                    <a href={e.href} target="_blank" rel="noopener noreferrer" className="link-u">
                      {e.org}
                    </a>
                  ) : (
                    e.org
                  )}
                  <span className="row-role">{e.role[locale]}</span>
                </p>
                <p className="row-body">{e.body[locale]}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="about-grid">
        <div className="about-col-label">
          <h3 className="label">{t.about.stack}</h3>
          <p className="about-hint">{t.about.stackHint}</p>
        </div>
        <dl className="stack-rows">
          {stackGroups.map((g) => (
            <div key={g.title.pt} className="stack-row" data-reveal>
              <dt className="stack-title">{g.title[locale]}</dt>
              <dd className="stack-items">
                <ul>
                  {g.items.map((it) => (
                    <li key={tr(it, "pt")} className="tag">
                      {tr(it, locale)}
                    </li>
                  ))}
                </ul>
                <p className="stack-where">{g.where[locale]}</p>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Education({ locale, t }: { locale: Locale; t: Dictionary }) {
  return (
    <section id="education" className="section container-x" aria-labelledby="education-title">
      <SectionHead n="04" label={t.education.label} title={t.education.title} id="education-title" />

      <div className="edu-card" data-reveal>
        <div className="edu-school">
          <p className="label">{education.period}</p>
          <h3 className="edu-name">
            <a href={education.href} target="_blank" rel="noopener noreferrer" className="link-u">
              {education.school}
            </a>
          </h3>
          <p className="edu-degree">{education.degree[locale]}</p>
        </div>
        <div className="edu-thesis">
          <p className="edu-note">{education.note[locale]}</p>
          <Link
            href={caseHref(locale, education.thesisSlug)}
            className="edu-thesis-link"
            transitionTypes={["nav-forward"]}
          >
            <span className="label">{t.education.thesis}</span>
            <span className="edu-thesis-title">
              {cases.find((c) => c.slug === education.thesisSlug)?.title[locale]}
            </span>
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M3 8h10M9 4l4 4-4 4" />
            </svg>
          </Link>
        </div>
      </div>

      <div className="about-grid">
        <div className="about-col-label">
          <h3 className="label">{t.education.roles}</h3>
        </div>
        <ol className="rows">
          {education.roles.map((r) => (
            <li key={r.title.pt} className="row" data-reveal>
              <span className="row-period label">{r.period}</span>
              <div className="row-main">
                <p className="row-title">{r.title[locale]}</p>
                <p className="row-body">{r.body[locale]}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="about-grid">
        <div className="about-col-label">
          <h3 className="label">{t.education.projects}</h3>
          <p className="about-hint">{t.education.projectsHint}</p>
        </div>
        <ul className="edu-projects">
          {education.projects.map((p) => (
            <li key={tr(p.title, "pt")} className="edu-project" data-reveal>
              <p className="label">{p.meta[locale]}</p>
              <h4 className="edu-project-title">{tr(p.title, locale)}</h4>
              <p className="edu-project-body">{p.body[locale]}</p>
              <ul className="more-stack" aria-label="Stack">
                {p.stack.map((s) => (
                  <li key={s} className="tag">
                    {s}
                  </li>
                ))}
              </ul>
              {p.repo ? (
                <p className="more-links">
                  <a href={p.repo} target="_blank" rel="noopener noreferrer" className="link-u">
                    {t.work.repo} ↗
                  </a>
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Contact({ locale, t }: { locale: Locale; t: Dictionary }) {
  return (
    <section id="contact" className="section contact container-x" aria-labelledby="contact-title">
      <div className="contact-card">
        <p className="label">
          <span className="text-signal">05</span> · {t.contact.label}
        </p>
        <h2 id="contact-title" className="contact-title">
          {t.contact.title.split(/(e-mail|email)/).map((part, i) =>
            part === "e-mail" || part === "email" ? (
              <span key={i} className="nowrap">
                {part}
              </span>
            ) : (
              part
            ),
          )}
        </h2>
        <p className="contact-sub">{t.contact.sub}</p>
        <div className="contact-actions">
          <CopyEmail email={site.email} copyLabel={t.contact.copy} copiedLabel={t.contact.copied} />
          <Button asChild variant="inverse" size="lg">
            <a href={`mailto:${site.email}`}>
            {t.contact.write}
            <svg
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              aria-hidden="true"
            >
              <path d="M4 12L12 4M6 4h6v6" />
            </svg>
          </a>
          </Button>
        </div>
        <p className="contact-else">
          <span className="label">{t.contact.elsewhere}</span>
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link-u">
            LinkedIn ↗
          </a>
          <a href={site.github} target="_blank" rel="noopener noreferrer" className="link-u">
            GitHub ↗
          </a>
          <a href={href(locale, "/cv")} className="link-u">
            {t.nav.cv}
          </a>
        </p>
      </div>
    </section>
  );
}
