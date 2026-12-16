import type { Locale } from "@/i18n";

/**
 * Single source for the profile facts shown on home and readme,
 * so "now" and the stack never drift apart between pages again.
 */

export const nowItems: Record<Locale, string[]> = {
  "pt-BR": [
    "mestrando em economics with data science na universidad de alicante",
    "liderando o time da sip em novos projetos para 2027",
    "me divertindo com o timbr, meu notch audiófilo para macos, no beta aberto",
  ],
  en: [
    "master’s student in economics with data science at the university of alicante",
    "leading the sip team on new projects for 2027",
    "having fun with timbr, my audiophile notch for macos, in open beta",
  ],
};

export type PathItem = {
  period: string;
  org: string;
  role: string;
  note?: string;
  href?: string;
  mark?: "ua" | "sip" | "innovatis" | "cinep" | "ufpb" | "v1" | "nacional" | "infocus";
};

export const pathItems: Record<Locale, PathItem[]> = {
  "pt-BR": [
    {
      period: "2026 — 2027",
      org: "universidad de alicante · espanha",
      role: "mestrado em economics with data science",
      mark: "ua",
      note: "dois módulos de cada área (econometria, machine learning, microeconomia e macroeconomia), além de programação avançada em python, gestão e análise de dados, matemática e trabalho final de mestrado",
    },
    {
      period: "2026 — hoje",
      org: "sip · santana inteligência política",
      role: "líder do time · dados, ia e produto",
      note: "criamos ferramentas para acompanhar pesquisas eleitorais e analisar comentários nas redes. de março a outubro de 2026, entregamos 679 relatórios e rondas a 9 equipes de candidatos",
      href: "/lab#lab-sip",
      mark: "sip",
    },
    {
      period: "2025",
      org: "innovatis",
      role: "cientista de dados → tech lead",
      mark: "innovatis",
      note: "a innovatis capta recursos públicos e executa projetos de governo. as emendas parlamentares estão entre suas principais fontes de captação. projetei e desenvolvi o saep (sistema de análises de emendas parlamentares) de ponta a ponta. a rotina de scraping que criei tolera falhas de coleta, compara mais de 35 mil registros públicos por dia e detecta mudanças sutis em qualquer campo de uma emenda. combinei busca vetorial e um modelo de linguagem proprietário (slm) ajustado ao setor para identificar programas compatíveis",
      href: "/lab#lab-innovatis",
    },
    {
      period: "2024",
      org: "cinep · companhia de desenvolvimento da paraíba",
      role: "estágio como economista · joão pessoa",
      mark: "cinep",
      note: "vinculada à secretaria de desenvolvimento econômico, a companhia estadual administra o fundo de apoio ao desenvolvimento industrial da paraíba e os distritos industriais do estado",
      href: "https://www.cinep.pb.gov.br/portal/?page_id=219",
    },
    {
      period: "2021 — 2026",
      org: "ufpb",
      role: "bacharelado em ciências econômicas",
      note: "no tcc, estudei a eficiência de 23 subsetores do polo industrial de manaus em transformar incentivos fiscais e investimentos em faturamento e empregos",
      href: "/lab/tcc-pim",
      mark: "ufpb",
    },
    {
      period: "2023 — hoje",
      org: "independente",
      role: "produtos próprios e projetos para clientes",
      mark: "v1",
      note: "entre os projetos recentes estão o timbr, um mixer de áudio de código aberto para macos, e uma plataforma para gerenciar anúncios de imóveis por temporada",
      href: "/lab/timbr",
    },
    {
      period: "2021 — 2023",
      org: "nacional media",
      role: "cofundador e diretor de operações",
      mark: "nacional",
    },
    {
      period: "2021",
      org: "infocus digital marketing",
      role: "gerente de operações",
      mark: "infocus",
    },
  ],
  en: [
    {
      period: "2026 — 2027",
      org: "university of alicante · spain",
      role: "master’s in economics with data science",
      mark: "ua",
      note: "two modules each in econometrics, machine learning, microeconomics and macroeconomics, alongside advanced python, data management and analysis, mathematics and a master’s thesis",
    },
    {
      period: "2026 — now",
      org: "sip · santana inteligência política",
      role: "team lead · data, ai and product",
      note: "we build tools to track election polls and analyse social media comments. from march to october 2026, we delivered 679 reports and briefings to 9 campaign teams",
      href: "/lab#lab-sip",
      mark: "sip",
    },
    {
      period: "2025",
      org: "innovatis",
      role: "data scientist → tech lead",
      mark: "innovatis",
      note: "innovatis helps clients secure public funding and carry out government projects. parliamentary budget amendments are a major source of funding for these projects. i designed and built saep end to end. its fault-tolerant web scraper compares over 35,000 public records daily and flags even minor changes to any field in an amendment. i combined vector search with a fine-tuned proprietary small language model to match amendments to public programs",
      href: "/lab#lab-innovatis",
    },
    {
      period: "2024",
      org: "cinep · paraíba development company",
      role: "economist intern · joão pessoa",
      mark: "cinep",
      note: "part of paraíba’s state government, cinep manages the industrial development fund and the state’s industrial districts",
      href: "https://www.cinep.pb.gov.br/portal/?page_id=219",
    },
    {
      period: "2021 — 2026",
      org: "ufpb · federal university of paraíba",
      role: "bachelor’s degree in economics",
      mark: "ufpb",
      note: "for my thesis, i studied how efficiently 23 manufacturing subsectors in the manaus industrial district used tax incentives and investment to generate revenue and jobs",
      href: "/lab/tcc-pim",
    },
    {
      period: "2023 — now",
      org: "independent",
      role: "my own products and client work",
      mark: "v1",
      note: "recent projects include timbr, an open-source audio mixer for macos, and a platform for managing vacation rental listings",
      href: "/lab/timbr",
    },
    {
      period: "2021 — 2023",
      org: "nacional media",
      role: "co-founder and operations director",
      mark: "nacional",
    },
    {
      period: "2021",
      org: "infocus digital marketing",
      role: "operations manager",
      mark: "infocus",
    },
  ],
};

/** Existing entries are kept as they were; newer tools are appended. */
export const stack: { key: string; label: Record<Locale, string>; items: string[] }[] = [
  {
    key: "languages",
    label: { "pt-BR": "linguagens", en: "languages" },
    items: ["Go", "Python", "TypeScript", "Ruby", "R", "SQL", "Bash", "Swift", "C++"],
  },
  {
    key: "backend",
    label: { "pt-BR": "backend", en: "backend" },
    items: ["NestJS", "Prisma", "FastAPI", "Bun", "Next.js", "React"],
  },
  {
    key: "data",
    label: { "pt-BR": "dados", en: "data" },
    items: ["Spark", "dbt", "Airflow", "pandas", "NumPy"],
  },
  {
    key: "ml",
    label: { "pt-BR": "ml", en: "ml" },
    items: ["PyTorch", "scikit-learn", "Hugging Face", "Sentence-Transformers", "LangChain", "UMAP", "OpenRouter"],
  },
  {
    key: "econometrics",
    label: { "pt-BR": "econometria", en: "econometrics" },
    items: ["DEA", "Malmquist", "k-means", "PCA", "HiGHS"],
  },
  {
    key: "infra",
    label: { "pt-BR": "infra", en: "infra" },
    items: ["AWS", "Azure", "Terraform", "Docker", "Kubernetes", "GCP", "Cloud Run", "GitHub Actions", "Vercel"],
  },
  {
    key: "databases",
    label: { "pt-BR": "bancos", en: "databases" },
    items: ["PostgreSQL", "pgvector", "Redis", "Supabase", "Elasticsearch", "Firestore", "SQLite"],
  },
  {
    key: "observability",
    label: { "pt-BR": "observabilidade", en: "observability" },
    items: ["Prometheus"],
  },
];

/** Lab projects highlighted on the home page, in this order. */
export const featuredProjectSlugs = ["sip-stance", "sip-central-pesquisas", "tcc-pim", "timbr", "saep"];
