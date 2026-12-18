import type { Architecture, ArchitectureNode } from "@/content/types";

/**
 * Nós do diagrama na ordem em que o fluxo passa por eles: as arestas por passo (na ordem em que
 * estão escritas), origem antes de destino. Usado onde o diagrama vira texto (celular).
 */
export function flowOrder(a: Architecture): ArchitectureNode[] {
  const byId = new Map(a.nodes.map((n) => [n.id, n]));
  const ids = new Set<string>();
  // sort é estável: dentro do mesmo passo vale a ordem das arestas
  for (const e of [...a.edges].sort((x, y) => (x.step ?? 99) - (y.step ?? 99))) {
    ids.add(e.from);
    ids.add(e.to);
  }
  for (const n of a.nodes) ids.add(n.id);
  return [...ids].flatMap((id) => byId.get(id) ?? []);
}
