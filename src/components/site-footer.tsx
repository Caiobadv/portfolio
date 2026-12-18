import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionary";
import { CONTENT_UPDATED, site } from "@/lib/site";
import { htmlLang } from "@/i18n/config";

export function SiteFooter({ locale, t }: { locale: Locale; t: Dictionary }) {
  return (
    <footer className="no-print border-t border-line">
      <div className="container-x flex flex-col gap-6 py-10 sm:flex-row sm:items-end sm:justify-between">
        <div className="space-y-2">
          <p className="label">© 2026 {site.fullName}</p>
          <p className="label max-w-[40ch] normal-case tracking-normal">{t.footer.built}</p>
          <p className="label normal-case tracking-normal">
            {t.footer.updated}{" "}
            <time dateTime={CONTENT_UPDATED}>
              {new Intl.DateTimeFormat(htmlLang[locale], { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(
                new Date(CONTENT_UPDATED),
              )}
            </time>
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-fg-2">
          <li>
            <a className="link-u hover:text-fg" href={site.github} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          </li>
          <li>
            <a className="link-u hover:text-fg" href={site.linkedin} target="_blank" rel="noopener noreferrer">
              LinkedIn ↗
            </a>
          </li>
          <li>
            <a className="link-u hover:text-fg" href={site.repo} target="_blank" rel="noopener noreferrer">
              {t.footer.source} ↗
            </a>
          </li>
          <li>
            <a className="link-u hover:text-fg" href="#conteudo" lang={locale === "pt" ? "pt-BR" : "en"}>
              {t.footer.top} ↑
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
