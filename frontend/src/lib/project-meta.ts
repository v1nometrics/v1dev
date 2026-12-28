/**
 * Project types shared by server (content loader) and client (lab UI).
 * Keep this module free of Node APIs so client components can import it.
 */
export const projectGroups = [
  "sip",
  "innovatis",
  "academico",
  "independente",
  "colaboracao",
] as const;
export type ProjectGroup = (typeof projectGroups)[number];

export const projectStatuses = [
  "production",
  "pilot",
  "completed",
  "development",
  "archived",
] as const;
export type ProjectStatus = (typeof projectStatuses)[number];

export type ProjectMetric = { value: string; label: string };
export type ProjectLink = { label: string; href: string };

export type ProjectMeta = {
  slug: string;
  title: string;
  group: ProjectGroup;
  org: string;
  role: string;
  status: ProjectStatus;
  period: string;
  order: number;
  stack: string[];
  summary: string;
  keywords?: string[];
  metrics: ProjectMetric[];
  links: ProjectLink[];
  /** article: one reading column with chapters. study: question-led chapters with figures beside the text. */
  layout: "article" | "study";
};
