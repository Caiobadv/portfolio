import { absolute, absoluteCase, tr } from "@/i18n/config";
import { cases, localizeNumber } from "@/content/cases";
import { education, experience, sideProjects } from "@/content/profile";
import { site } from "@/lib/site";

/** Resumo em texto puro para LLMs (https://llmstxt.org), gerado do mesmo conteúdo do site. */
export function GET() {
  const lines: string[] = [
    `# ${site.fullName}`,
    "",
    "> Software engineer in Recife, Brazil. Co-founder of Esquadro (a maintenance management system adapted to each customer) and tech lead at Kinid Tech. Python, FastAPI, PostgreSQL, React, Next.js and AWS.",
    "",
    "Portfolio in Portuguese (default) and English. Every number on the site comes from code, git history or project documents.",
    "",
    "## Case studies",
    "",
    ...cases.flatMap((c) => [
      `- [${c.title.en}](${absoluteCase("en", c.slug)}): ${c.tagline.en} (${c.org}, ${c.year}). ` +
        c.highlights.map((h) => `${localizeNumber(h.value, "en")} ${h.label.en}`).join("; ") +
        `. Portuguese: ${absoluteCase("pt", c.slug)}`,
    ]),
    "",
    "## Experience",
    "",
    ...experience.map((e) => `- ${e.org}, ${e.role.en} (${e.period.en}): ${e.body.en}`),
    "",
    "## Education",
    "",
    `- ${education.school}, ${education.degree.en} (${education.period}). ${education.note.en}`,
    ...education.roles.map((r) => `- ${r.title.en} (${r.period}): ${r.body.en}`),
    ...education.projects.map((p) => `- ${tr(p.title, "en")} (${p.meta.en}): ${p.body.en}`),
    "",
    "## Other projects",
    "",
    ...sideProjects.map((p) => `- ${tr(p.title, "en")} (${p.kind.en}, ${p.year}): ${p.blurb.en}`),
    "",
    "## Links",
    "",
    `- [Home (English)](${absolute("en", "/")})`,
    `- [Résumé](${absolute("en", "/cv")})`,
    `- [GitHub](${site.github})`,
    `- [LinkedIn](${site.linkedin})`,
    `- Email: ${site.email}`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}
