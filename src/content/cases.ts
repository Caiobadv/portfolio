import type { CaseStudy } from "./types";

import ePainel from "@/assets/work/esquadro/painel.webp";
import eAtivo from "@/assets/work/esquadro/ativo.webp";
import eImportar from "@/assets/work/esquadro/importar.webp";
import eCusto from "@/assets/work/esquadro/custo.webp";
import eVencidas from "@/assets/work/esquadro/vencidas.webp";
import eTecnico from "@/assets/work/esquadro/tecnico.webp";
import ePortal from "@/assets/work/esquadro/portal.webp";
import eConcluir from "@/assets/work/esquadro/concluir.webp";
import eUnidades from "@/assets/work/esquadro/unidades.webp";

import pCalendario from "@/assets/work/pms/calendario.webp";
import pVisao from "@/assets/work/pms/visao.webp";
import pOrdens from "@/assets/work/pms/ordens.webp";
import pTarifas from "@/assets/work/pms/tarifas.webp";
import pRelatorio from "@/assets/work/pms/relatorio.webp";
import pReservas from "@/assets/work/pms/reservas.webp";

import kConversa from "@/assets/work/kinid/conversa.webp";
import kMonitor from "@/assets/work/kinid/monitor.webp";
import kCrm from "@/assets/work/kinid/crm.webp";
import kRelatorio from "@/assets/work/kinid/relatorio.webp";
import kLanding from "@/assets/work/kinid/landing.webp";

import vCrm from "@/assets/work/vitrine/crm.webp";
import vRoleta from "@/assets/work/vitrine/roleta.webp";
import vDistribuicao from "@/assets/work/vitrine/distribuicao.webp";
import vMetas from "@/assets/work/vitrine/metas.webp";
import vAutomacao from "@/assets/work/vitrine/automacao.webp";
import vVisao from "@/assets/work/vitrine/visao.webp";

import tRmse from "@/assets/work/tcc/rmse-horizonte.webp";
import tHeat from "@/assets/work/tcc/heatmap-dm.webp";
import tSub from "@/assets/work/tcc/subperiodos.webp";
import tSerie from "@/assets/work/tcc/serie-final.webp";
import { caseSlugs } from "./slugs";

/**
 * Cases em ordem de leitura. O Esquadro vem primeiro e ganha o destaque maior na home.
 * Regra: todo número tem fonte em `sources` (arquivo, commit ou documento).
 * Nada de nome de cliente, hóspede ou concorrente.
 */
export const cases: CaseStudy[] = [
  {
    slug: "esquadro",
    org: "Esquadro",
    short: "Esquadro",
    kind: { pt: "Produto próprio · ponta a ponta", en: "Own product · end to end" },
    title: { pt: "Esquadro", en: "Esquadro" },
    tagline: {
      pt: "Sistema de gestão de manutenção que a gente adapta para cada cliente. Começou numa indústria, já está num hotel e tem módulos prontos para aeroporto e condomínio.",
      en: "A maintenance management system we adapt to each customer. It started in a factory, is already running in a hotel and has modules ready for airports and residential buildings.",
    },
    year: "2026",
    role: {
      pt: "Cofundador e único engenheiro, do banco de dados ao app Android",
      en: "Co-founder and sole engineer, from the database to the Android app",
    },
    context: {
      pt: "Empresa que fundei com um sócio engenheiro de manutenção. Ele cuida do conhecimento de manutenção e das vendas; a parte técnica inteira é minha.",
      en: "A company I co-founded with a partner who is a maintenance engineer. He handles the maintenance know-how and sales; the whole technical side is mine.",
    },
    status: {
      pt: "Em produção · cliente pagante desde jul/2026",
      en: "In production · paying customer since Jul 2026",
    },
    stack: ["Next.js 16", "FastAPI", "PostgreSQL RLS", "IndexedDB", "Service Worker", "Capacitor", "OpenAI", "AWS + Vercel"],
    links: [{ label: { pt: "Site do produto", en: "Product site" }, href: "https://esquadro.vercel.app/site" }],
    cover: {
      src: ePainel,
      frame: "browser",
      url: "app.esquadro.dev.br/painel",
      alt: {
        pt: "Painel do gestor no Esquadro com chamados para triagem, ordens de serviço vencidas, custo do período e estoque (dados de demonstração).",
        en: "Manager dashboard in Esquadro with tickets to triage, overdue work orders, cost for the period and stock (demo data).",
      },
    },
    coverPhone: {
      src: eTecnico,
      frame: "phone",
      alt: {
        pt: "App do técnico no celular com as ordens de serviço do dia (dados de demonstração).",
        en: "Technician app on a phone with today's work orders (demo data).",
      },
    },
    sectors: [
      { name: { pt: "Indústria", en: "Industry" }, state: { pt: "em uso desde jul/2026", en: "in use since Jul 2026" }, live: true },
      { name: { pt: "Hotel", en: "Hotels" }, state: { pt: "em uso desde dez/2026", en: "in use since Dec 2026" }, live: true },
      { name: { pt: "Aeroporto", en: "Airports" }, state: { pt: "módulo pronto, sem cliente ainda", en: "module ready, no customer yet" }, live: false },
      { name: { pt: "Condomínio", en: "Residential buildings" }, state: { pt: "módulo pronto, sem cliente ainda", en: "module ready, no customer yet" }, live: false },
    ],
    tint: "#f46f64",
    highlights: [
      { value: "9", label: { pt: "dias entre o primeiro commit e o primeiro cliente pagante", en: "days between the first commit and the first paying customer" }, source: "histórico de commits do Esquadro (primeiro commit em 07/07/2026) e cadastro da empresa cliente (16/07/2026)" },
      { value: "4", label: { pt: "setores com módulo próprio: indústria, hotel, aeroporto e condomínio", en: "sectors with their own module: industry, hotels, airports and residential buildings" }, source: "migrations 0020 (hotelaria), 0021-0027 (PCM aeroporto), 0029-0035 (condomínios)" },
      { value: "78/79", label: { pt: "tabelas isoladas por Row Level Security no Postgres", en: "tables isolated by Row Level Security in Postgres" }, source: "código do Esquadro: modelos com escopo de cliente e migração inicial do banco" },
    ],
    summary: {
      pt: "Muita empresa ainda controla manutenção em planilha, WhatsApp e papel, e os sistemas grandes são caros e demoram para implantar. O Esquadro cobre o dia a dia. Qualquer pessoa abre um chamado lendo o QR code do equipamento, sem precisar de conta. As preventivas viram ordens de serviço sozinhas, o técnico trabalha no celular mesmo sem sinal e o gestor vê custo, prazo e tempo de reparo de cada máquina. O núcleo é o mesmo para todos os clientes, e cada setor ganha um módulo por cima. Na indústria, isso quer dizer estoque e compras. No hotel, mapa dos quartos, bloqueio de venda e a ocupação lida do PMS do próprio hotel. Quando aparece um cliente com outra necessidade, a gente monta o módulo dele.",
      en: "Many companies still run maintenance on spreadsheets, WhatsApp and paper, and the big systems are expensive and slow to roll out. Esquadro covers the daily work. Anyone can open a ticket by scanning the equipment's QR code, with no account needed. Preventive plans turn into work orders on their own, technicians work on their phones even with no signal, and managers see cost, deadlines and repair time for each machine. The core is the same for every customer, and each sector gets a module on top. In industry, that means stock and purchasing. In a hotel, a room map, taking rooms off sale and occupancy read from the hotel's own PMS. When a customer shows up with a different need, we build their module.",
    },
    problem: {
      pt: "O primeiro cuidado foi o isolamento: os dados de uma empresa não podem aparecer para outra, e isso não podia depender de alguém lembrar de filtrar uma consulta. Depois, o técnico trabalha em casa de máquinas e subsolo, onde não pega sinal, e não pode perder uma ordem de serviço que já foi assinada. Por último, a assistente de IA lê chamados que qualquer pessoa com o QR code pode abrir, então tudo o que ela lê é texto não confiável.",
      en: "The first concern was isolation: one company's data can never show up for another, and that could not depend on someone remembering to filter a query. Next, technicians work in machine rooms and basements with no signal, and they cannot lose a work order that has already been signed. Last, the AI assistant reads tickets that anyone with the QR code can open, so everything it reads is untrusted text.",
    },
    decisions: [
      {
        title: { pt: "Isolamento garantido pelo banco", en: "Isolation enforced by the database" },
        body: {
          pt: "78 das 79 tabelas têm FORCE ROW LEVEL SECURITY com a política tenant_id = current_setting('app.tenant_id'). A API faz SET LOCAL em cada transação e se conecta com um usuário que não é dono das tabelas nem tem BYPASSRLS. O CI cria esse mesmo usuário e roda os testes com ele. Os filtros no código continuam lá, como segunda camada.",
          en: "78 of the 79 tables have FORCE ROW LEVEL SECURITY with the policy tenant_id = current_setting('app.tenant_id'). The API runs SET LOCAL in each transaction and connects as a user that neither owns the tables nor has BYPASSRLS. CI creates that same user and runs the tests with it. The filters in the code are still there, as a second layer.",
        },
      },
      {
        title: { pt: "Um núcleo e um módulo por setor", en: "One core and one module per sector" },
        body: {
          pt: "Cada setor é um módulo ligado por empresa, numa chave do cadastro. Sem a chave, as rotas do módulo respondem 404 e nenhuma tela muda. Quando entrou a hotelaria, comparei pixel a pixel as 10 telas principais do cliente da indústria, antes e depois, para garantir que nada tinha mudado para ele.",
          en: "Each sector is a module switched on per company, through a setting on the account. Without it, the module's routes return 404 and no screen changes. When the hotel module went in, I compared the industrial customer's 10 main screens pixel by pixel, before and after, to make sure nothing had changed for them.",
        },
      },
      {
        title: { pt: "No hotel, o quarto só volta à venda por um caminho", en: "In a hotel, a room goes back on sale one way only" },
        body: {
          pt: "Quando a manutenção tira um quarto da venda, a volta passa por três pessoas: o técnico conclui a ordem de serviço, a governança arruma o quarto e só o gestor libera. Nenhum outro trecho do código pode marcar o quarto como vendável, porque o pior defeito possível ali é um quarto sujo voltar para a venda. A ocupação vem do PMS do hotel, só leitura, e o Esquadro não guarda nenhum dado de hóspede.",
          en: "When maintenance takes a room off sale, getting it back takes three people: the technician closes the work order, housekeeping cleans the room and only the manager releases it. No other part of the code can mark the room as sellable, because the worst possible bug there is a dirty room going back on sale. Occupancy comes from the hotel's PMS, read only, and Esquadro stores no guest data.",
        },
      },
      {
        title: { pt: "App do técnico que funciona sem sinal", en: "A technician app that works with no signal" },
        body: {
          pt: "O service worker guarda só a casca do app e nunca intercepta a API. Os dados ficam no IndexedDB, e cada ação entra numa fila por pessoa com Idempotency-Key. O servidor guarda as chaves já vistas, e navigator.locks impede que duas abas enviem a mesma fila. Dá para fechar uma ordem de serviço inteira offline, com código de falha, tempo e assinatura.",
          en: "The service worker caches only the app shell and never intercepts the API. Data lives in IndexedDB, and every action goes into a per-person queue with an Idempotency-Key. The server keeps the keys it has already seen, and navigator.locks stops two tabs from sending the same queue. A whole work order, with failure code, time and signature, can be closed offline.",
        },
      },
      {
        title: { pt: "Assistente de IA que só grava com confirmação", en: "An AI assistant that only writes after confirmation" },
        body: {
          pt: "As ferramentas da assistente montam um cartão com o que vai ser feito e não gravam nada. A gravação acontece em outra rota, com um código HMAC de uso único que vale 20 minutos, o que neutraliza instruções escondidas num chamado público. A IA usa o token do próprio usuário, então o RLS e as permissões continuam valendo. Para escolher o modelo, rodei o mesmo roteiro de 19 tarefas em quatro modelos: o que era padrão acertou 3, e fiquei com o que acertou todas.",
          en: "The assistant's tools build a card describing what will happen and write nothing. Writing happens on a separate route, with a single-use HMAC code valid for 20 minutes, which defuses instructions hidden in a public ticket. The AI uses the user's own token, so RLS and permissions still apply. To pick the model, I ran the same 19-task script against four models: the previous default got 3 right, and I kept the one that got them all.",
        },
      },
    ],
    architecture: {
      caption: {
        pt: "Três portas de entrada e uma regra: toda consulta passa pela empresa definida na transação.",
        en: "Three ways in and one rule: every query goes through the company set on the transaction.",
      },
      nodes: [
        { id: "qr", label: { pt: "QR do equipamento", en: "Equipment QR" }, sub: { pt: "chamado sem login", en: "ticket, no login" }, col: 0, row: 0, kind: "client" },
        { id: "web", label: { pt: "Painel do gestor", en: "Manager dashboard" }, sub: { pt: "Next.js", en: "Next.js" }, col: 0, row: 1, kind: "client" },
        { id: "tech", label: { pt: "App do técnico", en: "Technician app" }, sub: { pt: "IndexedDB + fila", en: "IndexedDB + queue" }, col: 0, row: 2, kind: "client" },
        { id: "ai", label: { pt: "Assistente", en: "Assistant" }, sub: { pt: "prepara, não grava", en: "prepares, doesn't write" }, col: 1, row: 0, kind: "model" },
        { id: "api", label: { pt: "API FastAPI", en: "FastAPI" }, sub: { pt: "módulos por empresa", en: "modules per company" }, col: 1, row: 1, kind: "service" },
        { id: "cron", label: { pt: "Crons", en: "Crons" }, sub: { pt: "preventivas viram OS", en: "preventives become WOs" }, col: 1, row: 2, kind: "service" },
        { id: "rls", label: { pt: "SET LOCAL", en: "SET LOCAL" }, sub: { pt: "app.tenant_id", en: "app.tenant_id" }, col: 2, row: 1, kind: "guard" },
        { id: "pg", label: { pt: "Postgres", en: "Postgres" }, sub: { pt: "FORCE RLS", en: "FORCE RLS" }, col: 3, row: 1, kind: "store" },
      ],
      edges: [
        { from: "qr", to: "api", step: 1 },
        { from: "web", to: "api", step: 1 },
        { from: "tech", to: "api", step: 2 },
        { from: "ai", to: "api", step: 3 },
        { from: "cron", to: "api", step: 4 },
        { from: "api", to: "rls", step: 5 },
        { from: "rls", to: "pg", step: 5 },
      ],
      steps: [
        { pt: "Quem vê o defeito lê o QR e abre o chamado sem conta. O gestor trabalha no painel.", en: "Whoever spots the fault scans the QR and opens a ticket without an account. The manager works in the dashboard." },
        { pt: "O técnico trabalha offline. Quando o sinal volta, a fila é enviada com Idempotency-Key.", en: "The technician works offline. When the signal returns, the queue is sent with an Idempotency-Key." },
        { pt: "A assistente usa o token do próprio usuário e só grava depois de uma confirmação de uso único.", en: "The assistant uses the user's own token and only writes after a single-use confirmation." },
        { pt: "Todo dia, os planos preventivos geram as ordens de serviço da semana.", en: "Every day, preventive plans generate the week's work orders." },
        { pt: "Cada requisição define a empresa na transação, e o Postgres recusa o que for de outra.", en: "Every request sets the company on the transaction, and Postgres refuses anything that belongs to another." },
      ],
    },
    gallery: [
      {
        src: eUnidades,
        frame: "browser",
        url: "…/unidades",
        alt: { pt: "Mapa de quartos do módulo de hotelaria, por andar, com quartos liberados, em manutenção e com a governança (pousada de demonstração).", en: "Room map in the hotel module, by floor, with rooms released, under maintenance and with housekeeping (demo inn)." },
        caption: { pt: "Módulo de hotelaria: o mapa mostra quais quartos estão fora da venda e por quê.", en: "Hotel module: the map shows which rooms are off sale and why." },
      },
      {
        src: eTecnico,
        frame: "phone",
        alt: { pt: "App do técnico no celular com as ordens de serviço do dia.", en: "Technician app on a phone showing today's work orders." },
        caption: { pt: "App do técnico, que funciona sem sinal.", en: "Technician app, which works with no signal." },
      },
      {
        src: ePortal,
        frame: "phone",
        alt: { pt: "Portal público aberto pelo QR code para registrar um chamado.", en: "Public portal opened from the QR code to file a ticket." },
        caption: { pt: "Chamado aberto pelo QR code, sem login.", en: "Ticket opened from the QR code, no login." },
      },
      {
        src: eConcluir,
        frame: "phone",
        alt: { pt: "Conclusão da ordem de serviço com código de falha e assinatura.", en: "Closing a work order with failure code and signature." },
        caption: { pt: "Fechamento da OS com falha, causa, solução e assinatura.", en: "Work order close-out with failure, cause, solution and signature." },
      },
      {
        src: eAtivo,
        frame: "browser",
        url: "…/ativos/compressor",
        alt: { pt: "Ficha de um ativo com criticidade, custo e histórico de ordens.", en: "Asset sheet with criticality, cost and work order history." },
        caption: { pt: "Ficha do ativo, com custo e disponibilidade de cada máquina.", en: "Asset sheet, with cost and availability for each machine." },
      },
      {
        src: eImportar,
        frame: "browser",
        url: "…/importar",
        alt: { pt: "Importador de cadastro a partir de exportação do ERP ou de planilha.", en: "Importer for records exported from the ERP or a spreadsheet." },
        caption: { pt: "O cadastro vem do ERP ou de planilha.", en: "Records come in from the ERP or a spreadsheet." },
      },
      {
        src: eCusto,
        frame: "browser",
        url: "…/relatorios/custo",
        alt: { pt: "Relatório de custo de manutenção por categoria.", en: "Maintenance cost report by category." },
        caption: { pt: "Custo por máquina, material e mão de obra.", en: "Cost by machine, material and labor." },
      },
      {
        src: eVencidas,
        frame: "browser",
        url: "…/preventivas",
        alt: { pt: "Lista de preventivas vencidas e próximas.", en: "List of overdue and upcoming preventive tasks." },
        caption: { pt: "Preventivas vencidas e as próximas, por ativo.", en: "Overdue and upcoming preventive tasks, by asset." },
      },
    ],
    result: {
      pt: "Do primeiro commit, em 7 de julho de 2026, ao primeiro cliente pagante foram nove dias. Esse cliente é uma indústria, que usa o sistema desde julho. Em dezembro, um hotel montou a conta dele com os quartos por andar, e o Esquadro passou a ler a ocupação do PMS que o hotel já usava. Hoje são 46 módulos de API, app Android assinado e assistente de IA em produção desde novembro. A Kinid também escolheu o Esquadro para cuidar da manutenção dos hotéis do PMS dela, e a integração entre os dois está em andamento. Os módulos de aeroporto e condomínio estão prontos, mas por enquanto só em contas de demonstração.",
      en: "From the first commit, on July 7, 2026, to the first paying customer took nine days. That customer is a factory, which has used the system since July. In December, a hotel set up its account with its rooms by floor, and Esquadro started reading occupancy from the PMS the hotel already used. Today there are 46 API modules, a signed Android app and an AI assistant in production since November. Kinid also chose Esquadro to handle maintenance for the hotels on its PMS, and the integration between the two is under way. The airport and residential-building modules are ready, but for now only on demo accounts.",
    },
    next: {
      pt: "Falta publicar o app na Play Store e levar os módulos de aeroporto e condomínio para clientes reais.",
      en: "Still to do: publish the app on the Play Store and take the airport and residential-building modules to real customers.",
    },
    metrics: [
      { value: "172", label: { pt: "commits entre julho e dezembro de 2026", en: "commits between July and December 2026" }, source: "contagem de commits no histórico do Esquadro" },
      { value: "46", label: { pt: "módulos de API", en: "API modules" }, source: "backend/app/routers (sem __init__)" },
      { value: "3/19 → 19/19", label: { pt: "tarefas certas: modelo antigo vs o escolhido", en: "tasks passed: old model vs the one chosen" }, source: "comparação de modelos registrada na configuração do assistente do Esquadro" },
    ],
    sources: [
      "código do Esquadro (repositório privado)",
      "anotações do projeto: módulo de hotelaria (14/10/2026), leitura de ocupação do PMS do hotel (08/12/2026), ponte com a Kinid (28/11/2026)",
    ],
  },

  {
    slug: "pms-halugo",
    org: "Kinid Tech",
    short: "PMS",
    kind: { pt: "Backend · hotelaria", en: "Backend · hospitality" },
    title: { pt: "PMS Halugo", en: "Halugo PMS" },
    tagline: {
      pt: "O sistema de gestão de hotel (PMS) da Halugo: reservas, recepção, conta do hóspede, canais de venda, limpeza, manutenção e relatórios.",
      en: "Halugo's hotel management system (PMS): bookings, front desk, guest accounts, sales channels, housekeeping, maintenance and reports.",
    },
    year: "2026",
    role: {
      pt: "Tech lead na Kinid Tech · entrei no PMS em set/2026 e passei a escrever a maior parte dele",
      en: "Tech lead at Kinid Tech · joined the PMS in Sep 2026 and went on to write most of it",
    },
    context: {
      pt: "Kinid Tech. O PMS foi começado por outro engenheiro da equipe. Entrei nele em 22/09/2026 com uma análise do projeto e, a partir de outubro, assumi a maior parte do desenvolvimento.",
      en: "Kinid Tech. The PMS was started by another engineer on the team. I joined it on Sep 22, 2026 with an analysis of the project and, from October on, took over most of the development.",
    },
    status: {
      pt: "No ar · demonstração com hotel fictício",
      en: "Live · demo with a fictional hotel",
    },
    stack: ["FastAPI", "PostgreSQL (RDS)", "Triggers + outbox", "Channex", "React", "Vite", "AWS EB"],
    cover: {
      src: pCalendario,
      frame: "browser",
      url: "kinid.app/halugo-gestao/…/calendario",
      alt: {
        pt: "Calendário de reservas do PMS com as unidades nas linhas, os dias nas colunas e as reservas de cada canal (hotel fictício).",
        en: "PMS booking calendar with units as rows, days as columns and the bookings from each channel (fictional hotel).",
      },
    },
    tint: "#e9b276",
    highlights: [
      { value: "7", label: { pt: "defeitos reais achados na revisão da conta do hóspede, um deles uma diária cobrada em dobro", en: "real defects caught by the guest-account review, one of them a night charged twice" }, source: "documento interno da Kinid: regras de qualidade do backend" },
      { value: "81", label: { pt: "telas revisadas uma a uma, num documento de 277 páginas", en: "screens reviewed one by one, in a 277-page document" }, source: "documento interno da Kinid: revisão tela a tela de 29/09/2026" },
      { value: "183", label: { pt: "commits no PMS entre 22/09 e 02/10, nos primeiros dias no projeto", en: "commits to the PMS between Sep 22 and Oct 2, my first days on the project" }, source: "documento interno da Kinid: relatório de execução de 02/10/2026, p.2 (111 backend, 72 frontend)" },
    ],
    summary: {
      pt: "O PMS é onde o hotel trabalha o dia inteiro: reservas e calendário, recepção, conta do hóspede, fechamento do dia, limpeza, manutenção, tarifas e os canais de venda, como Booking e Airbnb. Ele foi começado por outro engenheiro. Entrei em setembro de 2026 para ajudar e, a partir de outubro, passei a escrever a maior parte dele: o channel manager, a conta do hóspede e o fechamento diário, o importador de dados, a manutenção, os painéis de relatório e o manual dentro do produto.",
      en: "The PMS is where a hotel works all day: bookings and calendar, front desk, guest accounts, end-of-day close, housekeeping, maintenance, rates and sales channels such as Booking and Airbnb. It was started by another engineer. I joined in September 2026 to help and, from October on, wrote most of it: the channel manager, the guest account and daily close, the data importer, maintenance, the report dashboards and the in-product manual.",
    },
    problem: {
      pt: "Um PMS mexe com dinheiro e com dado pessoal ao mesmo tempo, e qualquer erro aparece no balcão: diária cobrada em dobro, quarto vendido duas vezes, valor diferente entre a tela e o fechamento. Quando entrei, escrevi uma análise de 85 páginas com 158 problemas verificados, 7 deles críticos. Além disso, o sistema precisava conversar com os canais de venda sem ficar consultando tudo a cada minuto, que é justamente o que a certificação da Channex reprova.",
      en: "A PMS handles money and personal data at the same time, and any mistake shows up at the front desk: a night charged twice, a room sold twice, a value that differs between the screen and the daily close. When I joined, I wrote an 85-page analysis with 158 verified issues, 7 of them critical. On top of that, the system had to talk to the sales channels without polling everything every minute, which is exactly what the Channex certification rejects.",
    },
    decisions: [
      {
        title: { pt: "Channel manager que só envia o que mudou", en: "A channel manager that only sends what changed" },
        body: {
          pt: "A ligação com a Channex, que distribui para Booking, Airbnb e outros canais, usa gatilhos no Postgres. Cada mudança em reserva, tarifa, bloqueio ou unidade vira um evento numa fila, e o sincronizador recalcula só as noites afetadas. Alterações seguidas saem juntas numa chamada só. Reserva que chega de um canal em conflito entra marcada como overbooking, em vez de ser recusada, porque o canal já vendeu.",
          en: "The Channex connection, which distributes to Booking, Airbnb and other channels, uses triggers in Postgres. Every change to a booking, rate, block or unit becomes an event in a queue, and the sync worker recalculates only the affected nights. Back-to-back changes go out together in a single call. A booking that arrives from a channel with a conflict comes in flagged as overbooking instead of being refused, because the channel has already sold it.",
        },
      },
      {
        title: { pt: "Dinheiro passa por um razão só", en: "Money goes through a single ledger" },
        body: {
          pt: "Tudo o que entra e sai da conta do hóspede passa pelo mesmo razão, e o fechamento do dia trava a contabilidade daquele dia. A visão geral, os relatórios e o fechamento leem a mesma função, então o número é igual nas três telas. Toda regra de dinheiro passa por uma revisão independente e precisa de um teste que falha no código antigo.",
          en: "Everything that goes in and out of the guest account goes through the same ledger, and the daily close locks the books for that day. The overview, the reports and the daily close read the same function, so the number is the same on all three screens. Every money rule gets an independent review and needs a test that fails on the old code.",
        },
      },
      {
        title: { pt: "Importar o hotel sem perder linha", en: "Importing a hotel without losing rows" },
        body: {
          pt: "Para trazer reservas e hóspedes do sistema antigo, o importador lê XLSX ou CSV, mostra uma conferência antes de gravar e usa um SAVEPOINT por linha, com a chave do sistema de origem. Uma linha ruim é recusada e explicada, e o resto da planilha entra.",
          en: "To bring bookings and guests over from the old system, the importer reads XLSX or CSV, shows a review before writing and uses one SAVEPOINT per row, keyed by the source system's ID. A bad row is rejected with an explanation, and the rest of the spreadsheet goes in.",
        },
      },
      {
        title: { pt: "Dado pessoal cifrado, e cada cargo vê só o necessário", en: "Encrypted personal data, and each role sees only what it needs" },
        body: {
          pt: "Endereço e acompanhantes da ficha do hóspede ficam cifrados no banco. O cargo de governança vê a reserva sem contato nem valores. O hotel pode exportar ou anonimizar a ficha de um hóspede, como a LGPD exige.",
          en: "Address and companions on the guest registration are encrypted in the database. The housekeeping role sees the booking without contact details or amounts. The hotel can export or anonymize a guest's record, as Brazil's data protection law requires.",
        },
      },
      {
        title: { pt: "Manutenção trazida do Esquadro", en: "Maintenance brought over from Esquadro" },
        body: {
          pt: "A manutenção do hotel (chamados com foto, ordens de serviço, preventivas, equipamentos e materiais com preço congelado) foi construída em outubro a partir da lógica do Esquadro, o sistema de manutenção que eu mantenho com meu sócio. Uma ordem de serviço pode tirar o quarto da venda até ser concluída.",
          en: "Hotel maintenance (tickets with photos, work orders, preventive plans, equipment and materials with frozen prices) was built in October from the logic in Esquadro, the maintenance system I run with my partner. A work order can take a room off sale until it is closed.",
        },
      },
    ],
    architecture: {
      caption: {
        pt: "Do balcão aos canais de venda: o banco avisa o que mudou, e só isso vai para a Channex.",
        en: "From the front desk to the sales channels: the database flags what changed, and only that goes to Channex.",
      },
      nodes: [
        { id: "team", label: { pt: "Equipe do hotel", en: "Hotel staff" }, sub: { pt: "recepção · gestão", en: "front desk · management" }, col: 0, row: 1, kind: "client" },
        { id: "api", label: { pt: "API FastAPI", en: "FastAPI" }, sub: { pt: "permissão por cargo", en: "permissions per role" }, col: 1, row: 1, kind: "service" },
        { id: "ledger", label: { pt: "Razão", en: "Ledger" }, sub: { pt: "conta · fechamento", en: "account · daily close" }, col: 1, row: 0, kind: "guard" },
        { id: "pg", label: { pt: "Postgres", en: "Postgres" }, sub: { pt: "gatilhos por tabela", en: "per-table triggers" }, col: 2, row: 1, kind: "store" },
        { id: "outbox", label: { pt: "Fila de eventos", en: "Event queue" }, sub: { pt: "o que mudou", en: "what changed" }, col: 3, row: 1, kind: "store" },
        { id: "webhook", label: { pt: "Webhook", en: "Webhook" }, sub: { pt: "reservas dos canais", en: "channel bookings" }, col: 2, row: 0, kind: "guard" },
        { id: "sync", label: { pt: "Sincronizador", en: "Sync worker" }, sub: { pt: "só as noites afetadas", en: "affected nights only" }, col: 4, row: 1, kind: "service" },
        { id: "channex", label: { pt: "Channex", en: "Channex" }, sub: { pt: "Booking · Airbnb", en: "Booking · Airbnb" }, col: 4, row: 0, kind: "service" },
      ],
      edges: [
        { from: "team", to: "api", step: 1 },
        { from: "api", to: "ledger", step: 2 },
        { from: "api", to: "pg", step: 3 },
        { from: "pg", to: "outbox", step: 3 },
        { from: "outbox", to: "sync", step: 4 },
        { from: "sync", to: "channex", step: 5 },
        { from: "channex", to: "webhook", step: 6 },
        { from: "webhook", to: "pg", step: 6 },
      ],
      steps: [
        { pt: "A recepção lança uma reserva, um check-in ou um pagamento.", en: "The front desk enters a booking, a check-in or a payment." },
        { pt: "Se envolve dinheiro, passa pelo razão. O fechamento trava o dia.", en: "If money is involved, it goes through the ledger. The daily close locks the day." },
        { pt: "A mudança é gravada e um gatilho no Postgres registra o evento.", en: "The change is saved and a Postgres trigger records the event." },
        { pt: "O sincronizador junta eventos próximos e recalcula só as noites que mudaram.", en: "The sync worker batches nearby events and recalculates only the nights that changed." },
        { pt: "Uma chamada leva disponibilidade e tarifa para os canais.", en: "One call sends availability and rates to the channels." },
        { pt: "Reservas dos canais voltam pelo webhook. Se conflitam, entram marcadas como overbooking.", en: "Channel bookings come back through the webhook. If they conflict, they come in flagged as overbooking." },
      ],
    },
    gallery: [
      {
        src: pVisao,
        frame: "browser",
        url: "…/halugo-gestao/…",
        alt: { pt: "Visão geral do dia com ocupação, chegadas, saídas e a lista do que pede ação agora.", en: "Daily overview with occupancy, arrivals, departures and the list of what needs action now." },
        caption: { pt: "Visão geral: o que pede ação agora no hotel.", en: "Overview: what needs action in the hotel right now." },
      },
      {
        src: pOrdens,
        frame: "browser",
        url: "…/operacao",
        alt: { pt: "Quadro de ordens de serviço por situação: aberta, atribuída, em andamento, pausada e concluída.", en: "Work order board by status: open, assigned, in progress, paused and done." },
        caption: { pt: "Manutenção no quadro, com prazo e prioridade.", en: "Maintenance on a board, with deadlines and priority." },
      },
      {
        src: pTarifas,
        frame: "browser",
        url: "…/tarifas",
        alt: { pt: "Tarifário por tipo de unidade e dia da semana, com adulto extra.", en: "Rate table by unit type and weekday, with extra adult." },
        caption: { pt: "Tarifas por tipo de unidade, que alimentam os canais.", en: "Rates per unit type, which feed the channels." },
      },
      {
        src: pRelatorio,
        frame: "browser",
        url: "…/relatorios/desempenho",
        alt: { pt: "Relatório de desempenho com ocupação, valor das diárias, diária média e receita por noite disponível.", en: "Performance report with occupancy, room revenue, average daily rate and revenue per available night." },
        caption: { pt: "Relatórios lidos do mesmo razão do fechamento.", en: "Reports read from the same ledger as the daily close." },
      },
      {
        src: pReservas,
        frame: "browser",
        url: "…/reservas",
        alt: { pt: "Lista de reservas com código, hóspede, unidade, datas, total, canal e situação.", en: "Booking list with code, guest, unit, dates, total, channel and status." },
        caption: { pt: "Reservas com canal de origem e situação, com dados de demonstração.", en: "Bookings with source channel and status, using demo data." },
      },
    ],
    result: {
      pt: "Entre 22/09 e 02/10 saíram mais de 30 blocos de trabalho e 183 commits no PMS, com cerca de 10 mil testes rodando a cada deploy. Em outubro vieram a manutenção completa, os painéis com oito relatórios e a receita do proprietário. Revisei as 81 telas uma a uma e corrigi o que apareceu. O channel manager passou nos testes do ambiente de homologação da Channex e fica desligado em produção até a chave ser ligada.",
      en: "Between Sep 22 and Oct 2, more than 30 blocks of work and 183 commits went out to the PMS, with about 10 thousand tests running on every deploy. October brought the full maintenance suite, dashboards with eight reports and owner revenue. I reviewed all 81 screens one by one and fixed what came up. The channel manager passed its tests on the Channex staging environment and stays off in production until the key is switched on.",
    },
    next: {
      pt: "Ainda não tenho números de operação real para mostrar. O channel manager só liga em produção depois da certificação da Channex.",
      en: "I don't have real operating numbers to show yet. The channel manager only goes live in production after the Channex certification.",
    },
    metrics: [
      { value: "85", label: { pt: "páginas na análise de entrada, com 158 problemas verificados", en: "pages in the onboarding analysis, with 158 verified issues" }, source: "documento interno da Kinid: análise do PMS de 22/09/2026" },
      { value: "~10 mil", label: { pt: "testes por deploy (6,9 mil backend, 3,4 mil frontend)", en: "tests per deploy (6.9k backend, 3.4k frontend)" }, source: "documento interno da Kinid: relatório de execução de 02/10/2026, p.2" },
      { value: "8", label: { pt: "relatórios nos painéis, além da visão geral", en: "dashboard reports, besides the overview" }, source: "documento interno da Kinid: revisão dos painéis de 20/10/2026" },
    ],
    sources: [
      "documento interno da Kinid: regras do backend (channel manager do PMS; qualidade)",
      "histórico de commits do backend da Kinid nos arquivos do PMS, por autor e mês",
      "documento interno da Kinid: relatório de execução de 02/10/2026",
    ],
  },

  {
    slug: "halugo-concierge",
    org: "Kinid Tech",
    short: "Concierge",
    kind: { pt: "IA · WhatsApp", en: "AI · WhatsApp" },
    title: { pt: "Halugo Concierge", en: "Halugo Concierge" },
    tagline: {
      pt: "Assistente de IA que atende o hóspede no site e no WhatsApp do hotel, cota com preço real e fecha a pré-reserva com link de pagamento.",
      en: "An AI assistant that serves guests on the hotel's website and WhatsApp, quotes real prices and closes a pre-booking with a payment link.",
    },
    year: "2026",
    role: {
      pt: "Tech lead na Kinid Tech · autor do núcleo (272 de 273 commits)",
      en: "Tech lead at Kinid Tech · author of the core (272 of 273 commits)",
    },
    context: {
      pt: "Kinid Tech, plataforma imobiliária e hoteleira, com uma equipe de 5 engenheiros.",
      en: "Kinid Tech, a real-estate and hospitality platform, with a team of 5 engineers.",
    },
    status: {
      pt: "Em produção · atendimento.halugo.com desde 27/11/2026",
      en: "In production · atendimento.halugo.com since Nov 27, 2026",
    },
    stack: ["FastAPI", "PostgreSQL (RDS)", "OpenAI tool calling", "WhatsApp Cloud API", "Asaas", "React", "AWS EB + ALB"],
    links: [
      { label: { pt: "Site do produto", en: "Product site" }, href: "https://atendimento.halugo.com" },
    ],
    cover: {
      src: kConversa,
      frame: "browser",
      url: "kinid.app/halugo-gestao/…/atendimento",
      alt: {
        pt: "Tela de atendimento: lista de conversas à esquerda, a conversa com a assistente virtual no centro e a ficha do contato à direita.",
        en: "Service screen: conversation list on the left, the chat with the virtual assistant in the middle and the contact card on the right.",
      },
    },
    tint: "#e9daae",
    highlights: [
      { value: "1.001/1.263", label: { pt: "itens iguais ou melhores que a ferramenta anterior", en: "items equal or better than the previous tool" }, source: "documento interno da Kinid: revisão de paridade de 06/12/2026" },
      { value: "40", label: { pt: "conversas de teste rodam a cada mudança", en: "test conversations run on every change" }, source: "documento interno da Kinid: publicação de 15/12/2026" },
      { value: "1.796", label: { pt: "commits meus em todo o backend da Kinid, onde o Concierge roda (69% do total)", en: "commits of mine across the whole Kinid backend, where Concierge runs (69% of the total)" }, source: "histórico de commits do backend da Kinid, por autor" },
    ],
    summary: {
      pt: "A rede de 7 hotéis do grupo pagava uma ferramenta de mercado para ter chat com IA e uma central de WhatsApp. Em outubro de 2026 recebi uma lista de 32 requisitos e construí uma versão nossa, ligada ao PMS. A assistente responde no site e no WhatsApp oficial do hotel, consulta preço e disponibilidade, abre a pré-reserva e manda o link de pagamento, que cai na conta do próprio hotel. A equipe acompanha as conversas num monitor ao vivo e pode assumir qualquer uma delas.",
      en: "The group's network of 7 hotels paid for an off-the-shelf tool to get AI chat and a WhatsApp inbox. In October 2026 I got a list of 32 requirements and built our own version, wired to the PMS. The assistant answers on the website and on the hotel's official WhatsApp, checks prices and availability, opens a pre-booking and sends a payment link, with the money going to the hotel's own account. Staff follow the conversations on a live monitor and can take over any of them.",
    },
    problem: {
      pt: "Uma IA que conversa com hóspede e mexe com reserva e pagamento pode dar prejuízo. Ela pode gastar sem limite com o modelo, gravar algo que ninguém pediu ou mandar dado pessoal para o provedor de IA. Além disso, o sistema roda em duas instâncias atrás de um balanceador, então nenhum estado compartilhado pode ficar na memória de um processo.",
      en: "An AI that talks to guests and touches bookings and payments can cost money. It can spend without limit on the model, write something nobody asked for or send personal data to the AI provider. On top of that, the system runs on two instances behind a load balancer, so no shared state can live in a single process's memory.",
    },
    decisions: [
      {
        title: { pt: "Orçamento diário por hotel", en: "A daily budget per hotel" },
        body: {
          pt: "Cada hotel tem um orçamento diário em micro-dólares. Antes de chamar o modelo, o sistema reserva o custo estimado e, depois, acerta com o uso real. Sem saldo, a chamada não acontece. Também dá para desligar a IA de um hotel ou de todos de uma vez, e a demonstração nunca chama a OpenAI.",
          en: "Each hotel has a daily budget in micro-dollars. Before calling the model, the system reserves the estimated cost and settles it afterwards with real usage. With no budget left, the call doesn't happen. The AI can also be switched off for one hotel or for all of them at once, and the demo never calls OpenAI.",
        },
      },
      {
        title: { pt: "A IA não grava direto", en: "The AI never writes directly" },
        body: {
          pt: "Nenhuma ferramenta da IA grava no banco. Ela gera uma proposta de uso único, e o sistema executa essa proposta dentro de um SAVEPOINT. Hotel e permissões vêm da sessão autenticada, nunca dos argumentos que o modelo escreveu.",
          en: "No AI tool writes to the database. It produces a single-use proposal, and the system runs that proposal inside a SAVEPOINT. Hotel and permissions come from the authenticated session, never from arguments the model wrote.",
        },
      },
      {
        title: { pt: "CPF e cartão ficam fora do modelo", en: "Tax IDs and cards stay away from the model" },
        body: {
          pt: "CPF e número de cartão são mascarados antes de ir para o modelo e antes de serem salvos. O hóspede só digita o CPF na página de pagamento, e o dinheiro vai para a conta Asaas do hotel, não para a nossa.",
          en: "Tax IDs and card numbers are masked before reaching the model and before being stored. Guests type their tax ID only on the payment page, and the money goes to the hotel's Asaas account, not ours.",
        },
      },
      {
        title: { pt: "Um laço de IA para o produto inteiro", en: "One AI loop for the whole product" },
        body: {
          pt: "O site, o WhatsApp e o assistente interno do PMS usam o mesmo laço de tool calling. Os 118 módulos do núcleo não dependem uns dos outros, e um teste falha se alguém criar essa dependência.",
          en: "The website, WhatsApp and the PMS's internal assistant use the same tool-calling loop. The 118 core modules don't depend on each other, and a test fails if anyone adds such a dependency.",
        },
      },
      {
        title: { pt: "Estado compartilhado no Postgres", en: "Shared state in Postgres" },
        body: {
          pt: "Com duas instâncias e quatro workers, o limite de requisições, a deduplicação das mensagens repetidas do WhatsApp e as tarefas periódicas usam advisory locks no Postgres. O monitor ao vivo usa LISTEN/NOTIFY com SSE, sem fila separada.",
          en: "With two instances and four workers, rate limiting, deduplication of repeated WhatsApp deliveries and periodic jobs use advisory locks in Postgres. The live monitor uses LISTEN/NOTIFY with SSE, with no separate queue.",
        },
      },
    ],
    architecture: {
      caption: {
        pt: "O caminho de uma mensagem, da pergunta do hóspede até o card que anda sozinho no funil da equipe.",
        en: "The path of one message, from the guest's question to the card that moves on its own along the staff's pipeline.",
      },
      nodes: [
        { id: "guest", label: { pt: "Hóspede", en: "Guest" }, sub: { pt: "site · WhatsApp", en: "website · WhatsApp" }, col: 0, row: 1, kind: "client" },
        { id: "api", label: { pt: "API FastAPI", en: "FastAPI" }, sub: { pt: "hotel da sessão", en: "hotel from session" }, col: 1, row: 1, kind: "service" },
        { id: "guard", label: { pt: "Travas", en: "Guards" }, sub: { pt: "orçamento · CPF oculto", en: "budget · ID masked" }, col: 2, row: 0, kind: "guard" },
        { id: "loop", label: { pt: "Laço de IA", en: "AI loop" }, sub: { pt: "tool calling", en: "tool calling" }, col: 2, row: 1, kind: "model" },
        { id: "pms", label: { pt: "PMS", en: "PMS" }, sub: { pt: "preço e disponibilidade", en: "rates and availability" }, col: 3, row: 0, kind: "store" },
        { id: "prop", label: { pt: "Proposta", en: "Proposal" }, sub: { pt: "uso único · SAVEPOINT", en: "single-use · SAVEPOINT" }, col: 3, row: 1, kind: "guard" },
        { id: "pay", label: { pt: "Asaas do hotel", en: "Hotel's Asaas" }, sub: { pt: "link de pagamento", en: "payment link" }, col: 4, row: 1, kind: "service" },
        { id: "pg", label: { pt: "Postgres", en: "Postgres" }, sub: { pt: "LISTEN/NOTIFY", en: "LISTEN/NOTIFY" }, col: 3, row: 2, kind: "store" },
        { id: "team", label: { pt: "Equipe", en: "Staff" }, sub: { pt: "monitor ao vivo", en: "live monitor" }, col: 4, row: 2, kind: "client" },
      ],
      edges: [
        { from: "guest", to: "api", step: 1 },
        { from: "api", to: "guard", step: 2 },
        { from: "guard", to: "loop", step: 3 },
        { from: "loop", to: "pms", step: 4 },
        { from: "loop", to: "prop", step: 5 },
        { from: "prop", to: "pay", step: 6 },
        { from: "prop", to: "pg", step: 7 },
        { from: "pg", to: "team", step: 7 },
      ],
      steps: [
        { pt: "A mensagem chega pelo widget do site ou pelo WhatsApp oficial do hotel.", en: "The message arrives through the website widget or the hotel's official WhatsApp." },
        { pt: "A API identifica o hotel e passa pelas travas: reserva o orçamento e mascara CPF e cartão.", en: "The API identifies the hotel and runs the guards: it reserves the budget and masks tax ID and card." },
        { pt: "O laço de IA escolhe a ferramenta, sempre com o hotel da sessão autenticada.", en: "The AI loop picks a tool, always scoped to the hotel from the authenticated session." },
        { pt: "Para cotar, consulta preço e disponibilidade no PMS.", en: "To quote, it reads rates and availability from the PMS." },
        { pt: "Para reservar, gera uma proposta de uso único em vez de gravar direto.", en: "To book, it creates a single-use proposal instead of writing directly." },
        { pt: "A proposta vira pré-reserva, e o link de pagamento sai da conta do próprio hotel.", en: "The proposal becomes a pre-booking, and the payment link comes from the hotel's own account." },
        { pt: "O Postgres avisa o monitor ao vivo, e o card anda sozinho no funil da equipe.", en: "Postgres notifies the live monitor, and the card moves on its own along the staff's pipeline." },
      ],
    },
    gallery: [
      {
        src: kMonitor,
        frame: "browser",
        url: "…/atendimento/monitor",
        alt: { pt: "Monitor ao vivo com o funil de conversas por estágio e os números do dia.", en: "Live monitor with the conversation funnel by stage and today's numbers." },
        caption: { pt: "Monitor ao vivo: o funil anda conforme a conversa avança.", en: "Live monitor: the funnel moves as the conversation progresses." },
      },
      {
        src: kCrm,
        frame: "browser",
        url: "…/crm",
        alt: { pt: "CRM em quadro com leads por etapa, valores e previsão de fechamento.", en: "Board-style CRM with leads by stage, values and closing forecast." },
        caption: { pt: "CRM ligado às conversas, com previsão de receita.", en: "CRM linked to the conversations, with a revenue forecast." },
      },
      {
        src: kRelatorio,
        frame: "browser",
        url: "…/dashboard",
        alt: { pt: "Dashboard de atendimento com conversas, vendas pelo site e tempo de resposta.", en: "Service dashboard with conversations, website sales and response time." },
        caption: { pt: "Relatórios: quanto a IA resolveu e quanto foi para a equipe.", en: "Reports: how much the AI handled and how much went to staff." },
      },
      {
        src: kLanding,
        frame: "browser",
        url: "atendimento.halugo.com",
        alt: { pt: "Página pública do produto com uma conversa de exemplo da assistente.", en: "Public product page with a sample assistant conversation." },
        caption: { pt: "A versão sem PMS, vendida separada desde 27/11.", en: "The standalone edition, sold on its own since Nov 27." },
      },
    ],
    result: {
      pt: "Saiu em etapas entre 1º de outubro e 15 de dezembro de 2026. Numa comparação item a item com o painel da ferramenta que a rede usava, 1.001 de 1.263 itens ficaram iguais ou melhores (revisão de 06/12). A versão sem PMS virou um produto separado, em atendimento.halugo.com. Na publicação de 15/12 rodaram mais de 23 mil testes de backend e 13 mil de frontend.",
      en: "It shipped in stages between October 1 and December 15, 2026. In an item-by-item comparison with the panel of the tool the network used, 1,001 of 1,263 items came out equal or better (Dec 6 review). The standalone edition became a separate product at atendimento.halugo.com. The Dec 15 release ran over 23 thousand backend and 13 thousand frontend tests.",
    },
    next: {
      pt: "As funções que dependem de liberação da Meta (Instagram, Messenger e atribuição de anúncios) estão prontas, mas desligadas até a aprovação. Ainda não tenho número de reservas reais para mostrar.",
      en: "The features that depend on Meta approval (Instagram, Messenger and ad attribution) are built but switched off until approval. I don't have real booking numbers to show yet.",
    },
    metrics: [
      { value: "399", label: { pt: "rotas de API no módulo", en: "API routes in the module" }, source: "contagem das rotas de API no código do módulo de atendimento" },
      { value: "118", label: { pt: "módulos no núcleo, sem dependência entre eles", en: "core modules, with no dependencies between them" }, source: "documento interno da Kinid: arquitetura do atendimento; código do serviço de atendimento" },
      { value: "7", label: { pt: "hotéis na rede que pediu o produto", en: "hotels in the network that asked for it" }, source: "documento interno da Kinid: plano de 16/11/2026" },
    ],
    sources: [
      "documento interno da Kinid: fases do atendimento",
      "documento interno da Kinid: publicação de 15/12/2026",
      "documento interno da Kinid: apresentação de 02/10/2026",
    ],
  },

  {
    slug: "vitrine",
    org: "Kinid Tech",
    short: "Vitrine",
    kind: { pt: "CRM · WhatsApp e Meta", en: "CRM · WhatsApp and Meta" },
    title: { pt: "Vitrine", en: "Vitrine" },
    tagline: {
      pt: "CRM e site para corretores e imobiliárias, com distribuição automática de leads pelo WhatsApp e anúncios da Meta entrando direto no funil.",
      en: "A CRM and website for real-estate agents and agencies, with automatic lead distribution over WhatsApp and Meta ads flowing straight into the funnel.",
    },
    year: "2026",
    role: {
      pt: "Coautor, com outro engenheiro. Fiquei com a distribuição de leads e as integrações",
      en: "Co-author, with another engineer. I owned lead distribution and the integrations",
    },
    context: {
      pt: "Kinid Tech. Em agosto de 2026, uma rede imobiliária com quatro filiais decidiu trocar o CRM que pagava pelo Vitrine. Ela tinha seis funis e cerca de 6.300 leads.",
      en: "Kinid Tech. In August 2026, a real-estate network with four branches decided to replace the CRM it paid for with Vitrine. It had six funnels and about 6,300 leads.",
    },
    status: {
      pt: "Em produção numa rede imobiliária desde set/2026",
      en: "In production at a real-estate network since Sep 2026",
    },
    stack: ["FastAPI", "PostgreSQL", "React", "WhatsApp Cloud API", "Meta Lead Ads"],
    links: [{ label: { pt: "Site do produto", en: "Product site" }, href: "https://vitrine.id" }],
    cover: {
      src: vCrm,
      frame: "browser",
      url: "vitrine.id/…/painel/crm",
      alt: {
        pt: "CRM do Vitrine em quadro, com leads por etapa, valores e as tarefas da semana (imobiliária fictícia).",
        en: "Vitrine's board-style CRM, with leads by stage, values and this week's tasks (fictional agency).",
      },
    },
    tint: "#99d8b6",
    highlights: [
      { value: "6.277", label: { pt: "leads contados no quadro do CRM, que antes somava só os 4.000 mais recentes", en: "leads counted on the CRM board, which used to add up only the 4,000 most recent" }, source: "documento interno da Kinid: levantamento de valor de 16/09/2026" },
      { value: "208", label: { pt: "entregas contadas no código entre maio e setembro, 98 pedidas pelo cliente", en: "deliveries counted in the code between May and September, 98 requested by the customer" }, source: "documento interno da Kinid: levantamento de valor de 16/09/2026, p.1" },
      { value: "4.087", label: { pt: "testes automatizados cobrindo essas entregas", en: "automated tests covering those deliveries" }, source: "documento interno da Kinid: levantamento de valor de 16/09/2026" },
    ],
    summary: {
      pt: "O Vitrine dá a cada corretor e a cada imobiliária uma página pública com os imóveis e, por trás dela, um CRM em quadro, com comissões, metas, agenda e a roleta que distribui os leads entre os corretores. Construí o produto junto com outro engenheiro. Fiquei com a distribuição de leads e com as integrações: WhatsApp, os formulários de anúncio da Meta e a migração do CRM que a rede usava antes.",
      en: "Vitrine gives every agent and every agency a public page with their listings and, behind it, a board-style CRM with commissions, goals, a calendar and the lead roulette that distributes leads among agents. I built the product together with another engineer. I owned lead distribution and the integrations: WhatsApp, Meta's ad lead forms and the migration from the CRM the network used before.",
    },
    problem: {
      pt: "Lead de imóvel precisa de resposta rápida. A rede tinha equipes por filial, campanhas diferentes na Meta e corretores que nem sempre estão livres, e cada lead precisava chegar à pessoa certa, com prazo para aceitar e sem se perder no caminho. A troca de CRM também não podia parar as vendas.",
      en: "Real-estate leads need a fast reply. The network had teams per branch, different campaigns on Meta and agents who aren't always free, and every lead had to reach the right person, with a deadline to accept it and without getting lost along the way. Switching CRMs also couldn't stop sales.",
    },
    decisions: [
      {
        title: { pt: "Roleta por equipe e por campanha", en: "A roulette per team and per campaign" },
        body: {
          pt: "A roleta decide quem recebe cada lead: rodízio na ordem, rodízio com peso, quem está mais livre ou quem aceitar primeiro. Cada equipe e cada campanha da Meta pode ter a sua. O corretor recebe a oferta no WhatsApp e tem um prazo para aceitar. Se o prazo passa, o lead vai para o próximo da fila.",
          en: "The roulette decides who gets each lead: round robin, weighted round robin, whoever is least busy or whoever accepts first. Each team and each Meta campaign can have its own. The agent gets the offer on WhatsApp and has a deadline to accept it. If the deadline passes, the lead goes to the next person in line.",
        },
      },
      {
        title: { pt: "Leads da Meta entram sozinhos", en: "Meta leads come in on their own" },
        body: {
          pt: "Os formulários de anúncio da Meta chegam pelo webhook direto no CRM, já com a campanha, e caem na roleta certa. O app passou pela revisão da Meta em 15/09/2026 para mensagens de WhatsApp, páginas e formulários de leads.",
          en: "Meta's ad lead forms arrive through the webhook straight into the CRM, already tagged with the campaign, and land in the right roulette. The app passed Meta's review on Sep 15, 2026 for WhatsApp messaging, pages and lead forms.",
        },
      },
      {
        title: { pt: "O WhatsApp da própria imobiliária", en: "The agency's own WhatsApp number" },
        body: {
          pt: "Cada imobiliária conecta o próprio número pelo cadastro incorporado da Meta, sem passar senha para ninguém. Para quem ainda usava uma API não oficial, a conexão se recupera sozinha quando cai.",
          en: "Each agency connects its own number through Meta's embedded signup, without handing a password to anyone. For those still on an unofficial API, the connection recovers on its own when it drops.",
        },
      },
      {
        title: { pt: "Trocar de CRM sem parar as vendas", en: "Switching CRMs without stopping sales" },
        body: {
          pt: "Importamos funis, etapas e leads do CRM anterior e mantivemos uma ponte em tempo real com ele durante a transição, para a equipe não ter que mudar tudo num dia só.",
          en: "We imported funnels, stages and leads from the previous CRM and kept a real-time bridge to it during the transition, so the team didn't have to switch everything in a single day.",
        },
      },
      {
        title: { pt: "Quadro montado no servidor", en: "A board built on the server" },
        body: {
          pt: "O quadro do CRM somava só os 4.000 leads mais recentes, porque fazia a conta no navegador. Passamos a montar o quadro, os filtros e as contagens no servidor, e os números passaram a bater com a base inteira.",
          en: "The CRM board only added up the 4,000 most recent leads, because it did the math in the browser. We moved the board, filters and counts to the server, and the numbers started matching the whole database.",
        },
      },
    ],
    architecture: {
      caption: {
        pt: "O caminho de um lead, do anúncio até o funil do corretor que aceitou.",
        en: "The path of one lead, from the ad to the funnel of the agent who accepted it.",
      },
      nodes: [
        { id: "ad", label: { pt: "Anúncio na Meta", en: "Meta ad" }, sub: { pt: "formulário de lead", en: "lead form" }, col: 0, row: 0, kind: "client" },
        { id: "page", label: { pt: "Página do corretor", en: "Agent's page" }, sub: { pt: "vitrine.id", en: "vitrine.id" }, col: 0, row: 1, kind: "client" },
        { id: "api", label: { pt: "API", en: "API" }, sub: { pt: "webhook · campanha", en: "webhook · campaign" }, col: 1, row: 1, kind: "service" },
        { id: "roleta", label: { pt: "Roleta", en: "Roulette" }, sub: { pt: "equipe · peso · prazo", en: "team · weight · deadline" }, col: 2, row: 1, kind: "guard" },
        { id: "wa", label: { pt: "WhatsApp", en: "WhatsApp" }, sub: { pt: "oferta ao corretor", en: "offer to the agent" }, col: 3, row: 0, kind: "service" },
        { id: "agent", label: { pt: "Corretor", en: "Agent" }, sub: { pt: "aceita ou passa", en: "accepts or passes" }, col: 4, row: 0, kind: "client" },
        { id: "crm", label: { pt: "CRM", en: "CRM" }, sub: { pt: "funil do corretor", en: "agent's funnel" }, col: 4, row: 1, kind: "store" },
      ],
      edges: [
        { from: "ad", to: "api", step: 1 },
        { from: "page", to: "api", step: 1 },
        { from: "api", to: "roleta", step: 2 },
        { from: "roleta", to: "wa", step: 3 },
        { from: "wa", to: "agent", step: 4 },
        { from: "agent", to: "crm", step: 5 },
      ],
      steps: [
        { pt: "O lead chega pelo formulário de um anúncio da Meta ou pela página do corretor.", en: "The lead arrives through a Meta ad form or through the agent's page." },
        { pt: "A API identifica a campanha e escolhe a roleta da equipe.", en: "The API identifies the campaign and picks the team's roulette." },
        { pt: "A roleta escolhe o corretor e manda a oferta pelo WhatsApp, com prazo para aceitar.", en: "The roulette picks an agent and sends the offer on WhatsApp, with a deadline to accept." },
        { pt: "Se ele não aceita a tempo, o lead passa para o próximo da fila.", en: "If the agent doesn't accept in time, the lead goes to the next in line." },
        { pt: "Aceito, o lead entra no funil do corretor, com a origem registrada.", en: "Once accepted, the lead enters the agent's funnel, with its source recorded." },
      ],
    },
    gallery: [
      {
        src: vRoleta,
        frame: "browser",
        url: "…/painel/roleta",
        alt: { pt: "Configuração da roleta: modo de distribuição, funil de entrada e prazos para o corretor aceitar.", en: "Roulette settings: distribution mode, entry funnel and deadlines for the agent to accept." },
        caption: { pt: "A roleta: quem recebe o lead e em quanto tempo precisa aceitar.", en: "The roulette: who gets the lead and how long they have to accept." },
      },
      {
        src: vDistribuicao,
        frame: "browser",
        url: "…/painel/distribuicao",
        alt: { pt: "Fila de distribuição ao vivo com a ordem dos corretores e quem é o próximo.", en: "Live distribution queue with the agents' order and who is next." },
        caption: { pt: "A fila ao vivo, com quem é o próximo.", en: "The live queue, showing who is next." },
      },
      {
        src: vMetas,
        frame: "browser",
        url: "…/painel/metas",
        alt: { pt: "Metas da imobiliária com o realizado no período, o ritmo esperado e o resultado por pessoa.", en: "Agency goals with results for the period, the expected pace and results per person." },
        caption: { pt: "Metas da casa e de cada corretor.", en: "Goals for the agency and for each agent." },
      },
      {
        src: vAutomacao,
        frame: "browser",
        url: "…/painel/automacao",
        alt: { pt: "Regras de automação que movem leads parados para outra etapa do funil.", en: "Automation rules that move stalled leads to another funnel stage." },
        caption: { pt: "Automação para lead parado.", en: "Automation for stalled leads." },
      },
      {
        src: vVisao,
        frame: "browser",
        url: "…/painel",
        alt: { pt: "Visão geral da imobiliária com corretores, imóveis ativos e o funil de cada corretor.", en: "Agency overview with agents, active listings and each agent's funnel." },
        caption: { pt: "Visão da imobiliária: corretores, imóveis ativos e o funil de cada um.", en: "Agency view: agents, active listings and each one's funnel." },
      },
    ],
    result: {
      pt: "A rede usa o Vitrine desde setembro de 2026. Num levantamento de maio a setembro, contei 208 entregas no código, 98 delas pedidas pelo cliente, cobertas por 4.087 testes automatizados. É trabalho de equipe. A parte de distribuição e integrações foi a minha.",
      en: "The network has used Vitrine since September 2026. In a review covering May to September, I counted 208 deliveries in the code, 98 of them requested by the customer, covered by 4,087 automated tests. It's teamwork. The distribution and integration side was mine.",
    },
    nextLabel: { pt: "Depois", en: "After that" },
    next: {
      pt: "No fim de setembro fui para o PMS da Halugo, e o outro engenheiro seguiu com o Vitrine.",
      en: "At the end of September I moved to the Halugo PMS, and the other engineer carried on with Vitrine.",
    },
    metrics: [
      { value: "432", label: { pt: "rotas de API do Vitrine", en: "Vitrine API routes" }, source: "contagem das rotas de API no código do Vitrine" },
      { value: "204", label: { pt: "commits meus nos arquivos do Vitrine no backend (o outro engenheiro: 171)", en: "commits of mine to Vitrine's backend files (the other engineer: 171)" }, source: "histórico de commits dos arquivos do Vitrine, por autor" },
      { value: "15/09", label: { pt: "aprovação do app na revisão da Meta (2026)", en: "app approved in Meta's review (2026)" }, source: "documento interno da Kinid: relatório pós-verificação da Meta (15/12/2026), que registra a aprovação de 15/09/2026" },
    ],
    sources: [
      "documento interno da Kinid: levantamento de valor do Vitrine de 16/09/2026",
      "histórico de commits da Kinid, por autor",
    ],
  },

  {
    slug: "cloudin-ia",
    org: "CloudIn",
    short: "CloudIn",
    kind: { pt: "IA · voz e AWS", en: "AI · voice and AWS" },
    title: { pt: "IA do CloudIn", en: "CloudIn AI" },
    tagline: {
      pt: "Backend de IA para hotéis. Cada hotel tem a própria base de conhecimento, o hóspede pergunta por texto ou voz, a IA controla o quarto e há limites para a conta da OpenAI não estourar.",
      en: "An AI backend for hotels. Each hotel has its own knowledge base, guests ask by text or voice, the AI controls the room and there are limits so the OpenAI bill doesn't blow up.",
    },
    year: "2026",
    role: {
      pt: "Tech lead · autor do backend de IA e da operação na AWS",
      en: "Tech lead · author of the AI backend and its AWS operations",
    },
    context: {
      pt: "CloudIn, plataforma para hotéis com cardápio digital e controle do quarto pelo celular. O app web foi feito por outros engenheiros; a camada de IA é minha.",
      en: "CloudIn, a hotel platform with a digital menu and in-room control from the phone. Other engineers built the web app; the AI layer is mine.",
    },
    status: {
      pt: "Em produção desde 2026",
      en: "In production since 2026",
    },
    stack: ["FastAPI", "OpenAI Responses API", "file_search", "Whisper", "Firebase RTDB", "AWS EB + ALB + ASG"],
    tint: "#88cada",
    highlights: [
      { value: "~20", label: { pt: "hotéis configurados, cada um com a própria base de conhecimento", en: "hotels configured, each with its own knowledge base" }, source: "código da IA do CloudIn: hotéis cadastrados" },
      { value: "1 dia", label: { pt: "para migrar da Assistants para a Responses API", en: "to migrate from the Assistants to the Responses API" }, source: "código da IA do CloudIn e anotações do projeto de 23 e 24/09/2026" },
      { value: "3", label: { pt: "camadas de limite de gasto: por IP, por hotel e global", en: "spending limit layers: per IP, per hotel and global" }, source: "código da IA do CloudIn: limites de gasto" },
    ],
    summary: {
      pt: "O hóspede lê o QR code do quarto e pergunta por texto ou áudio: horário do café, cardápio, tábua de maré, telefone da recepção. A assistente responde em português, inglês ou espanhol com o conteúdo daquele hotel e também liga o ar, ajusta a temperatura e acende as luzes. Escrevi o backend inteiro em FastAPI, a ingestão do conteúdo de cada hotel, os limites de gasto e os runbooks de operação na AWS.",
      en: "Guests scan the room's QR code and ask by text or audio: breakfast hours, the menu, the tide table, the front desk's number. The assistant answers in Portuguese, English or Spanish using that hotel's content, and it also turns on the AC, sets the temperature and switches on the lights. I wrote the whole FastAPI backend, the ingestion of each hotel's content, the spending limits and the AWS runbooks.",
    },
    problem: {
      pt: "O widget é público e não tem login, então qualquer pessoa consegue chamar a API. A conta da OpenAI era pré-paga, e um abuso viraria prejuízo na hora. Cada hotel só pode receber respostas sobre ele mesmo. E, para economizar, a infraestrutura dividia o balanceador com outros produtos.",
      en: "The widget is public and has no login, so anyone can call the API. The OpenAI account was prepaid, and abuse would turn into a loss right away. Each hotel can only get answers about itself. And, to save money, the infrastructure shared its load balancer with other products.",
    },
    decisions: [
      {
        title: { pt: "Validar o hotel antes de gastar", en: "Validate the hotel before spending" },
        body: {
          pt: "A chave do hotel é conferida antes de qualquer chamada paga (embedding, Whisper ou modelo). Chave vazia, grande demais ou de hotel que não existe recebe 404 na hora. A busca usa só o vector store daquele hotel, e cache e contadores são separados por hotel.",
          en: "The hotel key is checked before any paid call (embedding, Whisper or model). An empty key, an oversized one or one for a hotel that doesn't exist gets a 404 right away. Retrieval uses only that hotel's vector store, and cache and counters are kept per hotel.",
        },
      },
      {
        title: { pt: "Limites por IP, por hotel e global", en: "Limits per IP, per hotel and global" },
        body: {
          pt: "Há limites por IP (por minuto, por dia e em dólares), por hotel e um teto global diário. No áudio, o custo do Whisper no pior caso é reservado antes de transcrever. Quando a OpenAI responde que não há saldo, a chamada não é repetida. Um pedido bloqueado recebe uma mensagem educada e não gera nenhuma chamada paga.",
          en: "There are limits per IP (per minute, per day and in dollars), per hotel, and a global daily ceiling. For audio, the worst-case Whisper cost is reserved before transcribing. When OpenAI says there's no quota left, the call isn't retried. A blocked request gets a polite message and triggers no paid calls.",
        },
      },
      {
        title: { pt: "Cache só com resposta comprovada", en: "Cache only for answers backed by the content" },
        body: {
          pt: "Perguntas parecidas (cosseno ≥ 0,90, por hotel e idioma) reaproveitam a resposta, mas ela só entra no cache se os horários, preços e negativas aparecerem nos trechos recuperados. O limiar começou em 0,85 e subiu depois que 'check-in' e 'check-out' foram tratados como a mesma pergunta num teste.",
          en: "Similar questions (cosine ≥ 0.90, per hotel and language) reuse the answer, but it only enters the cache if its times, prices and negatives appear in the retrieved passages. The threshold started at 0.85 and went up after 'check-in' and 'check-out' were treated as the same question in a test.",
        },
      },
      {
        title: { pt: "Migração para a Responses API no mesmo dia", en: "Moving to the Responses API the same day" },
        body: {
          pt: "Quando a OpenAI desligou a Assistants API, todas as conversas começaram a falhar. Migrei o chat para a Responses API no mesmo dia, aproveitando os vector stores sem reindexar nada, com limite de turnos e de tokens por conversa e a versão anterior pronta para voltar.",
          en: "When OpenAI shut down the Assistants API, every conversation started failing. I moved the chat to the Responses API the same day, reusing the vector stores with no re-indexing, with per-conversation turn and token caps and the previous version ready to roll back to.",
        },
      },
      {
        title: { pt: "A máquina nova que não entrava no balanceador", en: "The new machine that never joined the load balancer" },
        body: {
          pt: "A IA caiu duas vezes porque a máquina foi trocada e a nova não entrou no balanceador compartilhado. Liguei o target group ao Auto Scaling Group, que passou a registrar e remover instâncias sozinho, apliquei o mesmo ao outro produto do balanceador e escrevi o runbook de diagnóstico.",
          en: "The AI went down twice because its machine was replaced and the new one never joined the shared load balancer. I attached the target group to the Auto Scaling Group, which now registers and removes instances on its own, applied the same fix to the other product on that balancer and wrote the diagnosis runbook.",
        },
      },
    ],
    architecture: {
      caption: {
        pt: "Uma pergunta passo a passo. Cada guarda roda antes da próxima chamada que custa dinheiro.",
        en: "One question, step by step. Each guard runs before the next call that costs money.",
      },
      nodes: [
        { id: "guest", label: { pt: "Hóspede", en: "Guest" }, sub: { pt: "QR do quarto", en: "room QR" }, col: 0, row: 1, kind: "client" },
        { id: "tenant", label: { pt: "Valida o hotel", en: "Validate hotel" }, sub: { pt: "antes de gastar", en: "before spending" }, col: 1, row: 1, kind: "guard" },
        { id: "whisper", label: { pt: "Whisper", en: "Whisper" }, sub: { pt: "voz para texto", en: "voice to text" }, col: 2, row: 0, kind: "model" },
        { id: "limits", label: { pt: "Limites", en: "Limits" }, sub: { pt: "IP · hotel · global", en: "IP · hotel · global" }, col: 2, row: 1, kind: "guard" },
        { id: "cache", label: { pt: "Cache semântico", en: "Semantic cache" }, sub: { pt: "≥ 0,90 por hotel", en: "≥ 0.90 per hotel" }, col: 3, row: 0, kind: "store" },
        { id: "rag", label: { pt: "Responses API", en: "Responses API" }, sub: { pt: "file_search", en: "file_search" }, col: 3, row: 1, kind: "model" },
        { id: "kb", label: { pt: "Vector store", en: "Vector store" }, sub: { pt: "só deste hotel", en: "this hotel only" }, col: 4, row: 1, kind: "store" },
        { id: "tools", label: { pt: "Ferramentas", en: "Tools" }, sub: { pt: "ar · TV · luz · maré", en: "AC · TV · lights · tide" }, col: 3, row: 2, kind: "service" },
        { id: "room", label: { pt: "Quarto", en: "Room" }, sub: { pt: "comando via Firebase", en: "command via Firebase" }, col: 4, row: 2, kind: "client" },
      ],
      edges: [
        { from: "guest", to: "tenant", step: 1 },
        { from: "tenant", to: "limits", step: 2 },
        { from: "limits", to: "whisper", step: 2 },
        { from: "limits", to: "cache", step: 3 },
        { from: "whisper", to: "cache", step: 3 },
        { from: "limits", to: "rag", step: 4 },
        { from: "rag", to: "kb", step: 4 },
        { from: "rag", to: "tools", step: 5 },
        { from: "tools", to: "room", step: 5 },
      ],
      steps: [
        { pt: "A pergunta chega por texto ou áudio, com a chave do hotel no cabeçalho. Hotel desconhecido é recusado aqui, antes de qualquer custo.", en: "The question arrives as text or audio, with the hotel key in the header. An unknown hotel is refused here, before any cost." },
        { pt: "Os limites por IP, por hotel e global são conferidos. No áudio, o custo do Whisper é reservado antes de ele transcrever.", en: "The per-IP, per-hotel and global limits are checked. For audio, the Whisper cost is reserved before it transcribes." },
        { pt: "Se a mesma pergunta já foi respondida com base no conteúdo, a resposta sai do cache.", en: "If the same question was already answered from the content, the answer comes from the cache." },
        { pt: "Se não, a Responses API busca só no vector store daquele hotel.", en: "If not, the Responses API searches only that hotel's vector store." },
        { pt: "Para controlar o quarto, a IA chama uma ferramenta, que grava o comando para a controladora.", en: "To control the room, the AI calls a tool that writes the command for the room controller." },
      ],
    },
    result: {
      pt: "O backend tem cerca de 20 hotéis configurados, cada um com o conteúdo sincronizado num vector store próprio e uma limpeza mensal de arquivos órfãos. Depois da correção do balanceador, a troca de máquina deixou de derrubar a IA. A latência é medida quatro vezes por dia, com alerta se o P90 passar de 30 s.",
      en: "The backend has about 20 hotels configured, each with its content synced to its own vector store and a monthly cleanup of orphaned files. After the load balancer fix, machine replacements stopped taking the AI down. Latency is measured four times a day, with an alert if P90 goes over 30 s.",
    },
    next: {
      pt: "Os testes de isolamento e de prompt injection ainda são esqueletos marcados como pulados. É a primeira coisa que eu faria hoje.",
      en: "The isolation and prompt-injection tests are still skeletons marked as skipped. It's the first thing I would do today.",
    },
    metrics: [
      { value: "48", label: { pt: "rotas na API", en: "API routes" }, source: "contagem das rotas de API no código da IA do CloudIn" },
      { value: "3", label: { pt: "idiomas, por texto e por voz", en: "languages, by text and by voice" }, source: "código da IA do CloudIn: chat por texto e por áudio" },
      { value: "34", label: { pt: "versões publicadas entre março e maio de 2026", en: "releases shipped between March and May 2026" }, source: "pacotes de deploy v2 a v36 (v19 ausente)" },
    ],
    sources: ["runbook interno do CloudIn (diagnóstico de 503)"],
  },

  {
    slug: "tcc-inflacao-veiculos",
    org: "CESAR School",
    short: { pt: "TCC", en: "Thesis" },
    kind: { pt: "ML · séries temporais", en: "ML · time series" },
    title: { pt: "Previsão da inflação de veículos", en: "Forecasting vehicle inflation" },
    tagline: {
      pt: "Meu TCC em Ciência da Computação: modelos econométricos e de machine learning para prever o IPCA de automóveis novos no Brasil.",
      en: "My Computer Science thesis: econometric and machine learning models to forecast new-car inflation in Brazil.",
    },
    year: "2025-26",
    role: { pt: "Autor (trabalho individual)", en: "Author (solo work)" },
    context: {
      pt: "CESAR School. Orientação da Profa. Natacha Brasileiro e coorientação da Profa. Gabrielle Canalle. Defendido em 6 de julho de 2026.",
      en: "CESAR School. Advised by Prof. Natacha Brasileiro and co-advised by Prof. Gabrielle Canalle. Defended on July 6, 2026.",
    },
    status: { pt: "Defendido · jul/2026", en: "Defended · Jul 2026" },
    stack: ["Python", "scikit-learn", "statsmodels", "XGBoost", "LightGBM", "ruptures", "Streamlit", "Plotly"],
    links: [{ label: { pt: "Código no GitHub", en: "Code on GitHub" }, href: "https://github.com/Caiobadv/TCC" }],
    cover: {
      src: tRmse,
      frame: "bare",
      alt: {
        pt: "Gráfico do RMSE de cada modelo nos horizontes de 1, 3 e 6 meses; todos abaixo do modelo ingênuo.",
        en: "Chart of each model's RMSE at 1, 3 and 6-month horizons; all below the naive baseline (chart in Portuguese).",
      },
    },
    tint: "#b4a7df",
    highlights: [
      { value: "−19,1%", label: { pt: "de erro (RMSE) da combinação final em relação ao modelo ingênuo", en: "error (RMSE) of the final combination compared with the naive model" }, source: "resultados_modelagem/34_tabela_final_comparativa.csv (0,8407 vs 1,0387)" },
      { value: "132", label: { pt: "meses de dados de 5 fontes públicas", en: "months of data from 5 public sources" }, source: "documentação do TCC: seção de dados" },
      { value: "3", label: { pt: "vazamentos de dados achados e corrigidos na auditoria", en: "data leaks found and fixed in the audit" }, source: "notas do repositório do TCC; apresentação da defesa, slide 7" },
    ],
    summary: {
      pt: "Prever o preço do carro novo ajuda montadora, concessionária e Banco Central. Montei um painel mensal de janeiro de 2015 a dezembro de 2025 com 9 variáveis em quatro grupos (juros e crédito, câmbio e preços relacionados, produção e emplacamentos, atividade econômica) e comparei 7 modelos em horizontes de 1, 3 e 6 meses. Além de ver qual modelo erra menos, eu queria saber qual supera o modelo ingênuo com significância estatística.",
      en: "Forecasting new-car prices helps automakers, dealers and the Central Bank. I built a monthly panel from January 2015 to December 2025 with 9 variables in four groups (interest and credit, FX and related prices, production and registrations, economic activity) and compared 7 models at 1, 3 and 6-month horizons. Besides seeing which model errs least, I wanted to know which one beats the naive model with statistical significance.",
    },
    problem: {
      pt: "As séries são curtas, tem uma pandemia no meio e algumas variáveis só são publicadas semanas depois. Nessas condições é fácil chegar a um resultado bom por vazamento de informação do futuro. Na minha própria auditoria achei três: o scaler ajustado fora da validação, o SARIMAX lendo variáveis exógenas futuras e janelas de teste diferentes entre os modelos. Depois de corrigir os três, o resultado mudou de lado: antes, o modelo ingênuo ganhava.",
      en: "The series are short, there's a pandemic in the middle and some variables are only published weeks later. Under those conditions it's easy to get a good result by leaking information from the future. In my own audit I found three such leaks: the scaler fitted outside validation, SARIMAX reading future exogenous values, and test windows that differed across models. After fixing all three, the result switched sides: before, the naive model was winning.",
    },
    decisions: [
      {
        title: { pt: "Backtest na ordem do calendário", en: "A backtest in calendar order" },
        body: {
          pt: "Janela expansiva com passo de um mês e teste de fevereiro de 2021 a dezembro de 2025, com o mesmo início para todos os modelos. Cada variável é defasada pelo atraso real de publicação (IBC-Br 2 meses, produção 1, crédito 2), e o pré-processamento fica dentro do pipeline com TimeSeriesSplit.",
          en: "An expanding window with one-month steps and testing from February 2021 to December 2025, with the same start for every model. Each variable is lagged by its real publication delay (IBC-Br 2 months, production 1, credit 2), and preprocessing lives inside the pipeline with TimeSeriesSplit.",
        },
      },
      {
        title: { pt: "Detecção automática da pandemia", en: "Detecting the pandemic automatically" },
        body: {
          pt: "Em vez de escolher as datas à mão, usei detecção de pontos de mudança (PELT com kernel RBF) para marcar a fase aguda e a recuperação.",
          en: "Instead of picking dates by hand, I used change-point detection (PELT with an RBF kernel) to mark the acute phase and the recovery.",
        },
      },
      {
        title: { pt: "Significância estatística antes do ranking", en: "Statistical significance before ranking" },
        body: {
          pt: "O modelo final foi escolhido por uma regra em ordem: primeiro o teste de Diebold-Mariano (com HAC) contra o modelo ingênuo, depois o RMSE. Por isso a combinação ponderada ganhou, mesmo com o ElasticNet tendo um RMSE médio um pouco menor.",
          en: "The final model was picked by an ordered rule: first the Diebold-Mariano test (with HAC) against the naive model, then RMSE. That's why the weighted combination won, even though ElasticNet had a slightly lower mean RMSE.",
        },
      },
      {
        title: { pt: "Combinação de modelos", en: "Combining models" },
        body: {
          pt: "A combinação final é uma média do modelo ingênuo, do LASSO e do SARIMAX, com pesos proporcionais ao inverso do RMSE acumulado (Bates e Granger, 1969). Testei incluir modelos de árvore, mas eles pioravam a média e ficaram de fora.",
          en: "The final combination averages the naive model, LASSO and SARIMAX, with weights proportional to the inverse cumulative RMSE (Bates and Granger, 1969). I tried adding tree models, but they made the average worse and were left out.",
        },
      },
    ],
    architecture: {
      caption: {
        pt: "Do dado público ao teste de significância.",
        en: "From public data to the significance test.",
      },
      nodes: [
        { id: "src", label: { pt: "5 fontes públicas", en: "5 public sources" }, sub: { pt: "IBGE · BCB · +3", en: "IBGE · BCB · +3" }, col: 0, row: 1, kind: "store" },
        { id: "breaks", label: { pt: "Quebras", en: "Breaks" }, sub: { pt: "PELT + RBF", en: "PELT + RBF" }, col: 1, row: 0, kind: "guard" },
        { id: "panel", label: { pt: "Painel mensal", en: "Monthly panel" }, sub: { pt: "132 meses, 9 séries", en: "132 months, 9 series" }, col: 1, row: 1, kind: "service" },
        { id: "bt", label: { pt: "Backtest", en: "Backtest" }, sub: { pt: "janela expansiva", en: "expanding window" }, col: 2, row: 1, kind: "guard" },
        { id: "models", label: { pt: "6 modelos", en: "6 models" }, sub: { pt: "h = 1, 3, 6", en: "h = 1, 3, 6" }, col: 3, row: 1, kind: "model" },
        { id: "combo", label: { pt: "Combinação", en: "Combination" }, sub: { pt: "pesos ∝ 1/RMSE", en: "weights ∝ 1/RMSE" }, col: 4, row: 1, kind: "model" },
        { id: "dm", label: { pt: "Diebold-Mariano", en: "Diebold-Mariano" }, sub: { pt: "vs modelo ingênuo", en: "vs naive model" }, col: 4, row: 0, kind: "guard" },
        { id: "dash", label: { pt: "Dashboard", en: "Dashboard" }, sub: { pt: "Streamlit, 10 páginas", en: "Streamlit, 10 pages" }, col: 4, row: 2, kind: "client" },
      ],
      edges: [
        { from: "src", to: "panel", step: 1 },
        { from: "breaks", to: "panel", step: 2 },
        { from: "panel", to: "bt", step: 3 },
        { from: "bt", to: "models", step: 3 },
        { from: "models", to: "combo", step: 4 },
        { from: "combo", to: "dm", step: 5 },
        { from: "combo", to: "dash", step: 5 },
      ],
      steps: [
        { pt: "Séries do IBGE, do Banco Central, do IPEADATA, da FENABRAVE e da ANFAVEA viram um painel mensal com os atrasos reais de publicação.", en: "Series from IBGE, the Central Bank, IPEADATA, FENABRAVE and ANFAVEA become a monthly panel with real publication lags." },
        { pt: "A detecção de quebras marca o período da pandemia.", en: "Break detection marks the pandemic period." },
        { pt: "Todos os modelos passam pelo mesmo backtest, sem ver o futuro.", en: "Every model goes through the same backtest, without seeing the future." },
        { pt: "As previsões são combinadas com pesos que se ajustam ao erro acumulado.", en: "Forecasts are combined with weights that adapt to cumulative error." },
        { pt: "O teste de Diebold-Mariano diz se o ganho é real, e o dashboard mostra tudo.", en: "The Diebold-Mariano test says whether the gain is real, and the dashboard shows it all." },
      ],
    },
    gallery: [
      {
        src: tHeat,
        frame: "bare",
        alt: { pt: "Mapa de calor dos p-valores do teste de Diebold-Mariano entre modelos e horizontes.", en: "Heatmap of Diebold-Mariano p-values across models and horizons." },
        caption: { pt: "Diebold-Mariano: só a combinação é significativa, a 10%, em 6 meses.", en: "Diebold-Mariano: only the combination is significant, at 10%, at 6 months (chart in Portuguese)." },
      },
      {
        src: tSub,
        frame: "bare",
        alt: { pt: "Comparação do erro dos modelos por subperíodo, antes e depois da pandemia.", en: "Model error by sub-period, before and after the pandemic." },
        caption: { pt: "Com o treino congelado em 2019, o LASSO erra 22% menos que o modelo ingênuo. O XGBoost, que aparece aqui, ficou fora da comparação final.", en: "With training frozen in 2019, LASSO errs 22% less than the naive model. XGBoost, shown here, was left out of the final comparison (chart in Portuguese)." },
      },
      {
        src: tSerie,
        frame: "bare",
        alt: { pt: "Série do IPCA de automóveis novos com a previsão do SARIMAX ajustado, em três horizontes.", en: "New-car CPI series with the tuned SARIMAX forecast, at three horizons." },
        caption: { pt: "IPCA de automóveis novos e a previsão do SARIMAX ajustado, que o gráfico chama de modelo final. Ele é um dos três modelos da combinação final.", en: "New-car CPI and the forecast from the tuned SARIMAX, which the chart calls the final model. It is one of the three models in the final combination (chart in Portuguese)." },
      },
    ],
    result: {
      pt: "Todos os modelos reduziram o RMSE em relação ao modelo ingênuo, de 10% a pouco mais de 19%. A combinação ponderada ficou com RMSE médio de 0,8407 contra 1,0387 (−19,1%) e foi a única com significância estatística, a 10%, no horizonte de 6 meses (p = 0,073). Os sinais mais fortes vieram da inércia da própria série e dos preços de veículo próprio e de combustíveis.",
      en: "Every model cut RMSE compared with the naive model, by 10% to just over 19%. The weighted combination reached a mean RMSE of 0.8407 versus 1.0387 (−19.1%) and was the only one with statistical significance, at 10%, at the 6-month horizon (p = 0.073). The strongest signals came from the series' own inertia and from vehicle-ownership and fuel prices.",
    },
    next: {
      pt: "Os intervalos de 95% cobriram só de 77% a 80% dos casos. Antes de usar isso para tomar decisão, eu testaria intervalos conformais.",
      en: "The 95% intervals covered only 77% to 80% of cases. Before using this to make decisions, I would test conformal intervals.",
    },
    metrics: [
      { value: "0,8407", label: { pt: "RMSE médio da combinação (modelo ingênuo: 1,0387)", en: "mean RMSE of the combination (naive model: 1.0387)" }, source: "34_tabela_final_comparativa.csv" },
      { value: "p = 0,073", label: { pt: "Diebold-Mariano em h = 6", en: "Diebold-Mariano at h = 6" }, source: "38_combinacao_linear_metricas.csv" },
      { value: "91", label: { pt: "páginas na monografia", en: "pages in the thesis" }, source: "ficha_catalografica_cip.html" },
    ],
    sources: ["repo do TCC: números finais, re-run de 09 e 10/06/2026"],
  },
];

if (process.env.NODE_ENV !== "production" && cases.map((c) => c.slug).join() !== caseSlugs.join()) {
  throw new Error("cases.ts e slugs.ts estão fora de sincronia (ordem ou slugs)");
}

export function getCase(slug: string) {
  return cases.find((c) => c.slug === slug);
}

/** Separador de milhar e decimal conforme o idioma (os valores no arquivo estão em pt-BR). */
export function localizeNumber(value: string, locale: "pt" | "en") {
  if (locale === "pt") return value;
  return value
    .replace(/(\d)\.(\d{3})/g, "$1\u0000$2")
    .replace(/(\d),(\d)/g, "$1.$2")
    .replace(/\u0000/g, ",")
    .replace(/1 dia/, "1 day")
    .replace(/(\d) mil\b/, "$1k")
    // só data de verdade (dia 01 a 31, mês 01 a 12): "78/79" é uma contagem, não uma data
    .replace(/^(0[1-9]|[12]\d|3[01])\/(0[1-9]|1[0-2])$/, (_, d: string, m: string) => `${MONTHS_EN[Number(m) - 1]} ${Number(d)}`);
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
