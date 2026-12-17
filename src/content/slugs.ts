/**
 * Slugs dos cases, na ordem em que aparecem. Fica separado de cases.ts para o
 * next.config.ts importar sem puxar as imagens. Mantenha em sincronia com cases.ts.
 */
export const caseSlugs = [
  "esquadro",
  "pms-halugo",
  "halugo-concierge",
  "vitrine",
  "cloudin-ia",
  "tcc-inflacao-veiculos",
] as const;

export type CaseSlug = (typeof caseSlugs)[number];
