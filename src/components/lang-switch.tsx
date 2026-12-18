"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { caseSlugs } from "@/content/slugs";

/**
 * Mapeia a URL atual para o outro idioma: /projetos/x <-> /en/projects/x, /cv <-> /en/cv.
 * O usePathname devolve o caminho interno nas páginas reescritas (/pt/work/x), então
 * primeiro tira o idioma e normaliza o segmento do case. Caminho desconhecido vai para o início.
 */
export function otherLocalePath(pathname: string, locale: Locale) {
  const rest = (pathname.replace(/^\/(pt|en)(?=\/|$)/, "") || "/").replace(/^\/(work|projetos|projects)\//, "\u0000/");
  // página que não existe (404): o equivalente no outro idioma também não existe, então vai para o início
  const known = rest === "/" || rest === "/cv" || caseSlugs.some((slug) => rest === `\u0000/${slug}`);
  if (!known) return locale === "en" ? "/" : "/en";
  if (locale === "en") return rest.replace("\u0000/", "/projetos/");
  const en = rest.replace("\u0000/", "/projects/");
  return en === "/" ? "/en" : `/en${en}`;
}

/** Seção visível agora (para trocar de idioma sem voltar ao topo). Os ids são iguais nos dois idiomas. */
function currentSection(): string | null {
  if (window.scrollY < 200) return null;
  let id: string | null = null;
  for (const el of document.querySelectorAll<HTMLElement>("main section[id], main h2[id]")) {
    if (el.getBoundingClientRect().top <= window.innerHeight * 0.35) id = el.id;
  }
  return id;
}

export function LangSwitch({ locale, label, short }: { locale: Locale; label: string; short: string }) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const target = otherLocalePath(pathname, locale);
  return (
    <Link
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        const id = currentSection();
        if (!id) return;
        e.preventDefault();
        router.push(`${target}#${id}`);
      }}
      // sem prefetch: numa 404 o outro idioma também é 404, e o prefetch dela entrava em loop
      prefetch={false}
      href={target}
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
