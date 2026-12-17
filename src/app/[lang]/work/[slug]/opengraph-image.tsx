import { ImageResponse } from "next/og";
import { hasLocale } from "@/i18n/config";
import { cases, getCase, localizeNumber } from "@/content/cases";
import { Brand, cloud, Dots, og, ogFonts, OG_SIZE } from "@/lib/og";

export const alt = "Case study · Caio Barreto";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ lang: string; slug: string }> }) {
  const { lang, slug } = await params;
  const l = hasLocale(lang) ? lang : "pt";
  const c = getCase(slug) ?? cases[0];
  const n = String(cases.indexOf(c) + 1).padStart(2, "0");
  const kicker = `Case ${n} · ${c.org} · ${c.year}`;
  const hl = c.highlights.map((h) => ({ value: localizeNumber(h.value, l), label: h.label[l] }));
  const fonts = await ogFonts(
    c.title[l] + hl.map((h) => h.value).join(""),
    `caiobarreto.com.br${kicker}${c.tagline[l]}${hl.map((h) => h.label).join("")}`,
  );
  const points = cloud([{ x: 1080, y: 70, r: 90, color: c.tint, n: 90 }], slug.length * 13);

  return new ImageResponse(
    (
      <div
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          padding: 64,
          background: og.bg,
          backgroundImage: `radial-gradient(circle at 92% 8%, ${c.tint}33, transparent 45%)`,
          color: og.fg,
          fontFamily: "Mona",
        }}
      >
        <Dots points={points} />
        <Brand right={kicker} />
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              display: "flex",
              fontFamily: "MonaWide",
              fontWeight: 600,
              fontSize: c.title[l].length > 26 ? 84 : 112,
              lineHeight: 0.95,
              letterSpacing: -4,
              maxWidth: 1000,
            }}
          >
            {c.title[l]}
          </div>
          <div style={{ display: "flex", fontSize: 28, lineHeight: 1.35, color: og.fg2, maxWidth: 900 }}>
            {c.tagline[l]}
          </div>
        </div>
        <div style={{ display: "flex", gap: 48, borderTop: `1px solid ${og.line}`, paddingTop: 26 }}>
          {hl.map((h) => (
            <div key={h.label} style={{ display: "flex", flexDirection: "column", gap: 6, width: 330 }}>
              <span style={{ fontFamily: "MonaWide", fontWeight: 600, fontSize: 44, letterSpacing: -1.5, color: c.tint }}>
                {h.value}
              </span>
              <span style={{ fontSize: 19, lineHeight: 1.3, color: og.fg3 }}>{h.label}</span>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
