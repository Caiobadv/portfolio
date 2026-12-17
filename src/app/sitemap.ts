import type { MetadataRoute } from "next";
import { absolute, absoluteCase } from "@/i18n/config";
import { cases } from "@/content/cases";
import { CONTENT_UPDATED } from "@/lib/site";

/** Cada página aparece nos dois idiomas, com as alternâncias hreflang. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date(CONTENT_UPDATED);
  const page = (path: string, priority: number): MetadataRoute.Sitemap => {
    const languages = { "pt-BR": absolute("pt", path), en: absolute("en", path) };
    return [
      { url: absolute("pt", path), lastModified, priority, alternates: { languages } },
      { url: absolute("en", path), lastModified, priority: priority * 0.9, alternates: { languages } },
    ];
  };
  const casePages = cases.flatMap((c): MetadataRoute.Sitemap => {
    const languages = { "pt-BR": absoluteCase("pt", c.slug), en: absoluteCase("en", c.slug) };
    return [
      { url: absoluteCase("pt", c.slug), lastModified, priority: 0.8, alternates: { languages } },
      { url: absoluteCase("en", c.slug), lastModified, priority: 0.7, alternates: { languages } },
    ];
  });
  return [...page("/", 1), ...casePages, ...page("/cv", 0.5)];
}
