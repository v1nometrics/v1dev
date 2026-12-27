// The story's skeleton: order, colour and which drawing belongs to which work.
// Words live in ./copy, one file per language. Change the path here, in one place.
import type { ProjectGroup } from "@/lib/project-meta";

export type Tone = "papel" | "titanio" | "salvia" | "nevoa" | "grafite" | "areia" | "atlantico";

/** One chapter per area, in the order used everywhere: home, lab, arrows, index and strip. */
export const areas: { key: ProjectGroup; tone: Tone; lead: WorkSlug }[] = [
  { key: "sip", tone: "titanio", lead: "sip-stance" },
  { key: "innovatis", tone: "salvia", lead: "saep" },
  { key: "academico", tone: "nevoa", lead: "tcc-pim" },
  { key: "independente", tone: "grafite", lead: "timbr" },
  { key: "colaboracao", tone: "areia", lead: "trecho-coletor" },
];

export const trail = [
  { slug: "sip-coleta", art: "coleta", near: ["trecho-coletor", "slo-busca", "sip-relatorios"] },
  { slug: "sip-stance", art: "comments", near: ["llms-nao-tornam-pipelines-obsoletos", "ia-como-pipeline"] },
  { slug: "sip-central-pesquisas", art: "pesquisas", near: ["tcc-pim"] },
  { slug: "sip-relatorios", art: "relatorios", near: ["sip-coleta", "sip-stance"] },
  { slug: "saep", art: "saep", near: ["pgvector-default", "infra-aws"] },
  { slug: "geo-estrategia", art: "rotas", near: ["rbac-console"] },
  { slug: "rbac-console", art: "acesso", near: ["geo-estrategia"] },
  { slug: "infra-aws", art: "nuvem", near: ["saep"] },
  { slug: "tcc-pim", art: "manaus", near: ["econometria-modelo"] },
  { slug: "timbr", art: "timbr", near: ["rasc", "ia-como-pipeline"] },
  { slug: "prospeccao-proprietarios", art: "leads", near: ["operacao-anuncios", "econometria-modelo"] },
  { slug: "operacao-anuncios", art: "anuncios", near: ["prospeccao-proprietarios", "ia-como-pipeline"] },
  { slug: "door-hanger-tracker", art: "panfletos", near: ["geo-estrategia", "rbac-console"] },
  { slug: "trecho-coletor", art: "trecho", near: ["sip-coleta"] },
  { slug: "rasc", art: "rasc", near: ["timbr"] },
] as const;

export type WorkSlug = (typeof trail)[number]["slug"];

export const screens = {
  inicio: "papel",
  readme: "papel",
  lab: "papel",
  blog: "nevoa",
  refs: "areia",
  agora: "atlantico",
} as const satisfies Record<string, Tone>;

/** Pages have an order too; each says why the next one exists. */
export const order = ["inicio", "readme", "lab", "blog", "refs", "agora"] as const;
export type PageKey = (typeof order)[number];

/** Which work each published text came from. */
export const reads: Record<string, WorkSlug> = {
  "ia-como-pipeline": "timbr",
  "llms-nao-tornam-pipelines-obsoletos": "sip-stance",
  "econometria-modelo": "tcc-pim",
  "pgvector-default": "saep",
  "slo-busca": "saep",
};

/** A book or paper leads to the work or text on the same subject. */
export const routesByBook: Record<string, string> = {
  "kleppmann-ddia": "infra-aws",
  "google-sre": "slo-busca",
  "murphy-pml": "sip-central-pesquisas",
  "goodfellow-dlbook": "sip-stance",
  "bishop-prml": "tcc-pim",
  "lakshmanan-mldp": "sip-coleta",
  "huyen-mlsystems": "llms-nao-tornam-pipelines-obsoletos",
  "munn-reliable-ml": "ia-como-pipeline",
  "jurafsky-slp": "sip-stance",
  "huyen-ai-engineering": "saep",
  "kohavi-experiments": "ia-como-pipeline",
  "morettin-estatistica": "sip-central-pesquisas",
  "gujarati-econometrics": "econometria-modelo",
  "chen-pandas": "tcc-pim",
  "attention-is-all-you-need": "sip-stance",
  "rag-paper": "pgvector-default",
};
