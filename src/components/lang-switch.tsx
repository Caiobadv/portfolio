"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";

/** Mapeia a URL atual para o outro idioma: /projetos/x <-> /en/projects/x, /cv <-> /en/cv */
export function otherLocalePath(pathname: string, locale: Locale) {
  if (locale === "en") {
    const rest = pathname.replace(/^\/en(?=\/|$)/, "") || "/";
    return rest.replace(/^\/projects\//, "/projetos/");
  }
  if (pathname === "/") return "/en";
  return `/en${pathname.replace(/^\/projetos\//, "/projects/")}`;
}

export function LangSwitch({ locale, label, short }: { locale: Locale; label: string; short: string }) {
  const pathname = usePathname() || "/";
  return (
    <Link
      href={otherLocalePath(pathname, locale)}
      hrefLang={locale === "pt" ? "en" : "pt-BR"}
      lang={locale === "pt" ? "en" : "pt-BR"}
      title={label}
      className="label grid h-8 min-w-8 place-items-center rounded-full border border-line-2 px-2.5 text-fg-2 transition-colors duration-200 hover:border-fg-3 hover:text-fg"
    >
      {short}
      <span className="sr-only"> · {label}</span>
    </Link>
  );
}
