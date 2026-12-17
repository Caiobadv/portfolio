/**
 * Peças compartilhadas das imagens Open Graph (next/og / Satori).
 * Satori só entende flexbox e precisa do arquivo da fonte em TTF:
 * a Mona Sans vem do Google Fonts no build, recortada só para os caracteres usados.
 * Se o download falhar, a imagem sai com a fonte padrão em vez de quebrar o build.
 */

export const OG_SIZE = { width: 1200, height: 630 };

export const og = {
  bg: "#0f0d0c",
  fg: "#f1f0ed",
  fg2: "#c1bdba",
  fg3: "#9b9795",
  line: "rgba(255,255,255,0.09)",
  signal: "#e0322a",
};

async function googleFont(text: string, weight: number, wdth: number): Promise<ArrayBuffer | null> {
  "use cache";
  try {
    const family = wdth === 100 ? `Mona+Sans:wght@${weight}` : `Mona+Sans:wdth,wght@${wdth},${weight}`;
    const css = await (
      await fetch(`https://fonts.googleapis.com/css2?family=${family}&text=${encodeURIComponent(text)}`)
    ).text();
    // a API devolve um @font-face por largura; pega o que não é "normal" quando pedimos outra largura
    const faces = css.split("@font-face").filter((f) => f.includes("src:"));
    const face = (wdth === 100 ? faces[0] : faces.find((f) => !/font-stretch:\s*normal/.test(f))) ?? faces[0];
    const url = face?.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
    if (!url) return null;
    const res = await fetch(url);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export async function ogFonts(display: string, body: string) {
  // rótulos usam textTransform: uppercase, então o recorte precisa das maiúsculas também
  body = `${body}${body.toUpperCase()} ·0123456789`;
  const [wide, regular, medium] = await Promise.all([
    googleFont(display, 600, 112),
    googleFont(body, 400, 100),
    googleFont(body, 500, 100),
  ]);
  const fonts: { name: string; data: ArrayBuffer; weight: 400 | 500 | 600; style: "normal" }[] = [];
  if (wide) fonts.push({ name: "MonaWide", data: wide, weight: 600, style: "normal" });
  if (regular) fonts.push({ name: "Mona", data: regular, weight: 400, style: "normal" });
  if (medium) fonts.push({ name: "Mona", data: medium, weight: 500, style: "normal" });
  return fonts;
}

/** PRNG determinístico: a mesma nuvem de pontos em todo build. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Pontos em nuvens gaussianas, ecoando o campo vetorial da home. */
export function cloud(
  clusters: { x: number; y: number; r: number; color: string; n: number }[],
  seed = 7,
) {
  const rand = rng(seed);
  const gauss = () => {
    const u = Math.max(rand(), 1e-6);
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rand());
  };
  return clusters.flatMap((c, ci) =>
    Array.from({ length: c.n }, (_, i) => {
      const size = 2 + rand() * 4;
      return {
        key: `${ci}-${i}`,
        left: c.x + gauss() * c.r,
        top: c.y + gauss() * c.r * 0.75,
        size,
        color: c.color,
        opacity: 0.25 + rand() * 0.7,
      };
    }),
  );
}

export function Dots({ points }: { points: ReturnType<typeof cloud> }) {
  return (
    <>
      {points.map((p) => (
        <div
          key={p.key}
          style={{
            position: "absolute",
            left: p.left,
            top: p.top,
            width: p.size,
            height: p.size,
            borderRadius: 99,
            background: p.color,
            opacity: p.opacity,
          }}
        />
      ))}
    </>
  );
}

export function Brand({ right }: { right?: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        fontFamily: "Mona",
        fontWeight: 500,
        fontSize: 20,
        letterSpacing: 2,
        textTransform: "uppercase",
        color: og.fg3,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 14, color: og.fg }}>
        <div style={{ width: 12, height: 12, borderRadius: 99, background: og.signal, boxShadow: `0 0 18px ${og.signal}` }} />
        caiobarreto.com.br
      </div>
      {right ? <div style={{ display: "flex" }}>{right}</div> : null}
    </div>
  );
}
