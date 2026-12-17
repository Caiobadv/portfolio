# Portfólio · Caio Barreto de Albuquerque

Site bilíngue (PT na raiz, EN em `/en`) refeito do zero em dezembro de 2026. Mostra o trabalho como case studies com prints reais, diagramas de arquitetura interativos e números com fonte.

Leia também o `AGENTS.md`: este Next.js (16.5) muda APIs em relação ao que você conhece. A documentação certa está em `node_modules/next/dist/docs/`.

## Stack

- Next.js 16.5 (App Router, `cacheComponents`, `partialPrefetching`), React 19.3 (`ViewTransition`), TypeScript, Tailwind 4 (`@tailwindcss/turbopack`).
- Fontes via `next/font/google`: Mona Sans (eixo `wdth`) e Geist Mono.
- Hero em WebGL2 próprio (`src/components/field/`), sem biblioteca 3D.
- Imagens Open Graph geradas com `next/og` (`src/lib/og.tsx`).
- Use **npm** (o pnpm está quebrado nesta máquina).

```bash
npm run dev          # http://localhost:3000
npm run build
npm run lint
npx tsc --noEmit
```

## Onde fica cada coisa

- `src/content/cases.ts`: os 6 cases, na ordem da home (texto PT/EN, números, decisões, arquitetura, galeria). O primeiro (Esquadro) é o destaque: só ele tem `sectors` e `coverPhone`. `src/content/slugs.ts` repete os slugs para o `next.config.ts`; mantenha os dois em sincronia (o dev avisa se não estiverem).
- `src/content/profile.ts`: bio, experiência, formação (CESAR: monitoria, projetos de disciplina), outros projetos (Superstar Tour, Reinvent Flow, Agente de vagas), ferramentas.
- `src/i18n/dictionary.ts`: textos de interface PT/EN (precisam ter as mesmas chaves). `src/i18n/config.ts`: `href`, `caseHref`, URLs absolutas.
- `src/assets/work/<projeto>/*.webp`: prints, importados estaticamente (o next/image calcula tamanho e blur).
- `src/app/[lang]/`: home (`page.tsx`), case (`work/[slug]`), currículo para imprimir (`cv`), 404 (`not-found.tsx` + catch-all `[...rest]`), OG (`opengraph-image.tsx`).
- `src/app/`: `sitemap.ts`, `robots.ts`, `llms.txt/route.ts`, `icon.svg`, `apple-icon.tsx`.
- `src/app/globals.css`: tokens e todo o estilo dos componentes.

## Rotas e idiomas

| Público | Interno |
| --- | --- |
| `/`, `/cv` | `/pt`, `/pt/cv` |
| `/projetos/<slug>` | `/pt/work/<slug>` |
| `/en`, `/en/cv` | iguais |
| `/en/projects/<slug>` | `/en/work/<slug>` |

- As rewrites estão em `next.config.ts`; os caminhos internos redirecionam (308) para os públicos.
- O `next.config.ts` lê `slugs.ts` só ao subir: depois de criar um slug, reinicie o `npm run dev` (senão o case novo dá 404).
- A rewrite de case só casa slugs que existem, para slug errado responder 404 de verdade.
- A rewrite `afterFiles` manda qualquer primeiro segmento que não seja `pt`/`en` para dentro de `/pt`. **Não remova:** sem ela o layout raiz renderiza com idioma inválido e o roteador entra em loop de prefetch (milhares de requisições por segundo).
- O 404 usa `<a>` em vez de `<Link>` pelo mesmo motivo de prefetch.

## Regras de conteúdo (inegociáveis)

1. **Nunca inventar fatos, números ou métricas.** Todo `Metric` tem `source` (arquivo, repo, documento). Sem dado real, não entra.
2. **"Cofundador" ("co-founder") só para o Esquadro**, a pedido do Caio. Em nenhum outro lugar "founder" ou "fundador".
3. **Nunca travessão (—)** em texto nenhum. Use vírgula, dois-pontos, ponto ou "·". `grep -rn "—" src` precisa dar 0.
4. Clichês banidos: "apaixonado por tecnologia", "transformando ideias em realidade", "movido a desafios", emojis decorativos.
5. Não nomear clientes, hotéis, hóspedes nem concorrentes. Prints só com dados de demonstração. Nada de telefone.
6. O repositório é **público**: nada de segredo, `.env`, ID de conta ou nome de documento interno no código.
7. O texto em inglês é tradução fiel do português, não outra versão dos fatos.

## Design

- Rubro-negro sóbrio: preto levemente quente e o vermelho do escudo do Flamengo como acento. Tokens em OKLCH no `@theme` do `globals.css`.
  - `--color-brand` (#cc2823): preenchimentos e texto grande; texto branco em cima dá 5,4:1.
  - `--color-signal` (#f77367): vermelho claro para texto pequeno, ícones e pontos (7:1 no fundo).
  - Vermelho nunca indica erro; foco é neutro (claro). O contato é o único bloco todo vermelho, com listras pretas.
- Cada case tem uma cor (`tint` em `cases.ts`), usada no campo vetorial, nos números e nos detalhes. Os tons são separados por claridade e têm croma baixo, para não brigar com o vermelho nem confundir daltônicos.
- Tipografia fluida (`--t-*` com `clamp`), Mona Sans larga nos títulos, Geist Mono nos rótulos.
- Movimento: revelação por scroll em CSS (`animation-timeline`), View Transitions entre páginas, diagrama com autoplay. Tudo respeita `prefers-reduced-motion`.
- Acessibilidade: contraste AA, foco visível, skip-link, `alt` em toda imagem, região rolável com foco, axe sem violações.

## Verificação antes de commit

1. `npx tsc --noEmit`, `npm run lint` e `npm run build` sem erro.
2. Conferir em 375 px e 1440 px, com e sem movimento reduzido, console sem erros.
3. `grep -rn "—" src` dá 0.
4. Links externos com `target="_blank" rel="noopener noreferrer"`.
5. Slug novo: acrescentar em `cases.ts` e `slugs.ts`.

## Deploy

```bash
vercel --prod
```

- Só com o OK do Caio. O `vercel.json` fixa o framework como Next.js (o projeto na Vercel nasceu como site estático).
- Produção: https://caiobarreto.com.br (domínio no registro.br, DNS na Vercel). O domínio próprio comprova as 15 h de atividades complementares da CESAR School.
- Repo: https://github.com/Caiobadv/portfolio (push manual; a Vercel não está ligada ao GitHub).
- `claude-design/` é o material do redesign anterior, fora do git e ignorado pelo lint.
