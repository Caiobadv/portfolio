import { ImageResponse } from "next/og";
import { hasLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionary";
import { Brand, cloud, Dots, og, ogFonts, OG_SIZE } from "@/lib/og";

export const alt = "Caio Barreto · Software engineer";
export const size = OG_SIZE;
export const contentType = "image/png";

const POINTS = cloud([
  { x: 900, y: 222, r: 58, color: "#f46f64", n: 80 },
  { x: 1060, y: 260, r: 38, color: "#e9b276", n: 46 },
  { x: 745, y: 196, r: 34, color: "#e9daae", n: 38 },
  { x: 610, y: 260, r: 30, color: "#99d8b6", n: 30 },
  { x: 985, y: 170, r: 26, color: "#88cada", n: 24 },
  { x: 1125, y: 188, r: 22, color: "#b4a7df", n: 20 },
]);

export default async function Image({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  const l = hasLocale(lang) ? lang : "pt";
  const t = getDictionary(l);
  const fonts = await ogFonts("CaioBarreto", `caiobarreto.com.br${t.hero.lede}${t.hero.kicker}`);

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
          color: og.fg,
          fontFamily: "Mona",
        }}
      >
        <Dots points={POINTS} />
        <Brand right={t.hero.kicker} />
        <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", width: "100%" }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "MonaWide",
              fontWeight: 600,
              fontSize: 156,
              lineHeight: 0.9,
              letterSpacing: -6,
            }}
          >
            <span>Caio</span>
            <span style={{ color: og.fg2 }}>Barreto</span>
          </div>
          <div style={{ display: "flex", width: 430, fontSize: 27, lineHeight: 1.35, color: og.fg2, paddingBottom: 8 }}>
            {t.hero.lede}
          </div>
        </div>
      </div>
    ),
    { ...size, fonts },
  );
}
