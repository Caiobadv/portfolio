#!/usr/bin/env node
/**
 * Gera os PDFs do currículo (PT e EN) a partir da página /cv, com texto selecionável.
 * Recrutador e sistema de triagem (Gupy, ATS) leem o texto do PDF, então ele sai do HTML, não de imagem.
 *
 * Uso (com o build de produção no ar):
 *   npm run build && npx next start -p 3100 &
 *   node scripts/cv-pdf.mjs http://localhost:3100
 *
 * Saída: public/caio-barreto-curriculo.pdf e public/caio-barreto-resume.pdf.
 * Rode de novo sempre que mudar cases.ts, profile.ts ou o dicionário do CV.
 */
import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:3100";
const targets = [
  { path: "/cv", out: "public/caio-barreto-curriculo.pdf" },
  { path: "/en/cv", out: "public/caio-barreto-resume.pdf" },
];

const browser = await chromium.launch({ channel: process.env.CI ? undefined : "chrome" });
for (const t of targets) {
  const page = await browser.newPage();
  await page.goto(base + t.path, { waitUntil: "networkidle" });
  await page.emulateMedia({ media: "print" });
  await page.pdf({ path: t.out, format: "A4", printBackground: true, preferCSSPageSize: true, tagged: true, outline: true });
  console.log("ok", t.out);
  await page.close();
}
await browser.close();
