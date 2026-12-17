import type { MetadataRoute } from "next";
import { SITE_URL } from "@/i18n/config";

/**
 * Portfólio público: tudo liberado, inclusive para buscadores de IA,
 * porque o objetivo é ser encontrado. O resumo para LLMs fica em /llms.txt.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
