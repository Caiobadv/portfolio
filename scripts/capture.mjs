#!/usr/bin/env node
/**
 * Captura screenshots reais dos projetos para os case studies.
 *
 * Uso:
 *   node scripts/capture.mjs                 # todos os alvos de scripts/shots.json
 *   node scripts/capture.mjs cloudin-chat    # só um alvo (pelo id)
 *
 * Cada alvo em scripts/shots.json (arquivo local, fora do git se apontar para ambiente privado):
 *   { "id": "cloudin-chat", "url": "http://localhost:3000/...", "out": "work/cloudin/chat.webp",
 *     "width": 1440, "height": 900, "fullPage": false, "wait": 1200, "scheme": "dark",
 *     "hide": [".cookie-banner"], "click": ["button.start"] }
 *
 * Saída: src/assets/<out>, em WebP q90 a 2x. Importe o arquivo em src/content
 * (import estático): o next/image calcula tamanho, blur e formatos.
 * Use só dados de demonstração nos prints.
 * Usa o Google Chrome instalado (channel "chrome"), sem baixar browsers.
 */
import { chromium } from "playwright";
import sharp from "sharp";
import { readFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const shots = JSON.parse(
  await readFile(join(root, "scripts/shots.json"), "utf8").catch(() => {
    console.error("crie scripts/shots.json com a lista de alvos (veja o comentário no topo)");
    process.exit(1);
  }),
);
const only = process.argv[2];
const targets = only ? shots.filter((s) => s.id === only) : shots;

if (!targets.length) {
  console.error(only ? `alvo "${only}" não existe em shots.json` : "shots.json vazio");
  process.exit(1);
}

const browser = await chromium.launch({ channel: "chrome" });

for (const s of targets) {
  const context = await browser.newContext({
    viewport: { width: s.width ?? 1440, height: s.height ?? 900 },
    deviceScaleFactor: s.dpr ?? 2,
    colorScheme: s.scheme ?? "dark",
    locale: s.locale ?? "pt-BR",
    isMobile: s.mobile ?? false,
    hasTouch: s.mobile ?? false,
  });
  const page = await context.newPage();
  try {
    await page.goto(s.url, { waitUntil: "networkidle", timeout: 60_000 });
    for (const sel of s.click ?? []) {
      await page.click(sel);
      await page.waitForTimeout(400);
    }
    for (const step of s.type ?? []) {
      await page.fill(step.selector, step.text);
      if (step.enter) await page.keyboard.press("Enter");
      await page.waitForTimeout(step.wait ?? 400);
    }
    if (s.hide?.length) {
      await page.addStyleTag({
        content: s.hide.map((h) => `${h}{visibility:hidden!important}`).join("\n"),
      });
    }
    if (s.scrollTo) await page.evaluate((y) => window.scrollTo(0, y), s.scrollTo);
    await page.waitForTimeout(s.wait ?? 1200);

    const buf = await page.screenshot({
      fullPage: s.fullPage ?? false,
      clip: s.clip,
      animations: "disabled",
    });
    const out = join(root, "src/assets", s.out);
    await mkdir(dirname(out), { recursive: true });
    await sharp(buf).webp({ quality: 90 }).toFile(out);
    console.log(`ok  ${s.id} -> src/assets/${s.out}`);
  } catch (err) {
    console.error(`err ${s.id}: ${err.message}`);
  } finally {
    await context.close();
  }
}

await browser.close();
