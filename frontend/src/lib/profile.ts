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
      note: "econometria i e ii, machine learning i e ii, micro e macroeconomia i e ii, programação avançada em python, gestão e análise de dados, matemática e trabalho final de mestrado",
    },
    {
      period: "2026 — hoje",
      org: "sip · santana inteligência política",
      role: "líder do time · dados, ia e produto",
      note: "sustentamos 9 grandes campanhas políticas no brasil. as ferramentas acompanham as pesquisas e a reação do público, e a leitura chega às equipes de candidatos",
      href: "/lab#lab-sip",
      mark: "sip",
    },
    {
      period: "2025",
      org: "innovatis",
      role: "tech lead · dados, ia e engenharia de produto",
      mark: "innovatis",
      note: "consultoria que capta recursos públicos e executa projetos de governo. criei e desenvolvi ali o setor de dados, até então inédito, que segue como peça central da inteligência da operação. um dos resultados é o saep, que faz a triagem de mais de 35 mil registros de emendas parlamentares por dia",
      href: "/lab#lab-innovatis",
    },
    {
      period: "2024",
      org: "cinep · companhia de desenvolvimento da paraíba",
      role: "estágio em economia · joão pessoa",
      mark: "cinep",
      note: "companhia estadual criada pela lei 6.307/1996 e vinculada à secretaria de desenvolvimento econômico. promove a indústria da paraíba: administra o fundo de apoio ao desenvolvimento industrial e os distritos industriais",
      href: "https://www.cinep.pb.gov.br/portal/?page_id=219",
    },
    {
      period: "2021 — 2026",
      org: "ufpb",
      role: "ciências econômicas",
      note: "tcc sobre eficiência dos incentivos fiscais no polo industrial de manaus",
      href: "/lab/tcc-pim",
      mark: "ufpb",
    },
    {
      period: "2023 — hoje",
      org: "independente",
      role: "produtos próprios e projetos para clientes",
      mark: "v1",
      note: "entre os mais recentes, o timbr (código aberto) e uma plataforma de operação de anúncios",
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
      role: "master in economics with data science",
      mark: "ua",
      note: "econometrics i and ii, machine learning i and ii, micro and macroeconomics i and ii, advanced python programming, data management and analytics, mathematics and a master's thesis",
    },
    {
      period: "2026 — now",
      org: "sip · santana inteligência política",
      role: "team lead · data, ai and product",
      note: "we power 9 major political campaigns across brazil. the tools track the polls and the public response, and the reading reaches the candidate teams",
      href: "/lab#lab-sip",
      mark: "sip",
    },
    {
      period: "2025",
      org: "innovatis",
      role: "tech lead · data, ai and product engineering",
      mark: "innovatis",
      note: "a consultancy that raises public funding and delivers government projects. i founded and built its data function, the first it had, which remains central to how the operation makes decisions. one result is saep, which screens over 35,000 congressional budget amendment records a day",
      href: "/lab#lab-innovatis",
    },
    {
      period: "2024",
      org: "cinep · paraíba development company",
      role: "economics intern · joão pessoa",
      mark: "cinep",
      note: "the state company created by law 6,307 of 1996 and tied to the economic development secretariat. it promotes industry in paraíba, running the industrial development fund and the industrial districts",
      href: "https://www.cinep.pb.gov.br/portal/?page_id=219",
    },
    {
      period: "2021 — 2026",
      org: "ufpb · federal university of paraíba",
      role: "economics",
      mark: "ufpb",
      note: "thesis on tax-incentive efficiency in the manaus industrial pole",
      href: "/lab/tcc-pim",
    },
    {
      period: "2023 — now",
      org: "independent",
      role: "own products and client projects",
      mark: "v1",
      note: "most recently timbr (open source) and a listing-operations platform",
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
