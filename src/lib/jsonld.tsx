import { absolute, absoluteCase, htmlLang, SITE_URL, type Locale } from "@/i18n/config";
import type { CaseStudy } from "@/content/types";
import { site, CONTENT_UPDATED } from "./site";

/** Identificador estável da pessoa: as outras entidades apontam para ele. */
const PERSON_ID = `${SITE_URL}/#person`;

/** A pessoa por trás do site (schema.org/Person). */
export function person(l: Locale) {
  return {
    "@type": "Person",
    "@id": PERSON_ID,
    name: site.fullName,
    alternateName: site.name,
    url: SITE_URL,
    jobTitle: l === "pt" ? "Engenheiro de software" : "Software engineer",
    address: { "@type": "PostalAddress", addressLocality: site.city, addressRegion: "PE", addressCountry: "BR" },
    sameAs: [site.github, site.linkedin],
    alumniOf: { "@type": "CollegeOrUniversity", name: "CESAR School", url: "https://www.cesar.school" },
    worksFor: [
      { "@type": "Organization", name: "Esquadro", url: "https://esquadro.vercel.app/site" },
      { "@type": "Organization", name: "Kinid Tech" },
    ],
    knowsLanguage: ["pt-BR", "en", "es"],
    knowsAbout: ["Python", "FastAPI", "PostgreSQL", "TypeScript", "React", "Next.js", "AWS", "LLM", "RAG"],
  };
}

/** Home e currículo: ProfilePage com a pessoa como entidade principal. */
export function profilePage(l: Locale, path: "/" | "/cv") {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absolute(l, path),
    inLanguage: htmlLang[l],
    dateModified: CONTENT_UPDATED,
    mainEntity: person(l),
  };
}

/** Página de case: um artigo do autor, mais a trilha Início › Case. */
export function caseStudy(l: Locale, c: CaseStudy) {
  const url = absoluteCase(l, c.slug);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        url,
        headline: c.title[l],
        description: c.tagline[l],
        inLanguage: htmlLang[l],
        dateModified: CONTENT_UPDATED,
        author: { "@type": "Person", "@id": PERSON_ID, name: site.fullName, url: SITE_URL },
        keywords: c.stack.join(", "),
        // a rota da imagem OG fica no caminho interno (/pt/work/...), que é o que o Next publica
        image: `${SITE_URL}/${l}/work/${c.slug}/opengraph-image`,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: absolute(l, "/") },
          { "@type": "ListItem", position: 2, name: c.title[l], item: url },
        ],
      },
    ],
  };
}

/** `<script type="application/ld+json">` com escape de `<` (o JSON vai cru dentro do HTML). */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
