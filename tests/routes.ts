import { caseSlugs } from "../src/content/slugs";

/** Todas as páginas públicas, nos dois idiomas. */
export const pages = [
  "/",
  "/en",
  "/cv",
  "/en/cv",
  ...caseSlugs.flatMap((s) => [`/projetos/${s}`, `/en/projects/${s}`]),
];

/** Desliga a revelação por scroll para medir o estado final (contraste, layout). */
export const revealAll =
  "[data-reveal]{animation:none!important;opacity:1!important;translate:none!important;scale:none!important;filter:none!important}";
