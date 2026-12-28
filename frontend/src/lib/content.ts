import { existsSync, readFileSync, readdirSync } from "fs";
import { join } from "path";
import matter from "gray-matter";
import { z } from "zod";
import { type Locale, defaultLocale } from "@/i18n";
import {
  projectGroups,
  projectStatuses,
  type ProjectMeta,
} from "@/lib/project-meta";
import { references } from "@/lib/references";
import type { SearchItem } from "@/lib/search";
import { calculateReadingTime } from "@/lib/utils";

export type { ProjectMeta } from "@/lib/project-meta";

export type ContentKind = "blog" | "notes";

const frontmatterSchema = z.object({
  title: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
  tags: z.array(z.string()).default([]),
  summary: z.string().min(1),
  draft: z.boolean().optional().default(false),
  readingTime: z.number().int().positive().optional(),
});

export type ContentMeta = {
  slug: string;
  kind: ContentKind;
  title: string;
  date: string;
  tags: string[];
  summary: string;
  readingTime: number;
  draft: boolean;
};

export type ContentEntry = ContentMeta & {
  content: string;
};

const CONTENT_ROOT = join(process.cwd(), "src/content");

function dirFor(kind: ContentKind): string {
  return join(CONTENT_ROOT, kind);
}

function isPublished(entry: ContentEntry): boolean {
  return !entry.draft;
}

function localeFilename(slug: string, locale: Locale): string {
  return locale === "pt-BR" ? `${slug}.mdx` : `${slug}.${locale}.mdx`;
}

function resolveFilename(kind: ContentKind, slug: string, locale: Locale): string {
  const preferred = localeFilename(slug, locale);
  const preferredPath = join(dirFor(kind), preferred);
  if (existsSync(preferredPath)) return preferred;

  // Translations use slug.en.mdx and slug.es.mdx. A missing translation falls back to the Portuguese source.
  return `${slug}.mdx`;
}

function readEntry(
  kind: ContentKind,
  slug: string,
  locale: Locale = defaultLocale
): ContentEntry {
  const filename = resolveFilename(kind, slug, locale);
  const raw = readFileSync(join(dirFor(kind), filename), "utf-8");
  const { data, content } = matter(raw);

  const parsed = frontmatterSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(
      `Invalid frontmatter in ${kind}/${filename}: ${parsed.error.message}`
    );
  }

  return {
    slug,
    kind,
    title: parsed.data.title,
    date: parsed.data.date,
    tags: parsed.data.tags,
    summary: parsed.data.summary,
    draft: parsed.data.draft,
    readingTime: parsed.data.readingTime ?? calculateReadingTime(content),
    content,
  };
}

/** Base slugs (without locale suffix), derived from all MDX files in the kind dir. */
function listSlugs(kind: ContentKind): string[] {
  const names = readdirSync(dirFor(kind))
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.(?:en|es)\.mdx$/, "").replace(/\.mdx$/, ""));

  return [...new Set(names)];
}

function getAll(kind: ContentKind, locale: Locale = defaultLocale): ContentEntry[] {
  return listSlugs(kind)
    .map((slug) => readEntry(kind, slug, locale))
    .filter(isPublished)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

/** All published blog posts (articles), sorted newest first. */
export function getAllPosts(locale: Locale = defaultLocale): ContentMeta[] {
  return getAll("blog", locale).map(stripContent);
}

/** All published notes, sorted newest first. */
export function getAllNotes(locale: Locale = defaultLocale): ContentMeta[] {
  return getAll("notes", locale).map(stripContent);
}

/** Published slugs across blog + notes, for generateStaticParams. */
export function getAllContentSlugs(): string[] {
  return [...getAll("blog"), ...getAll("notes")].map((entry) => entry.slug);
}

/**
 * Resolve a slug against both content kinds (blog posts and notes share the
 * same `/blog/[slug]` route). Returns null if not found or still a draft.
 */
export function getContentBySlug(
  slug: string,
  locale: Locale = defaultLocale
): ContentEntry | null {
  if (listSlugs("blog").includes(slug)) {
    const entry = readEntry("blog", slug, locale);
    return isPublished(entry) ? entry : null;
  }
  if (listSlugs("notes").includes(slug)) {
    const entry = readEntry("notes", slug, locale);
    return isPublished(entry) ? entry : null;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Lab projects                                                         */
/* ------------------------------------------------------------------ */

const projectFrontmatterSchema = z.object({
  title: z.string().min(1),
  group: z.enum(projectGroups),
  /** Who the work was for: company, client or institution. */
  org: z.string().min(1),
  role: z.string().min(1),
  status: z.enum(projectStatuses),
  period: z.string().min(1),
  /** Sort key inside a group; lower comes first. */
  order: z.number().int().default(100),
  stack: z.array(z.string()).default([]),
  summary: z.string().min(1),
  keywords: z.array(z.string().min(1)).optional(),
  metrics: z
    .array(z.object({ value: z.string().min(1), label: z.string().min(1) }))
    .default([]),
  links: z
    .array(z.object({ label: z.string().min(1), href: z.string().min(1) }))
    .default([]),
  layout: z.enum(["article", "study"]).default("article"),
  draft: z.boolean().optional().default(false),
});

export type ProjectEntry = ProjectMeta & { content: string };

const PROJECTS_DIR = join(CONTENT_ROOT, "projects");

function readProject(slug: string, locale: Locale): ProjectEntry | null {
  const preferred = join(PROJECTS_DIR, localeFilename(slug, locale));
  const fallback = join(PROJECTS_DIR, `${slug}.mdx`);
  const path = existsSync(preferred) ? preferred : fallback;
  if (!existsSync(path)) return null;

  const { data, content } = matter(readFileSync(path, "utf-8"));
  const parsed = projectFrontmatterSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error(
      `Invalid frontmatter in projects/${slug} (${locale}): ${parsed.error.message}`
    );
  }
  const { draft, ...meta } = parsed.data;
  return draft ? null : { ...meta, slug, content };
}

function listProjectSlugs(): string[] {
  const names = readdirSync(PROJECTS_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.(?:en|es)\.mdx$/, "").replace(/\.mdx$/, ""));
  return [...new Set(names)];
}

/** Exclude the raw MDX when passing projects to client components. */
export function projectMetadata(project: ProjectEntry): ProjectMeta {
  const metadata: ProjectMeta & { content?: string } = { ...project };
  delete metadata.content;
  return metadata;
}

/** Published projects, ordered by group then `order`. */
export function getAllProjects(locale: Locale = defaultLocale): ProjectMeta[] {
  return listProjectSlugs()
    .map((slug) => readProject(slug, locale))
    .filter((p): p is ProjectEntry => p !== null)
    .sort(
      (a, b) =>
        projectGroups.indexOf(a.group) - projectGroups.indexOf(b.group) ||
        a.order - b.order
    )
    .map(projectMetadata);
}

export function getProjectBySlug(
  slug: string,
  locale: Locale = defaultLocale
): ProjectEntry | null {
  if (!listProjectSlugs().includes(slug)) return null;
  return readProject(slug, locale);
}

function stripContent(entry: ContentEntry): ContentMeta {
  return {
    slug: entry.slug,
    kind: entry.kind,
    title: entry.title,
    date: entry.date,
    tags: entry.tags,
    summary: entry.summary,
    readingTime: entry.readingTime,
    draft: entry.draft,
  };
}

/** Only published, public content belongs in the keyboard search. */
export function getSearchIndex(locale: Locale): SearchItem[] {
  return [
    ...getAllProjects(locale).map(({ slug, title, stack, org, keywords = [] }) => ({
      type: "lab" as const, path: "/lab/" + slug, title,
      keywords: [slug, org, ...stack, ...keywords].join(" "),
    })),
    ...[...getAllPosts(locale), ...getAllNotes(locale)].map(({ kind, slug, title, tags }) => ({
      type: kind, path: "/blog/" + slug, title, keywords: tags.join(" "),
    })),
    ...references.map(({ id, title, author, tags }) => ({
      type: "refs" as const, path: "/refs#" + id, title, keywords: [author, ...tags].join(" "),
    })),
  ];
}
