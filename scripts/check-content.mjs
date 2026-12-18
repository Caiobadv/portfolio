// Confere as regras de conteúdo do CLAUDE.md que dá para checar por texto.
// Uso: node scripts/check-content.mjs  (sai com código 1 se algo quebrar)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const root = new URL("..", import.meta.url).pathname;
const files = [];
(function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.(tsx?|css|mjs|md|txt)$/.test(name)) files.push(p);
  }
})(join(root, "src"));

const problems = [];
const rel = (p) => p.replace(root, "");

// 1. nada de travessão nem clichê
const BANNED = [
  [/—/, "travessão (use vírgula, dois-pontos, ponto ou ·)"],
  [/apaixonad[oa] por tecnologia|passionate about technology/i, "clichê"],
  [/transformando ideias em realidade|turning ideas into reality/i, "clichê"],
  [/movido a desafios|driven by challenges/i, "clichê"],
];
for (const f of files) {
  readFileSync(f, "utf8")
    .split("\n")
    .forEach((line, i) => {
      for (const [re, why] of BANNED) if (re.test(line)) problems.push(`${rel(f)}:${i + 1} ${why}`);
      // 2. link externo sempre com noopener noreferrer
      if (/target="_blank"/.test(line) && !/rel="noopener noreferrer"/.test(line))
        problems.push(`${rel(f)}:${i + 1} target="_blank" sem rel="noopener noreferrer" na mesma linha`);
    });
}

// 2b. "cofundador"/"co-founder" só para o Esquadro: a palavra precisa estar no bloco do case
//     esquadro ou ter "Esquadro" a até 3 linhas de distância
for (const f of files) {
  const lines = readFileSync(f, "utf8").split("\n");
  let currentSlug = null;
  lines.forEach((line, i) => {
    const slug = line.match(/^\s{4}slug: "([a-z0-9-]+)"/);
    if (slug) currentSlug = slug[1];
    if (!/fundador|founder/i.test(line)) return;
    const near = lines.slice(Math.max(0, i - 3), i + 4).join(" ");
    if (currentSlug === "esquadro" || /Esquadro/.test(near)) return;
    problems.push(`${rel(f)}:${i + 1} "fundador/founder" fora do contexto do Esquadro`);
  });
}

// 3. slugs.ts e cases.ts na mesma ordem
const slugsSrc = readFileSync(join(root, "src/content/slugs.ts"), "utf8");
const casesSrc = readFileSync(join(root, "src/content/cases.ts"), "utf8");
const listed = [...slugsSrc.matchAll(/^\s*"([a-z0-9-]+)",?$/gm)].map((m) => m[1]);
const declared = [...casesSrc.matchAll(/^\s{4}slug: "([a-z0-9-]+)"/gm)].map((m) => m[1]);
if (listed.join() !== declared.join())
  problems.push(`slugs.ts (${listed.join(", ")}) e cases.ts (${declared.join(", ")}) fora de sincronia`);

// 4. todo número (Metric) tem fonte: cada `value: "` precisa de um `source:` antes do próximo
let open = null;
casesSrc.split("\n").forEach((line, i) => {
  if (/^\s+value: "/.test(line)) {
    if (open) problems.push(`src/content/cases.ts:${open} número sem source`);
    open = i + 1;
  }
  if (/^\s+source: "/.test(line)) open = null;
});
if (open) problems.push(`src/content/cases.ts:${open} número sem source`);

// 5. dicionário PT e EN com as mesmas chaves
const dict = readFileSync(join(root, "src/i18n/dictionary.ts"), "utf8");
const keys = (block) => [...block.matchAll(/^\s+([a-zA-Z]+):/gm)].map((m) => m[1]).join(",");
const [ptBlock, enBlock] = [dict.split("const en")[0].split("const pt")[1], dict.split("const en")[1]];
if (ptBlock && enBlock && keys(ptBlock) !== keys(enBlock.split("export")[0]))
  problems.push("dictionary.ts: PT e EN não têm as mesmas chaves na mesma ordem");

if (problems.length) {
  console.error(`Regras de conteúdo quebradas (${problems.length}):\n` + problems.map((p) => `  ${p}`).join("\n"));
  process.exit(1);
}
console.log(`Conteúdo ok: ${files.length} arquivos, ${declared.length} cases.`);
