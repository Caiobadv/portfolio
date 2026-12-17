import type { Metadata, Viewport } from "next";
import { Geist_Mono, Mona_Sans } from "next/font/google";
import { lang } from "next/root-params";
import { notFound } from "next/navigation";
import { absolute, hasLocale, htmlLang, locales, ogLocale, SITE_URL } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { CommandMenu } from "@/components/command-menu";
import { cases } from "@/content/cases";
import { site } from "@/lib/site";
import "../globals.css";

const mona = Mona_Sans({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-mona",
  display: "swap",
});

const mono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

export async function generateStaticParams() {
  return locales.map((l) => ({ lang: l }));
}

export const viewport: Viewport = {
  themeColor: "#0f0d0c",
  colorScheme: "dark",
};

export async function generateMetadata(): Promise<Metadata> {
  const l = await lang();
  if (!hasLocale(l)) return {};
  const t = getDictionary(l);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: `%s · ${site.name}` },
    description: t.meta.description,
    applicationName: site.name,
    authors: [{ name: site.fullName, url: SITE_URL }],
    alternates: {
      canonical: absolute(l, "/"),
      languages: { "pt-BR": absolute("pt", "/"), en: absolute("en", "/"), "x-default": absolute("pt", "/") },
    },
    openGraph: {
      type: "website",
      siteName: site.name,
      locale: ogLocale[l],
      alternateLocale: l === "pt" ? ["en_US"] : ["pt_BR"],
      url: absolute(l, "/"),
      title: t.meta.title,
      description: t.meta.description,
    },
    twitter: { card: "summary_large_image", title: t.meta.title, description: t.meta.description },
    formatDetection: { email: false, telephone: false, address: false },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  // Idioma inválido não deveria chegar aqui (a rewrite afterFiles manda para /pt/...).
  // Se chegar (ex.: /EN/x, porque rewrites ignoram maiúsculas), o 404 padrão resolve.
  const l = await lang();
  if (!hasLocale(l)) notFound();
  const t = getDictionary(l);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: site.fullName,
    alternateName: site.name,
    url: SITE_URL,
    jobTitle: l === "pt" ? "Engenheiro de software" : "Software engineer",
    address: { "@type": "PostalAddress", addressLocality: "Recife", addressCountry: "BR" },
    sameAs: [site.github, site.linkedin],
    alumniOf: { "@type": "CollegeOrUniversity", name: "CESAR School" },
  };

  return (
    <html lang={htmlLang[l]} className={`${mona.variable} ${mono.variable}`}>
      <body>
        <a href="#conteudo" className="skip-link">
          {t.skip}
        </a>
        <SiteHeader locale={l} t={t} />
        <div id="conteudo">{children}</div>
        <SiteFooter locale={l} t={t} />
        <CommandMenu
          locale={l}
          t={t}
          cases={cases.map((c) => ({ slug: c.slug, title: c.title[l], short: c.short }))}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </body>
    </html>
  );
}
