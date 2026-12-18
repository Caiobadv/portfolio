/**
 * Amostra a imagem que está na página (o print real ou o diagrama em SVG) numa grade de cores.
 * Cada célula vira um ponto que sai da nuvem do projeto e pousa no lugar dela.
 * Tudo é do mesmo domínio (next/image e SVG da própria página), então o canvas não fica "sujo".
 */

export type Grid = {
  cols: number;
  rows: number;
  /** RGBA por célula, linha a linha, de cima para baixo */
  rgba: Uint8ClampedArray;
};

/** Quantas colunas e linhas cabem no retângulo com células de `cell` px, sem passar de `max` pontos. */
export function gridFor(width: number, height: number, cell: number, max: number) {
  let c = cell;
  let cols = Math.max(2, Math.round(width / c));
  let rows = Math.max(2, Math.round(height / c));
  while (cols * rows > max) {
    c *= 1.1;
    cols = Math.max(2, Math.round(width / c));
    rows = Math.max(2, Math.round(height / c));
  }
  return { cols, rows };
}

function read(source: CanvasImageSource, sx: number, sy: number, sw: number, sh: number, cols: number, rows: number) {
  const canvas = document.createElement("canvas");
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return null;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, sx, sy, sw, sh, 0, 0, cols, rows);
  return ctx.getImageData(0, 0, cols, rows).data;
}

/** "50% 0%", "left top"... para frações [0, 1] (só o que o CSS do site usa). */
function position(value: string): [number, number] {
  const parts = value.split(/\s+/);
  const frac = (p: string | undefined) => {
    if (!p) return 0.5;
    if (p.endsWith("%")) return parseFloat(p) / 100;
    if (p === "left" || p === "top") return 0;
    if (p === "right" || p === "bottom") return 1;
    return 0.5;
  };
  return [frac(parts[0]), frac(parts[1])];
}

/** Amostra um <img> já carregado respeitando o object-fit (cover recorta como o navegador recorta). */
export async function sampleImage(img: HTMLImageElement, cols: number, rows: number): Promise<Grid | null> {
  if (!img.complete || !img.naturalWidth) return null;
  // O <img> do next/image tem srcset: o naturalWidth dele vem corrigido pela densidade (o arquivo de
  // 1080 px pedido para um espaço de 835 px diz ter 835), mas o drawImage do Chrome usa o bitmap de
  // verdade, e a grade pegava só o canto de cima à esquerda do print (77% dele), esticado. Uma cópia
  // sem srcset, do mesmo arquivo (já em cache), tem as mesmas dimensões nos dois lados.
  const src = new Image();
  src.src = img.currentSrc || img.src;
  try {
    await src.decode();
  } catch {
    return null;
  }
  const nw = src.naturalWidth;
  const nh = src.naturalHeight;
  const w = img.clientWidth;
  const h = img.clientHeight;
  if (!w || !h) return null;
  const style = getComputedStyle(img);
  let sx = 0;
  let sy = 0;
  let sw = nw;
  let sh = nh;
  if (style.objectFit === "cover") {
    const scale = Math.max(w / nw, h / nh);
    sw = Math.min(nw, w / scale);
    sh = Math.min(nh, h / scale);
    const [px, py] = position(style.objectPosition);
    sx = (nw - sw) * px;
    sy = (nh - sh) * py;
  }
  const rgba = read(src, sx, sy, sw, sh, cols, rows);
  return rgba ? { cols, rows, rgba } : null;
}

const SVG_PROPS = [
  "fill",
  "fill-opacity",
  "stroke",
  "stroke-width",
  "stroke-opacity",
  "stroke-dasharray",
  "opacity",
  "font-family",
  "font-size",
  "font-weight",
  "letter-spacing",
  "text-anchor",
  "dominant-baseline",
  "display",
  "visibility",
];

/** Rasteriza o SVG do diagrama copiando o estilo calculado de cada elemento (o CSS da página não vai junto). */
export async function sampleSvg(svg: SVGSVGElement, cols: number, rows: number): Promise<Grid | null> {
  const box = svg.getBoundingClientRect();
  if (box.width < 10 || box.height < 10) return null;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  const from = [svg, ...svg.querySelectorAll("*")];
  const to = [clone, ...clone.querySelectorAll("*")];
  from.forEach((el, i) => {
    const target = to[i] as SVGElement | undefined;
    if (!target) return;
    const cs = getComputedStyle(el);
    const decl = SVG_PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";");
    target.setAttribute("style", decl);
  });
  // pacotes animados: na foto ficam parados no começo do caminho, melhor sem eles
  clone.querySelectorAll("animateMotion, animate").forEach((n) => n.parentElement?.remove());
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(Math.round(box.width)));
  clone.setAttribute("height", String(Math.round(box.height)));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const rgba = read(img, 0, 0, img.naturalWidth || box.width, img.naturalHeight || box.height, cols, rows);
    return rgba ? { cols, rows, rgba } : null;
  } catch {
    return null;
  } finally {
    URL.revokeObjectURL(url);
  }
}
