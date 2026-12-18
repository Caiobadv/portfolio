import type { NextConfig } from "next";
import { caseSlugs } from "./src/content/slugs";

const SLUG = `:slug(${caseSlugs.join("|")})`;

/**
 * Roteamento de idioma:
 * - PT (padrão) vive na raiz: /, /projetos/<slug>, /cv
 * - EN vive em /en: /en, /en/projects/<slug>, /en/cv
 * Internamente tudo é app/[lang]/...; as rewrites mascaram o /pt.
 */
const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Cabeçalhos de segurança básicos (o HSTS a Vercel já põe no domínio próprio).
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      { source: "/pt", destination: "/", permanent: true },
      { source: "/pt/work/:slug", destination: "/projetos/:slug", permanent: true },
      { source: "/pt/cv", destination: "/cv", permanent: true },
      { source: "/work/:slug", destination: "/projetos/:slug", permanent: true },
      { source: "/en/work/:slug", destination: "/en/projects/:slug", permanent: true },
      { source: "/en/projetos/:slug", destination: "/en/projects/:slug", permanent: true },
      { source: "/projects/:slug", destination: "/projetos/:slug", permanent: true },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/pt" },
        { source: `/projetos/${SLUG}`, destination: "/pt/work/:slug" },
        { source: "/cv", destination: "/pt/cv" },
        { source: `/en/projects/${SLUG}`, destination: "/en/work/:slug" },
      ],
      afterFiles: [
        // Primeiro segmento que não é idioma (ex.: /qualquer, /projetos/slug-errado) vai para
        // dentro de /pt e cai no catch-all, que responde 404 com o site em volta.
        // Sem isso o layout raiz renderiza com lang inválido e o roteador entra em loop de prefetch.
        { source: "/:first((?!(?:pt|en)(?:/|$))[^/]+)/:rest*", destination: "/pt/:first/:rest*" },
      ],
      fallback: [],
    };
  },
};

export default nextConfig;
