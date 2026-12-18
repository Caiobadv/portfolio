import type { StaticImageData } from "next/image";
import type { L } from "@/i18n/config";
import type { CaseSlug } from "./slugs";

export type Shot = {
  /** import estático (next/image calcula tamanho e blur) */
  src: StaticImageData;
  alt: L;
  caption?: L;
  /** moldura em que a imagem aparece */
  frame?: "browser" | "phone" | "bare";
  /** url exibida na barra do browser (só cosmético) */
  url?: string;
};

export type Metric = {
  value: string;
  label: L;
  /** de onde veio o número (arquivo, repo). Nunca número sem fonte. */
  source: string;
};

export type Decision = { title: L; body: L };

export type ArchitectureNode = {
  id: string;
  label: L;
  sub?: L;
  /** coluna e linha no grid do diagrama */
  col: number;
  row: number;
  kind?: "client" | "service" | "store" | "model" | "guard";
};

export type ArchitectureEdge = {
  from: string;
  to: string;
  label?: L;
  /** ordem do passo na animação do fluxo */
  step?: number;
};

export type Architecture = {
  caption: L;
  nodes: ArchitectureNode[];
  edges: ArchitectureEdge[];
  /** narração dos passos (sincronizada com step das arestas) */
  steps: L[];
};

export type CaseStudy = {
  slug: CaseSlug;
  /** rótulo curto (cluster do campo vetorial, índice) */
  short: string | L;
  /** tipo de trabalho em poucas palavras (índice do hero): ajuda quem procura backend, IA ou produto */
  kind: L;
  /** organização onde o trabalho aconteceu */
  org: string;
  title: L;
  tagline: L;
  year: string;
  role: L;
  context: L;
  status: L;
  stack: string[];
  links?: { label: L; href: string }[];
  cover?: Shot;
  /** print de celular sobreposto à capa (só no cartão de destaque) */
  coverPhone?: Shot;
  /** onde o produto roda, por setor (só no cartão de destaque) */
  sectors?: { name: L; state: L; live: boolean }[];
  /** cor do cluster/acento do case (hex, usado no WebGL e no CSS) */
  tint: string;
  /** números que aparecem no card da home (2 ou 3) */
  highlights: Metric[];
  summary: L;
  problem: L;
  decisions: Decision[];
  architecture?: Architecture;
  gallery?: Shot[];
  result: L;
  /** o que eu faria diferente / o que ainda falta */
  next?: L;
  /** rótulo do bloco "next" quando ele não conta o que falta (padrão: "O que falta") */
  nextLabel?: L;
  metrics?: Metric[];
  /** fontes dos fatos (para auditoria; não aparece no site) */
  sources: string[];
};

export type SideProject = {
  slug: string;
  title: string | L;
  kind: L;
  year: string;
  blurb: L;
  stack: string[];
  href?: string;
  repo?: string;
  shot?: Shot;
  sources: string[];
};

export type ExperienceItem = {
  org: string;
  href?: string;
  role: L;
  period: L;
  body: L;
  tags?: string[];
};
