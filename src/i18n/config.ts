export const locales = ["pt", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "pt";

export const hasLocale = (value: string): value is Locale =>
  (locales as readonly string[]).includes(value);

/** Texto bilíngue. Todo conteúdo do site passa por aqui. */
export type L<T = string> = Record<Locale, T>;

export const htmlLang: Record<Locale, string> = { pt: "pt-BR", en: "en" };
export const ogLocale: Record<Locale, string> = { pt: "pt_BR", en: "en_US" };

export const SITE_URL = "https://caiobarreto.com.br";

/** Caminho público (PT sem prefixo, EN com /en). */
export function href(locale: Locale, path = "/"): string {
  const clean = path === "/" ? "" : path;
  return locale === defaultLocale ? clean || "/" : `/en${clean}`;
}

/** URL pública de um case, com slug de seção localizado. */
export function caseHref(locale: Locale, slug: string): string {
  return locale === "pt" ? `/projetos/${slug}` : `/en/projects/${slug}`;
}

export function absoluteCase(locale: Locale, slug: string): string {
  return `${SITE_URL}${caseHref(locale, slug)}`;
}

export function absolute(locale: Locale, path = "/"): string {
  const p = href(locale, path);
  return `${SITE_URL}${p === "/" ? "" : p}` || SITE_URL;
}

/** Resolve um texto que pode ser igual nos dois idiomas (string) ou bilíngue (L). */
export function tr(value: string | L, locale: Locale): string {
  return typeof value === "string" ? value : value[locale];
}
