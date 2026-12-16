import type { Locale } from "@/i18n";
import { localPath } from "@/config/site";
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
      period: "2025",
      note: "consultoria de captação de recursos e execução de projetos públicos, onde criei o setor de dados. 1º lugar no programa de reconhecimento interno.",
    },
    sip: {
      name: "santana inteligência política",
      role: "líder do time · dados, ia e produto",
      period: "2026 — hoje",
      note: "na equipe de joão santana, sustentamos 9 grandes campanhas políticas no brasil.",
    },
    academico: {
      name: "pesquisa",
      role: "ciências econômicas · ufpb",
      period: "2021 — 2026",
    },
    independente: {
      name: "independente",
      role: "produtos próprios e trabalho para clientes",
      period: "2023 — hoje",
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
      period: "2025",
      note: "a public funding and project delivery consultancy, where i founded the data function. first place in the company’s recognition program.",
    },
    sip: {
      name: "santana inteligência política",
      role: "team lead · data, ai & product",
      period: "2026 — now",
      note: "on joão santana’s team, we power 9 major political campaigns across brazil.",
    },
    academico: {
      name: "research",
      role: "economics · ufpb",
      period: "2021 — 2026",
    },
    independente: {
      name: "independent",
      role: "my own products and client work",
      period: "2023 — now",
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
  const base = localPath(locale, "/lab");
  return slug ? `${base}/${slug}` : base;
}
