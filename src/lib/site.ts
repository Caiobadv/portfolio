/** Dados de contato e links públicos (os mesmos que já estavam publicados no site anterior). */
export const site = {
  name: "Caio Barreto",
  fullName: "Caio Barreto de Albuquerque",
  email: "caiobarretodv@hotmail.com",
  github: "https://github.com/Caiobadv",
  linkedin: "https://www.linkedin.com/in/caio-barreto-252a7727b/",
  repo: "https://github.com/Caiobadv/portfolio",
  city: "Recife",
  timeZone: "America/Recife",
} as const;

/** Data da última revisão do conteúdo (sitemap). Atualize ao mexer em cases ou perfil. */
export const CONTENT_UPDATED = "2026-12-18";

/** PDFs do currículo em public/ (gerados por `npm run cv:pdf` a partir da página /cv). */
export const CV_PDF = { pt: "/caio-barreto-curriculo.pdf", en: "/caio-barreto-resume.pdf" } as const;
