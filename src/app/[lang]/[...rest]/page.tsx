import { notFound } from "next/navigation";

/** Qualquer caminho que não existe dentro de um idioma cai no not-found localizado. */
export default function CatchAll() {
  notFound();
}

/** Sem casca compartilhada: só existe para devolver o 404. */
export const instant = false;
