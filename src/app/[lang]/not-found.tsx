import { lang } from "next/root-params";
import { caseHref, defaultLocale, hasLocale, href } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { cases } from "@/content/cases";

/**
 * 404 dentro de um idioma (ex.: slug de case que não existe).
 * Links simples (<a>) de propósito: com <Link>, o roteador aprende a partir desta URL
 * que /projetos/* é o catch-all e erra o prefetch dos cases de verdade.
 */
export default async function NotFound() {
  const raw = await lang();
  const l = hasLocale(raw) ? raw : defaultLocale;
  const t = getDictionary(l);
  return (
    <main className="container-x nf">
      <p className="label nf-query" aria-hidden="true">
        <span className="text-signal">{t.hero.query}</span> · k=8 · 0 {l === "pt" ? "vizinhos" : "neighbors"}
      </p>
      <h1 className="nf-title">{t.notFound.title}</h1>
      <p className="nf-body">{t.notFound.body}</p>
      <ul className="nf-list">
        {cases.map((c) => (
          <li key={c.slug}>
            <a href={caseHref(l, c.slug)} className="nf-link" style={{ ["--tint" as string]: c.tint }}>
              <span aria-hidden="true" className="cf-dot" />
              {c.title[l]}
              <span className="label">{c.org}</span>
            </a>
          </li>
        ))}
      </ul>
      <a href={href(l, "/")} className="btn-signal nf-cta">
        {t.notFound.cta}
      </a>
    </main>
  );
}
