import type { Locale } from "@/i18n";

/**
 * Single source for the profile facts shown on home and readme,
 * so "now" and the stack never drift apart between pages again.
 */

export const nowItems: Record<Locale, string[]> = {
  "pt-BR": [
    "fazendo o mestrado em economics with data science na universidad de alicante",
    "liderando o time da sip em novos projetos para 2027",
    "me divertindo com o timbr, meu notch audiófilo para macos, no beta aberto",
  ],
  en: [
    "doing a master's in economics with data science at the university of alicante",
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
};

export const pathItems: Record<Locale, PathItem[]> = {
  "pt-BR": [
    {
      period: "2026 — 2027",
      org: "universidad de alicante · espanha",
      role: "mestrado em economics with data science",
      note: "econometria i e ii, machine learning i e ii, micro e macroeconomia i e ii, programação, gestão e análise de dados, matemática e trabalho final de mestrado",
    },
    {
      period: "2026 — hoje",
      org: "sip · sistema de inteligência política",
      role: "líder do time · dados, ia e produto",
      note: "pipeline de comentários, central de pesquisas, coleta própria e relatórios",
      href: "/lab",
    },
    {
      period: "2024 — hoje",
      org: "independente",
      role: "produtos próprios e projetos para clientes",
      note: "entre os mais recentes, o timbr (código aberto) e uma plataforma de operação de anúncios",
      href: "/lab/timbr",
    },
    {
      period: "2025",
      org: "innovatis",
      role: "tech lead · dados, ia e engenharia de produto",
      note: "1º lugar no programa de reconhecimento interno",
      href: "/lab/saep",
    },
    {
      period: "2021 — 2026",
      org: "ufpb",
      role: "ciências econômicas",
      note: "tcc sobre eficiência dos incentivos fiscais no polo industrial de manaus",
      href: "/lab/tcc-pim",
    },
    {
      period: "2021 — 2023",
      org: "nacional media",
      role: "cofundador e diretor de operações",
    },
    {
      period: "2021",
      org: "infocus digital marketing",
      role: "gerente de operações",
    },
  ],
  en: [
    {
      period: "2026 — 2027",
      org: "university of alicante · spain",
      role: "master in economics with data science",
      note: "econometrics i and ii, machine learning i and ii, micro and macroeconomics i and ii, programming, data management and analytics, mathematics and a master's thesis",
    },
    {
      period: "2026 — now",
      org: "sip · political intelligence system",
      role: "team lead · data, ai and product",
      note: "comment pipeline, polling hub, in-house collection and reports",
      href: "/lab",
    },
    {
      period: "2024 — now",
      org: "independent",
      role: "own products and client projects",
      note: "most recently timbr (open source) and a listing-operations platform",
      href: "/lab/timbr",
    },
    {
      period: "2025",
      org: "innovatis",
      role: "tech lead · data, ai and product engineering",
      note: "1st place in the company-wide recognition program",
      href: "/lab/saep",
    },
    {
      period: "2021 — 2026",
      org: "ufpb",
      role: "economics",
      note: "thesis on tax-incentive efficiency in the manaus industrial pole",
      href: "/lab/tcc-pim",
    },
    {
      period: "2021 — 2023",
      org: "nacional media",
      role: "co-founder and operations director",
    },
    {
      period: "2021",
      org: "infocus digital marketing",
      role: "operations manager",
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
