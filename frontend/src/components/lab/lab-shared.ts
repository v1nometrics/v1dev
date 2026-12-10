import type { Locale } from "@/i18n";
import type { ProjectGroup, ProjectStatus } from "@/lib/project-meta";

export const statusGlyph: Record<ProjectStatus, string> = {
  production: "●",
  development: "◐",
  completed: "○",
  archived: "□",
};

export const statusLabel: Record<Locale, Record<ProjectStatus, string>> = {
  "pt-BR": {
    production: "em produção",
    development: "em desenvolvimento",
    completed: "concluído",
    archived: "arquivado",
  },
  en: {
    production: "in production",
    development: "in development",
    completed: "completed",
    archived: "archived",
  },
};

type GroupCopy = { name: string; role: string; period: string; note?: string };

export const groupCopy: Record<Locale, Record<ProjectGroup, GroupCopy>> = {
  "pt-BR": {
    innovatis: {
      name: "innovatis",
      role: "tech lead · dados, ia e engenharia de produto",
      period: "2025 — hoje",
      note: "1º lugar no programa de reconhecimento interno da empresa (2025).",
    },
    sip: {
      name: "sip",
      role: "sistema de inteligência política · dados, ia e produto",
      period: "2026 — hoje",
    },
    academico: {
      name: "pesquisa",
      role: "ciências econômicas · ufpb",
      period: "2021 — 2026",
    },
    independente: {
      name: "independente",
      role: "produtos próprios e trabalho para clientes",
      period: "2026",
    },
    colaboracao: {
      name: "colaborações",
      role: "projetos de outras pessoas em que contribuí",
      period: "2026",
      note: "o crédito principal é de quem criou; aqui está só a minha parte.",
    },
  },
  en: {
    innovatis: {
      name: "innovatis",
      role: "tech lead · data, ai & product engineering",
      period: "2025 — now",
      note: "1st place in the company-wide recognition program (2025).",
    },
    sip: {
      name: "sip",
      role: "political intelligence system · data, ai & product",
      period: "2026 — now",
    },
    academico: {
      name: "research",
      role: "economics · ufpb",
      period: "2021 — 2026",
    },
    independente: {
      name: "independent",
      role: "my own products and client work",
      period: "2026",
    },
    colaboracao: {
      name: "collaborations",
      role: "other people's projects I contributed to",
      period: "2026",
      note: "the main credit belongs to the creator; only my part is described.",
    },
  },
};

export function labHref(locale: Locale, slug?: string): string {
  const base = locale === "en" ? "/en/lab" : "/lab";
  return slug ? `${base}/${slug}` : base;
}
