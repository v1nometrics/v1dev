import type { Locale } from "@/i18n";
import { localPath } from "@/config/site";
import { period } from "@/lib/dates";
import type { ProjectGroup, ProjectStatus } from "@/lib/project-meta";

export const statusGlyph: Record<ProjectStatus, string> = {
  production: "●",
  development: "◐",
  completed: "○",
  archived: "□",
};

export const statusLabel: Record<Locale, Record<ProjectStatus, string>> = {
  es: {
    production: "en producción",
    development: "en desarrollo",
    completed: "finalizado",
    archived: "archivado",
  },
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

export type GroupMark = "sip" | "innovatis" | "ufpb" | "v1";

export type GroupCopy = {
  name: string;
  role: string;
  period: string;
  mark?: GroupMark;
  note: string;
};

export const groupCopy: Record<Locale, Record<ProjectGroup, GroupCopy>> = {
  en: {
    sip: {
      name: "santana inteligência política",
      role: "team lead · data, ai & product",
      period: period("sip", "en"),
      mark: "sip",
      note: "political intelligence firm led by joão santana, the strategist behind lula’s 2006 presidential victory in brazil and dilma rousseff’s wins in 2010 and 2014. alongside my master’s in alicante, i lead the data, ai and product team powering 9 major campaigns across brazil, with 679 reports and briefings delivered to 9 campaign teams between march and october 2026.",
    },
    innovatis: {
      name: "innovatis",
      role: "data scientist → tech lead",
      period: period("innovatis", "en"),
      mark: "innovatis",
      note: "brazilian consultancy that helps clients secure public funding, including congressional budget amendments, and deliver government projects. i joined as its first data scientist to spot funding opportunities and plan fieldwork. as demand for intelligence grew, i built the data team, became tech lead and placed first in the company’s internal recognition program.",
    },
    academico: {
      name: "research",
      role: "b.sc. in economics · federal university of paraíba (ufpb)",
      period: period("ufpb", "en"),
      mark: "ufpb",
      note: "empirical economics and policy evaluation in joão pessoa, where econometric rigor shaped how i frame data problems. includes my undergraduate thesis on tax-incentive efficiency across 23 subsectors of the manaus industrial pole, before moving to spain for my master’s in economics with data science at the university of alicante.",
    },
    independente: {
      name: "independent",
      role: "own products & client engineering",
      period: period("v1", "en"),
      mark: "v1",
      note: "software i design, ship and maintain outside full-time roles. spans open-source native macos engineering, like timbr, and end-to-end operational and data platforms built for clients, including, for a vacation-rental operator in the united states, a listing onboarding automation and an ai lead engine that finds new owners.",
    },
    colaboracao: {
      name: "collaborations",
      role: "targeted contributions to peer projects",
      period: "2026",
      note: "focused engineering and onboarding work inside tools created by peers, such as browser data collection and native macos utilities built by rafael torres. full credit for each product belongs to its author; each case documents only my specific contribution.",
    },
  },
  "pt-BR": {
    sip: {
      name: "santana inteligência política",
      role: "líder do time · dados, ia e produto",
      period: period("sip", "pt-BR"),
      mark: "sip",
      note: "empresa de inteligência política de joão santana, estrategista das campanhas que elegeram lula em 2006 e dilma rousseff em 2010 e 2014. em paralelo ao mestrado em alicante, lidero o time de dados, ia e produto que sustenta 9 grandes campanhas no brasil, com 679 relatórios e rondas entregues a 9 equipes de candidatos entre março e outubro de 2026.",
    },
    innovatis: {
      name: "innovatis",
      role: "cientista de dados → tech lead",
      period: period("innovatis", "pt-BR"),
      mark: "innovatis",
      note: "consultoria brasileira que capta recursos públicos, como emendas parlamentares, e executa projetos de governo. entrei como primeiro cientista de dados para identificar oportunidades de financiamento e planejar o campo. com o crescimento da demanda por inteligência, formei a equipe de dados, assumi a liderança técnica e fiquei em 1º lugar no programa de reconhecimento interno.",
    },
    academico: {
      name: "pesquisa",
      role: "bacharelado em ciências econômicas · ufpb",
      period: period("ufpb", "pt-BR"),
      mark: "ufpb",
      note: "economia empírica e avaliação de políticas públicas na universidade federal da paraíba, em joão pessoa, base de como estruturo problemas de dados. reúne meu tcc sobre a eficiência dos incentivos fiscais em 23 subsetores do polo industrial de manaus, antes da mudança para o mestrado em economics with data science na universidad de alicante.",
    },
    independente: {
      name: "independente",
      role: "produtos próprios e engenharia para clientes",
      period: period("v1", "pt-BR"),
      mark: "v1",
      note: "software que projeto, publico e mantenho em paralelo aos cargos principais. reúne engenharia nativa de código aberto para macos, como o timbr, e plataformas completas de operação e dados para clientes, como, para uma gestora de imóveis por temporada nos estados unidos, uma automação do onboarding de anúncios e um coletor de leads com ia que encontra novos proprietários.",
    },
    colaboracao: {
      name: "colaborações",
      role: "contribuições pontuais em projetos de colegas",
      period: "2026",
      note: "engenharia focada e documentação de chegada em ferramentas criadas por colegas, como extensões de coleta no navegador e utilitários nativos para macos desenvolvidos por rafael torres. o crédito de cada produto é de quem o criou; cada estudo descreve apenas a minha entrega.",
    },
  },
  es: {
    sip: {
      name: "santana inteligência política",
      role: "responsable de datos, ia y producto",
      period: period("sip", "es"),
      mark: "sip",
      note: "firma de inteligencia política dirigida por joão santana, estratega de las campañas presidenciales que ganaron lula en 2006 y dilma rousseff en 2010 y 2014. en paralelo al máster en alicante, dirijo el equipo de datos, ia y producto que da soporte a 9 grandes campañas en brasil, con 679 informes entregados a 9 equipos de candidatos entre marzo y octubre de 2026.",
    },
    innovatis: {
      name: "innovatis",
      role: "científico de datos → responsable técnico",
      period: period("innovatis", "es"),
      mark: "innovatis",
      note: "consultora brasileña especializada en captar financiación pública, incluidas las enmiendas parlamentarias, y ejecutar proyectos gubernamentales. entré como su primer científico de datos para detectar oportunidades y planificar el trabajo de campo. al crecer la demanda de análisis, formé el equipo de datos, asumí la dirección técnica y obtuve el primer puesto en el programa de reconocimiento interno.",
    },
    academico: {
      name: "investigación",
      role: "grado en economía · universidad federal de paraíba (ufpb)",
      period: period("ufpb", "es"),
      mark: "ufpb",
      note: "economía empírica y evaluación de políticas públicas en joão pessoa, la base con la que planteo problemas de datos. reúne mi tesis de grado sobre la eficiencia de los incentivos fiscales en 23 subsectores del polo industrial de manaus, antes de mudarme a españa para cursar el máster en economics with data science en la universidad de alicante.",
    },
    independente: {
      name: "independiente",
      role: "productos propios e ingeniería para clientes",
      period: period("v1", "es"),
      mark: "v1",
      note: "software que diseño, publico y mantengo en paralelo a mis puestos principales. abarca ingeniería nativa de código abierto para macos, como timbr, y plataformas completas de operaciones y datos para clientes, incluidos, para una gestora de alquiler vacacional en estados unidos, una automatización del alta de anuncios y un captador de leads con ia que encuentra nuevos propietarios.",
    },
    colaboracao: {
      name: "colaboraciones",
      role: "aportaciones puntuales en proyectos de colegas",
      period: "2026",
      note: "ingeniería específica y documentación de bienvenida en herramientas creadas por colegas, como extensiones de captura en el navegador y utilidades nativas para macos desarrolladas por rafael torres. el mérito principal corresponde a su autor; cada caso recoge únicamente mi aportación.",
    },
  },
};

export function labHref(locale: Locale, slug?: string): string {
  const base = localPath(locale, "/lab");
  return slug ? `${base}/${slug}` : base;
}
