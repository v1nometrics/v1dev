import type { Locale } from "@/i18n";
import { period, type PathMark } from "@/lib/dates";

/**
 * Single source for the profile facts shown on home and readme,
 * so "now" and the stack never drift apart between pages again.
 */

export const nowItems: Record<Locale, string[]> = {
  es: [
    "estudiando el máster en economics with data science en la universidad de alicante",
    "dirigiendo el equipo de sip en los proyectos de 2027",
    "construyendo, para una gestora de inmuebles en ee. uu., un captador de leads con ia que encuentra propietarios",
    "divirtiéndome con timbr, mi notch para audiófilos en macos, en beta abierta",
  ],
  "pt-BR": [
    "mestrando em economics with data science na universidad de alicante",
    "liderando o time da sip em novos projetos para 2027",
    "construindo, para uma gestora de imóveis nos eua, um coletor de leads com ia que encontra proprietários",
    "me divertindo com o timbr, meu notch audiófilo para macos, no beta aberto",
  ],
  en: [
    "master’s student in economics with data science at the university of alicante",
    "leading the sip team on new projects for 2027",
    "building, for a us property manager, an ai lead engine that finds property owners",
    "having fun with timbr, my audiophile notch for macos, in open beta",
  ],
};

export type PathItem = {
  org: string;
  role: string;
  note?: string;
  href?: string;
  link?: { label: string; url: string };
  mark: PathMark;
};

const places: Record<Locale, PathItem[]> = {
  "pt-BR": [
    {
      org: "universidad de alicante · espanha",
      role: "mestrado em economics with data science",
      mark: "ua",
      note: "dois módulos de cada área (econometria, machine learning, microeconomia e macroeconomia), além de programação avançada em python, gestão e análise de dados, matemática e trabalho final de mestrado",
    },
    {
      org: "sip · santana inteligência política",
      role: "líder do time · dados, ia e produto",
      href: "/lab#lab-sip",
      mark: "sip",
      note: "criamos ferramentas para acompanhar pesquisas eleitorais e analisar comentários nas redes. de março a outubro de 2026, entregamos 679 relatórios e rondas a nove equipes de candidatos.",
    },
    {
      org: "innovatis",
      role: "tech lead · ago 2025 — jan 2026 · cientista de dados · fev — ago 2025",
      mark: "innovatis",
      note: "a innovatis capta recursos públicos e executa projetos de governo. as emendas parlamentares estão entre suas principais fontes de captação. projetei e desenvolvi o saep (sistema de análises de emendas parlamentares) de ponta a ponta. a rotina de scraping que criei tolera falhas de coleta, compara mais de 35 mil registros públicos por dia e detecta mudanças sutis em qualquer campo de uma emenda. combinei busca vetorial e um modelo de linguagem proprietário (slm) ajustado ao setor para identificar programas compatíveis",
      href: "/lab#lab-innovatis",
    },
    {
      org: "cinep · companhia de desenvolvimento da paraíba",
      role: "estágio como economista · joão pessoa",
      mark: "cinep",
      note: "vinculada à secretaria de desenvolvimento econômico, a companhia administra o fundo de apoio ao desenvolvimento industrial e os distritos industriais da paraíba. fiz um ano de estágio ali, ainda durante a graduação.",
      href: "https://www.cinep.pb.gov.br/portal/?page_id=219",
    },
    {
      org: "ufpb",
      role: "bacharelado em ciências econômicas",
      note: "no tcc, medi a eficiência relativa de 23 subsetores do polo industrial de manaus na conversão de investimento e incentivos fiscais em faturamento e emprego.",
      href: "/lab/tcc-pim",
      mark: "ufpb",
    },
    {
      org: "independente",
      role: "produtos próprios e projetos para clientes",
      mark: "v1",
      note: "mantenho o timbr, meu mixer de áudio de código aberto para macos. nos eua, desenvolvi a prospecção de proprietários com ia e o onboarding de imóveis para uma gestora. para outra empresa, criei o Door Hanger Tracker, um piloto para a equipe assumir a divulgação de porta em porta.",
      href: "/lab/timbr",
    },
    {
      org: "nacional media",
      role: "cofundador e diretor de operações",
      mark: "nacional",
      note: "agência de mídia programática que atendia empresas locais de joão pessoa, com trabalho presencial.",
    },
    {
      org: "infocus digital marketing",
      role: "gerente de operações",
      mark: "infocus",
      note: "empresa de gestão de lançamentos de produtos e aplicativos digitais, presencial, em são paulo. em parceria com a influenciadora e estrategista de negócios ana jords, fui gestor direto da equipe e gerenciei a criação dos produtos digitais.",
      link: { label: "instagram.com/anajords", url: "https://www.instagram.com/anajords/" },
    },
  ],
  es: [
    {
      org: "universidad de alicante · españa",
      role: "máster en economics with data science",
      mark: "ua",
      note: "dos módulos de econometría, aprendizaje automático, microeconomía y macroeconomía por disciplina, además de programación avanzada en python, gestión y análisis de datos, matemáticas y trabajo de fin de máster",
    },
    {
      org: "sip · santana inteligência política",
      role: "responsable de datos, ia y producto",
      href: "/lab#lab-sip",
      mark: "sip",
      note: "desarrollamos herramientas para seguir encuestas electorales y analizar comentarios en redes sociales. entre marzo y octubre de 2026 entregamos 679 informes y resúmenes a nueve equipos de campaña.",
    },
    {
      org: "innovatis",
      role: "responsable técnico · ago 2025 — ene 2026 · científico de datos · feb — ago 2025",
      mark: "innovatis",
      note: "innovatis capta fondos públicos y ejecuta proyectos gubernamentales. las enmiendas presupuestarias son una de sus principales fuentes de financiación. diseñé y desarrollé el saep (sistema de análisis de enmiendas parlamentarias) de principio a fin. su sistema de extracción tolera fallos y compara más de 35.000 registros públicos al día para detectar cambios en cualquier campo. combiné la búsqueda vectorial con un modelo de lenguaje pequeño y propio, ajustado para asociar enmiendas a programas públicos",
      href: "/lab#lab-innovatis",
    },
    {
      org: "cinep · compañía de desarrollo de paraíba",
      role: "prácticas como economista · joão pessoa",
      mark: "cinep",
      note: "vinculada a la secretaría de desarrollo económico, la compañía gestiona el fondo de apoyo al desarrollo industrial y los distritos industriales de paraíba. hice allí un año de prácticas, todavía durante la carrera.",
      href: "https://www.cinep.pb.gov.br/portal/?page_id=219",
    },
    {
      org: "ufpb · universidad federal de paraíba",
      role: "grado en economía",
      mark: "ufpb",
      note: "en mi trabajo de fin de grado medí la eficiencia relativa de 23 subsectores del polo industrial de manaus al convertir la inversión y los incentivos fiscales en facturación y empleo.",
      href: "/lab/tcc-pim",
    },
    {
      org: "independiente",
      role: "productos propios y proyectos para clientes",
      mark: "v1",
      note: "mantengo timbr, mi mezclador de audio de código abierto para macos. para una gestora de estados unidos desarrollé una herramienta de ia que localiza propietarios y un sistema de alta de inmuebles. para otra empresa creé Door Hanger Tracker, un piloto para que su propio equipo se encargue del reparto de publicidad puerta a puerta.",
      href: "/lab/timbr",
    },
    {
      org: "nacional media",
      role: "cofundador y director de operaciones",
      mark: "nacional",
      note: "agencia de publicidad programática que atendía a empresas locales de joão pessoa, con trabajo presencial.",
    },
    {
      org: "infocus digital marketing",
      role: "responsable de operaciones",
      mark: "infocus",
      note: "empresa de gestión de lanzamientos de productos y aplicaciones digitales, presencial, en são paulo. en colaboración con la influencer y estratega de negocios ana jords, dirigí el equipo de forma directa y gestioné la creación de los productos digitales.",
      link: { label: "instagram.com/anajords", url: "https://www.instagram.com/anajords/" },
    },
  ],
  en: [
    {
      org: "university of alicante · spain",
      role: "master’s in economics with data science",
      mark: "ua",
      note: "two modules each in econometrics, machine learning, microeconomics and macroeconomics, alongside advanced python, data management and analysis, mathematics and a master’s thesis",
    },
    {
      org: "sip · santana inteligência política",
      role: "team lead · data, ai and product",
      href: "/lab#lab-sip",
      mark: "sip",
      note: "we build tools to track election polls and analyse social media comments. from march to october 2026, we delivered 679 reports and briefings to nine campaign teams.",
    },
    {
      org: "innovatis",
      role: "tech lead · aug 2025 — jan 2026 · data scientist · feb — aug 2025",
      mark: "innovatis",
      note: "innovatis helps clients secure public funding and carry out government projects. parliamentary budget amendments are a major source of funding for these projects. i designed and built saep (the parliamentary amendment analysis system) end to end. its fault-tolerant web scraper compares over 35,000 public records daily and flags even minor changes to any field in an amendment. i combined vector search with a fine-tuned proprietary small language model to match amendments to public programs",
      href: "/lab#lab-innovatis",
    },
    {
      org: "cinep · paraíba development company",
      role: "economist intern · joão pessoa",
      mark: "cinep",
      note: "part of the state’s economic development office, the company manages paraíba’s industrial development fund and its industrial districts. i spent a year there as an intern, while still at university.",
      href: "https://www.cinep.pb.gov.br/portal/?page_id=219",
    },
    {
      org: "ufpb · federal university of paraíba",
      role: "bachelor’s degree in economics",
      mark: "ufpb",
      note: "for my thesis, i measured the relative efficiency of 23 subsectors of the manaus industrial pole in turning investment and tax incentives into revenue and jobs.",
      href: "/lab/tcc-pim",
    },
    {
      org: "independent",
      role: "my own products and client work",
      mark: "v1",
      note: "i maintain timbr, my open-source audio mixer for macos. for a us property manager, i built an ai tool to find owners and a workflow to onboard their homes. i also built Door Hanger Tracker, a pilot for a pressure washing company bringing door-to-door distribution in-house.",
      href: "/lab/timbr",
    },
    {
      org: "nacional media",
      role: "co-founder and operations director",
      mark: "nacional",
      note: "a programmatic media agency serving local businesses in joão pessoa, working with them in person.",
    },
    {
      org: "infocus digital marketing",
      role: "operations manager",
      mark: "infocus",
      note: "a company that managed launches of digital products and apps, working on site in são paulo. in partnership with ana jords, an influencer and business strategist, i managed the team directly and ran the creation of the digital products.",
      link: { label: "instagram.com/anajords", url: "https://www.instagram.com/anajords/" },
    },
  ],
};

/** Newest first where it matters to the story; periods come from lib/dates.ts. */
export const pathItems = Object.fromEntries(
  Object.entries(places).map(([locale, items]) => [
    locale,
    items.map((item) => ({ ...item, period: period(item.mark, locale as Locale) })),
  ]),
) as Record<Locale, (PathItem & { period: string })[]>;

/** Existing entries are kept as they were; newer tools are appended. */
export const stack: { key: string; label: Record<Locale, string>; items: string[] }[] = [
  {
    key: "languages",
    label: { es: "lenguajes", "pt-BR": "linguagens", en: "languages" },
    items: ["Go", "Python", "TypeScript", "Ruby", "R", "SQL", "Bash", "Swift", "C++"],
  },
  {
    key: "backend",
    label: { es: "backend", "pt-BR": "backend", en: "backend" },
    items: ["NestJS", "Prisma", "FastAPI", "Bun", "Next.js", "React"],
  },
  {
    key: "data",
    label: { es: "datos", "pt-BR": "dados", en: "data" },
    items: ["Spark", "dbt", "Airflow", "pandas", "NumPy"],
  },
  {
    key: "ml",
    label: { es: "ml", "pt-BR": "ml", en: "ml" },
    items: ["PyTorch", "scikit-learn", "Hugging Face", "Sentence-Transformers", "LangChain", "UMAP", "OpenRouter"],
  },
  {
    key: "econometrics",
    label: { es: "econometría", "pt-BR": "econometria", en: "econometrics" },
    items: ["DEA", "Malmquist", "k-means", "PCA", "HiGHS"],
  },
  {
    key: "infra",
    label: { es: "infraestructura", "pt-BR": "infra", en: "infra" },
    items: ["AWS", "Azure", "Terraform", "Docker", "Kubernetes", "GCP", "Cloud Run", "GitHub Actions", "Vercel"],
  },
  {
    key: "databases",
    label: { es: "bases de datos", "pt-BR": "bancos", en: "databases" },
    items: ["PostgreSQL", "pgvector", "Redis", "Supabase", "Elasticsearch", "Firestore", "SQLite"],
  },
  {
    key: "observability",
    label: { es: "observabilidad", "pt-BR": "observabilidade", en: "observability" },
    items: ["Prometheus", "PostHog"],
  },
];

/** Lab projects highlighted on the home page, in this order. */
export const featuredProjectSlugs = ["sip-stance", "sip-central-pesquisas", "tcc-pim", "timbr", "saep"];
