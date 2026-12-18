import type { Metadata } from "next";
import { lang } from "next/root-params";
import { caseHref, defaultLocale, hasLocale, href } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { cases } from "@/content/cases";
import { Button } from "@/components/ui/button";

/**
 * 404 dentro de um idioma (ex.: slug de case que não existe).
 * Links simples (<a>) de propósito: com <Link>, o roteador aprende a partir desta URL
 * que /projetos/* é o catch-all e erra o prefetch dos cases de verdade.
 */
export async function generateMetadata(): Promise<Metadata> {
  const raw = await lang();
  const t = getDictionary(hasLocale(raw) ? raw : defaultLocale);
  return { title: t.notFound.kicker, robots: { index: false } };
}

export default async function NotFound() {
  const raw = await lang();
  const l = hasLocale(raw) ? raw : defaultLocale;
  const t = getDictionary(l);
  return (
    <main className="container-x nf">
      <p className="label nf-query">
        <span className="text-signal">404</span> · {t.notFound.kicker}
      </p>
      <h1 className="nf-title">{t.notFound.title}</h1>
      <p className="nf-body">{t.notFound.body}</p>
      <ul className="nf-list">
        {cases.map((c) => (
          <li key={c.slug}>
            <a href={caseHref(l, c.slug)} className="nf-link" style={{ ["--tint" as string]: c.tint }}>
              <span aria-hidden="true" className="cf-dot" />
              {c.title[l]}
              {/* o Esquadro é a própria organização: no lugar de repetir o nome, "Minha empresa" */}
              <span className="label">{c.org !== c.title[l] ? c.org : t.work.flagship}</span>
            </a>
          </li>
        ))}
      </ul>
      <Button asChild size="lg" className="nf-cta">
        <a href={href(l, "/")}>{t.notFound.cta}</a>
      </Button>
    </main>
  );
}
