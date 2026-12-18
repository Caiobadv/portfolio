import type { L } from "@/i18n/config";
import type { ExperienceItem, SideProject } from "./types";

import rHome from "@/assets/work/reinvent/home.webp";
import ssShow from "@/assets/work/roblox/superstar-show.webp";
import ssPraca from "@/assets/work/roblox/superstar-praca.webp";

export const bio: { lede: L; body: L[] } = {
  lede: {
    pt: "Sou engenheiro de software em Recife. Escrevo principalmente backend, em Python e Postgres, mas costumo levar o produto até a tela e até o deploy.",
    en: "I'm a software engineer in Recife, Brazil. I mostly write backend, in Python and Postgres, but I usually take the product all the way to the screen and to deployment.",
  },
  body: [
    {
      pt: "Sou cofundador do Esquadro, um sistema de gestão de manutenção. Ele roda numa indústria desde julho de 2026 e, desde dezembro, também num hotel. A parte técnica é toda minha; meu sócio cuida da manutenção e das vendas.",
      en: "I'm a co-founder of Esquadro, a maintenance management system. It has run in a factory since July 2026 and, since December, in a hotel too. The technical side is all mine; my partner handles maintenance and sales.",
    },
    {
      pt: "Também sou tech lead na Kinid Tech, onde escrevi a maior parte do backend, do PMS de hotelaria e do Halugo Concierge. Me formei em Ciência da Computação na CESAR School em 2026.",
      en: "I'm also tech lead at Kinid Tech, where I wrote most of the backend, the hotel PMS and Halugo Concierge. I graduated in Computer Science from CESAR School in 2026.",
    },
  ],
};

export const experience: ExperienceItem[] = [
  {
    org: "Esquadro",
    href: "https://esquadro.vercel.app/site",
    role: { pt: "Cofundador e engenheiro", en: "Co-founder and engineer" },
    period: { pt: "jul 2026 · hoje", en: "Jul 2026 · now" },
    body: {
      pt: "Escrevi a plataforma inteira: API, painel, app do técnico que funciona sem sinal, app Android e assistente de IA. Cada setor entra como um módulo, e o cliente só vê o dele.",
      en: "I wrote the whole platform: API, dashboard, a technician app that works with no signal, Android app and AI assistant. Each sector comes in as a module, and each customer only sees their own.",
    },
    tags: ["Next.js", "FastAPI", "RLS", "PWA"],
  },
  {
    org: "Kinid Tech",
    role: { pt: "Tech lead", en: "Tech lead" },
    period: { pt: "mai 2026 · hoje", en: "May 2026 · now" },
    body: {
      pt: "Plataforma imobiliária e hoteleira. Migrei o backend do Firebase para FastAPI e Postgres na AWS e sou o principal autor dele (1.796 commits, 69%). Escrevi a maior parte do PMS e do Halugo Concierge, fiz a distribuição de leads e as integrações do Vitrine e cuido da infraestrutura e do deploy.",
      en: "Real-estate and hospitality platform. I moved the backend from Firebase to FastAPI and Postgres on AWS and I'm its main author (1,796 commits, 69%). I wrote most of the PMS and Halugo Concierge, built Vitrine's lead distribution and integrations, and run the infrastructure and deployment.",
    },
    tags: ["FastAPI", "PostgreSQL", "AWS", "OpenAI", "React"],
  },
  {
    org: "CloudIn",
    role: { pt: "Tech lead", en: "Tech lead" },
    period: { pt: "2026", en: "2026" },
    body: {
      pt: "Plataforma para hotéis. Fiz o backend de IA (base de conhecimento por hotel, voz, controle do quarto e limites de gasto) e cuido da operação dele na AWS.",
      en: "Hotel platform. I built the AI backend (a knowledge base per hotel, voice, room control and spending limits) and run its AWS operations.",
    },
    tags: ["FastAPI", "OpenAI", "AWS"],
  },
  {
    org: "PEMUN VI",
    role: { pt: "Secretário de Tecnologia e Inovação (voluntário)", en: "Secretary of Technology and Innovation (volunteer)" },
    period: { pt: "2023 · 2024", en: "2023 · 2024" },
    body: {
      pt: "Fiz o site oficial do evento com mais duas pessoas e fui mentor no hackathon MarathOnu2030.",
      en: "Built the event's official website with two other people and was a mentor at the MarathOnu2030 hackathon.",
    },
  },
];

type CourseProject = {
  title: string | L;
  meta: L;
  body: L;
  stack: string[];
  repo?: string;
  sources: string[];
};

export const education = {
  school: "CESAR School",
  href: "https://www.cesar.school",
  degree: { pt: "Bacharelado em Ciência da Computação", en: "B.Sc. in Computer Science" } as L,
  period: "2022 · 2026",
  note: {
    pt: "Entrei em 2022.2 e concluí em 2026.1. O TCC, sobre previsão da inflação de veículos, foi defendido em julho de 2026.",
    en: "I started in 2022.2 and finished in 2026.1. My thesis, on forecasting vehicle inflation, was defended in July 2026.",
  } as L,
  thesisSlug: "tcc-inflacao-veiculos" as const,
  // fontes: declaração de monitoria de PIF (2024.1); edital de monitoria 2024.2 e material da monitoria de BD (set/2024 a jan/2025)
  roles: [
    {
      title: { pt: "Monitor de Banco de Dados", en: "Teaching assistant, Databases" } as L,
      period: "2024.2",
      body: {
        pt: "Ajudei a corrigir as atividades de modelagem conceitual e lógica e tirei dúvidas da turma.",
        en: "I helped grade the conceptual and logical modeling assignments and answered the class's questions.",
      } as L,
    },
    {
      title: { pt: "Monitor de Programação Imperativa e Funcional", en: "Teaching assistant, Imperative and Functional Programming" } as L,
      period: "2024.1",
      body: {
        pt: "60 horas de monitoria. Escrevi um script em Python que corrigia as entregas das listas automaticamente.",
        en: "60 hours as a TA. I wrote a Python script that graded the assignment submissions automatically.",
      } as L,
    },
    {
      title: { pt: "Representante de turma", en: "Class representative" } as L,
      period: "2024.1",
      body: {
        pt: "Fiz a ponte entre a turma e a coordenação do curso.",
        en: "I was the link between the class and the program's coordinators.",
      } as L,
    },
  ],
  projects: [
    {
      title: "Citi Bike NYC",
      meta: { pt: "Fundamentos de Big Data · 2026.1 · equipe de 7", en: "Big Data Fundamentals · 2026.1 · team of 7" },
      body: {
        pt: "Lago de dados em camadas (bronze, prata e ouro) com PySpark e Delta Lake sobre as viagens de bicicleta de Nova York. Minha parte foi a previsão de demanda por estação em Spark MLlib, com erro de 9% a 14% menor que o melhor baseline.",
        en: "A layered data lake (bronze, silver and gold) with PySpark and Delta Lake over New York's bike trips. My part was per-station demand forecasting in Spark MLlib, with 9% to 14% lower error than the best baseline.",
      },
      stack: ["PySpark", "Delta Lake", "Spark MLlib", "Docker"],
      repo: "https://github.com/anabxalves/citibike-bigdata",
      sources: ["notebooks/06_predictive_model.ipynb"],
    },
    {
      title: { pt: "Infra resiliente e monitorada", en: "Resilient, monitored infrastructure" },
      meta: { pt: "Administração e Integração de Sistemas · 2026.1 · equipe", en: "Systems Administration and Integration · 2026.1 · team" },
      body: {
        pt: "Nginx balanceando duas réplicas com failover automático, Postgres com volume persistente e monitoramento por container com cAdvisor, Prometheus e Grafana. Um script sobe tudo do zero em Docker ou Podman.",
        en: "Nginx load-balancing two replicas with automatic failover, Postgres on a persistent volume and per-container monitoring with cAdvisor, Prometheus and Grafana. One script brings it all up from scratch on Docker or Podman.",
      },
      stack: ["Nginx", "Docker", "Prometheus", "Grafana"],
      sources: ["repo do trabalho (README e compose)"],
    },
    {
      title: { pt: "Sistema do PEMUN", en: "PEMUN system" },
      meta: { pt: "Banco de Dados · 2024.1 · equipe de 3", en: "Databases · 2024.1 · team of 3" },
      body: {
        pt: "Inscrições, comitês e delegados de uma simulação da ONU, do modelo conceitual ao app. Fiz o backend em Spring Boot com MySQL, tabela por tabela, e o módulo de administração.",
        en: "Registrations, committees and delegates for a Model UN event, from the conceptual model to the app. I built the Spring Boot and MySQL backend, table by table, and the admin module.",
      },
      stack: ["Java", "Spring Boot", "MySQL", "React"],
      repo: "https://github.com/Caiobadv/Projeto_BD_Pemun",
      sources: ["git shortlog Projeto_BD_Pemun"],
    },
    {
      title: "CLEO",
      meta: { pt: "Projeto de disciplina · 2023.1 · equipe de 7", en: "Course project · 2023.1 · team of 7" },
      body: {
        pt: "App em Django para pedir e pagar na cantina da faculdade. Fiz o carrinho, a busca, o status do pedido com notificação e os testes de ponta a ponta com Selenium no GitHub Actions.",
        en: "A Django app for ordering and paying at the college canteen. I built the cart, search, order status with notifications and the Selenium end-to-end tests on GitHub Actions.",
      },
      stack: ["Django", "Selenium", "GitHub Actions"],
      sources: ["gh api repos/theomilll/CLEO/commits?author=Caiobadv"],
    },
  ] satisfies CourseProject[],
};

export const sideProjects: SideProject[] = [
  {
    slug: "superstar-tour",
    title: "Superstar Tour",
    kind: { pt: "Jogo no Roblox", en: "Roblox game" },
    year: "2026",
    blurb: {
      pt: "Um jogo sobre a carreira de uma estrela pop, com personagem original. O mapa, os itens e a interface são gerados por código. Está público desde outubro, e a versão 36 saiu em 15 de dezembro com show de ritmo, mansão e ciclo de dia e noite. Por baixo tem save com trava de sessão, ambiente de staging, funil de analytics e três idiomas. Como o público é jovem, segui o ECA Digital: não tem sorteio pago e há um limite de gasto por dia.",
      en: "A game about a pop star's career, with an original character. The map, items and interface are generated by code. It has been public since October, and version 36 shipped on December 15 with a rhythm show, a mansion and a day-night cycle. Under the hood it has session-locked saves, a staging environment, an analytics funnel and three languages. Since the audience is young, I followed Brazil's ECA Digital law: there are no paid loot boxes and there's a daily spending limit.",
    },
    stack: ["Luau", "Rojo", "Lune", "Selene"],
    shot: {
      src: ssShow,
      frame: "bare",
      alt: {
        pt: "Show no Superstar Tour: a banda no palco com luzes coloridas e a plateia na frente; um aviso diz 'Show de ritmo: dinheiro x2'.",
        en: "A show in Superstar Tour: the band on stage under colored lights with the crowd in front; a sign reads 'Show de ritmo: dinheiro x2' (rhythm show: double money).",
      },
    },
    sources: ["superstar-tycoon docs/publicar.md (V36, 15/12/2026)", "README superstar-tycoon", "docs/mapa-de-riscos.md"],
  },
  {
    slug: "reinvent-flow",
    title: "Reinvent Flow",
    kind: { pt: "MVP de finanças pessoais", en: "Personal finance MVP" },
    year: "2026",
    blurb: {
      pt: "Fluxo de caixa para quem tem renda variável. O app roda 400 simulações de Monte Carlo para mostrar a faixa provável do saldo nos próximos 30 dias. Todo número é calculado em TypeScript; o LLM só escreve texto, e a saída dele é validada com Zod.",
      en: "Cash flow for people with variable income. The app runs 400 Monte Carlo simulations to show the likely balance range for the next 30 days. Every number is computed in TypeScript; the LLM only writes text, and its output is validated with Zod.",
    },
    stack: ["Next.js", "TypeScript", "Firebase", "Zod"],
    shot: {
      src: rHome,
      frame: "browser",
      url: "reinvent-flow/home",
      alt: {
        pt: "Tela inicial do Reinvent Flow com saldo atual, projeção de 30 dias e movimentações do dia (persona fictícia).",
        en: "Reinvent Flow home screen with current balance, 30-day projection and today's transactions (fictional persona).",
      },
    },
    sources: ["lib/forecast/engine.ts DEFAULT_SIMULATIONS = 400; docs/ARCHITECTURE.md"],
  },
  {
    slug: "agente-vagas",
    title: { pt: "Agente de vagas", en: "Job search agent" },
    kind: { pt: "Automação com IA", en: "AI automation" },
    year: "2026",
    blurb: {
      pt: "Roda todo dia. Coleta cerca de 5.000 anúncios de estágio em 26 fontes, descarta o que dá para descartar sem custo e manda só uns 400 para a IA extrair os campos. Quem decide se a vaga entra são regras fixas, que registram o motivo e uma nota. Deixei de fora as fontes cujos termos proíbem robôs.",
      en: "Runs every day. It collects about 5,000 internship ads from 26 sources, drops what can be dropped at no cost and sends only around 400 to the AI to extract fields. Fixed rules decide whether a job makes the list, and they record the reason and a score. I left out the sources whose terms forbid bots.",
    },
    stack: ["Python", "SQLite", "GitHub Actions", "Claude"],
    sources: ["README agente-vagas"],
  },
];

/** Segundo print do Superstar, usado no par de imagens da seção. */
export const superstarExtra = {
  src: ssPraca,
  alt: {
    pt: "Praça central do Superstar Tour ao entardecer, com o palco do desfile de estilo, a Torre da Fama e o tapete vermelho.",
    en: "Superstar Tour's central plaza at sunset, with the style parade stage, the Tower of Fame and the red carpet.",
  } as L,
};

export const stackGroups: { title: L; items: (string | L)[]; where: L }[] = [
  {
    title: { pt: "Backend", en: "Backend" },
    items: ["Python", "FastAPI", "SQLAlchemy", "Alembic", "Pydantic", "pytest"],
    where: { pt: "Esquadro, Kinid, CloudIn", en: "Esquadro, Kinid, CloudIn" },
  },
  {
    title: { pt: "Banco de dados", en: "Databases" },
    items: ["PostgreSQL", "Row Level Security", { pt: "gatilhos e outbox", en: "triggers and outbox" }, "advisory locks", "LISTEN/NOTIFY", "SQLite"],
    where: { pt: "RLS no Esquadro; outbox no PMS; locks e SSE no Concierge", en: "RLS at Esquadro; outbox in the PMS; locks and SSE in Concierge" },
  },
  {
    title: { pt: "IA aplicada", en: "Applied AI" },
    items: ["OpenAI tool calling", "Responses API", "file_search", "Whisper", { pt: "avaliação de modelos", en: "model evaluation" }, { pt: "limites de gasto", en: "spending limits" }],
    where: { pt: "assistente do Esquadro, Concierge, CloudIn", en: "Esquadro's assistant, Concierge, CloudIn" },
  },
  {
    title: { pt: "Frontend e mobile", en: "Frontend and mobile" },
    items: ["TypeScript", "React", "Next.js", "Vite", "Tailwind", "PWA offline", "Capacitor"],
    where: { pt: "app do técnico, painéis da Kinid", en: "technician app, Kinid dashboards" },
  },
  {
    title: { pt: "Infraestrutura", en: "Infrastructure" },
    items: ["AWS EB", "RDS", "ALB", "Auto Scaling", "S3", "CloudFront", "Route 53", "GitHub Actions (OIDC)", "Vercel", "Docker"],
    where: { pt: "Esquadro, Kinid e CloudIn em produção", en: "Esquadro, Kinid and CloudIn in production" },
  },
  {
    title: { pt: "Integrações", en: "Integrations" },
    items: ["WhatsApp Cloud API", "Meta Lead Ads", "Channex", "Stripe", "Asaas", "Resend"],
    where: { pt: "PMS, Concierge e Vitrine", en: "PMS, Concierge and Vitrine" },
  },
  {
    title: { pt: "Dados", en: "Data" },
    items: ["pandas", "scikit-learn", "statsmodels", "LightGBM", "PySpark", "Streamlit"],
    where: { pt: "TCC, Citi Bike", en: "Thesis, Citi Bike" },
  },
];
