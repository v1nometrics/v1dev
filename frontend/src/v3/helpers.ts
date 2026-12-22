import { localPath, plainPath } from "@/config/site";
import type { Locale } from "@/i18n";
import { monthNames } from "@/lib/dates";
import type { ContentMeta, ProjectMeta } from "@/lib/content";
import { copyFor } from "./copy";
import { areas, order, screens, trail, type PageKey, type Tone, type WorkSlug } from "./story";

export const statusGlyph: Record<string, string> = {
  production: "●",
  development: "◐",
  completed: "○",
  archived: "□",
};

export function plain(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function two(n: number) {
  return String(n).padStart(2, "0");
}

export function pageHref(locale: Locale, key: PageKey): string {
  if (key === "inicio") return localPath(locale, "/");
  if (key === "agora") return localPath(locale, "/now");
  return localPath(locale, "/" + key);
}

export function workHref(locale: Locale, slug: string): string {
  return localPath(locale, "/lab/" + slug);
}

export function postHref(locale: Locale, slug: string): string {
  return localPath(locale, "/blog/" + slug);
}

export function areaHref(locale: Locale, areaKey: string): string {
  return localPath(locale, "/lab") + "#g-" + areaKey;
}

export function isWorkSlug(slug: string): slug is WorkSlug {
  return trail.some((t) => t.slug === slug);
}

export function areaForProject(project: Pick<ProjectMeta, "group">) {
  return areas.find((a) => a.key === project.group) ?? areas[0];
}

export function toneForWork(slug: string, group?: ProjectMeta["group"]): Tone {
  if (group) return (areas.find((a) => a.key === group) ?? areas[0]).tone;
  const area = areas.find((a) => a.lead === slug);
  return area ? area.tone : "papel";
}

export function orderedProjects(projects: ProjectMeta[]): ProjectMeta[] {
  const bySlug = new Map(projects.map((p) => [p.slug, p]));
  return trail.map((t) => bySlug.get(t.slug)).filter((p): p is ProjectMeta => Boolean(p));
}

export function formatDay(dateStr: string, locale: Locale): string {
  // The calendar and the server must agree even when browser ICU abbreviates September differently.
  const [year, month, day] = dateStr.slice(0, 10).split("-").map(Number);
  return [day, monthNames(locale)[month - 1], year].join(locale === "pt-BR" ? " de " : " ");
}

export function resolveHref(locale: Locale, href: string): { href: string; external: boolean } {
  if (href.startsWith("mailto:") || href.startsWith("tel:")) {
    return { href, external: false };
  }
  if (href.startsWith("http://") || href.startsWith("https://")) {
    try {
      const u = new URL(href);
      if (u.origin === "https://v1torres.dev") {
        const clean = plainPath(u.pathname);
        if (clean === "/cv.pdf" || clean.endsWith(".webp") || clean.endsWith(".xml")) {
          return { href: clean, external: true };
        }
        const hash = u.hash.startsWith("#lab-") ? "#g-" + u.hash.slice(5) : u.hash;
        return { href: localPath(locale, clean) + hash, external: false };
      }
    } catch {
      return { href, external: true };
    }
    return { href, external: true };
  }
  if (href.startsWith("/")) {
    const [rawPath, rawHash] = href.split("#");
    const clean = plainPath(rawPath);
    if (clean === "/cv.pdf" || clean.endsWith(".webp") || clean.endsWith(".xml")) {
      return { href: clean, external: true };
    }
    const hash = rawHash ? "#" + (rawHash.startsWith("lab-") ? "g-" + rawHash.slice(4) : rawHash) : "";
    return { href: localPath(locale, clean) + hash, external: false };
  }
  return { href, external: false };
}

export type ItineraryStop = { href: string; name: string };
export type Itinerary = {
  i: number;
  n: number;
  prev: ItineraryStop | null;
  next: ItineraryStop | null;
};

export function pageLabel(locale: Locale, key: PageKey): string {
  const c = copyFor(locale);
  if (key === "inicio") return c.ui.home;
  if (key === "agora") return c.ui.now;
  return key;
}

export function routeMeta(pathname: string): {
  kind: PageKey | "other";
  slug?: string;
  isWork?: boolean;
  isPost?: boolean;
  tone: Tone;
  topTone: Tone;
  flow: boolean;
} {
  const clean = plainPath(pathname);
  if (clean === "/") return { kind: "inicio", tone: "papel", topTone: "papel", flow: true };
  if (clean === "/readme") return { kind: "readme", tone: screens.readme, topTone: screens.readme, flow: false };
  if (clean === "/lab") return { kind: "lab", tone: screens.lab, topTone: screens.lab, flow: false };
  if (clean === "/blog") return { kind: "blog", tone: screens.blog, topTone: screens.blog, flow: false };
  if (clean === "/refs") return { kind: "refs", tone: screens.refs, topTone: screens.refs, flow: true };
  if (clean === "/now") return { kind: "agora", tone: screens.agora, topTone: screens.agora, flow: true };
  if (clean.startsWith("/lab/")) {
    const slug = clean.slice(5).split("/")[0];
    const lastWork = trail[trail.length - 1].slug === slug;
    return { kind: "lab", slug, isWork: true, tone: "papel", topTone: toneForWork(slug), flow: lastWork };
  }
  if (clean.startsWith("/blog/")) {
    const slug = clean.slice(6).split("/")[0];
    return { kind: "blog", slug, isPost: true, tone: "papel", topTone: screens.blog, flow: false };
  }
  return { kind: "other", tone: "papel", topTone: "papel", flow: false };
}

export function computeItinerary(
  pathname: string,
  locale: Locale,
  writing: Pick<ContentMeta, "slug" | "title">[],
): Itinerary | null {
  const info = routeMeta(pathname);
  if (info.kind === "inicio" || info.kind === "other") return null;
  const c = copyFor(locale);
  const toPart = (k: PageKey): ItineraryStop => ({ href: pageHref(locale, k), name: pageLabel(locale, k) });

  if (info.isWork && info.slug) {
    const i = trail.findIndex((t) => t.slug === info.slug);
    if (i < 0) return null;
    const at = (j: number): ItineraryStop => ({
      href: workHref(locale, trail[j].slug),
      name: c.works[trail[j].slug].word,
    });
    return {
      i,
      n: trail.length,
      prev: i > 0 ? at(i - 1) : toPart("inicio"),
      next: i < trail.length - 1 ? at(i + 1) : toPart("agora"),
    };
  }

  if (info.isPost && info.slug) {
    const i = writing.findIndex((w) => w.slug === info.slug);
    if (i < 0) return null;
    const at = (j: number): ItineraryStop => ({
      href: postHref(locale, writing[j].slug),
      name: writing[j].title,
    });
    return {
      i,
      n: writing.length,
      prev: i > 0 ? at(i - 1) : toPart("blog"),
      next: i < writing.length - 1 ? at(i + 1) : toPart("refs"),
    };
  }

  const pages = order.slice(1);
  const i = pages.indexOf(info.kind);
  if (i < 0) return null;
  return {
    i,
    n: pages.length,
    prev: i > 0 ? toPart(pages[i - 1]) : toPart("inicio"),
    next: i < pages.length - 1 ? toPart(pages[i + 1]) : null,
  };
}

export function formatDualClocks(locale: Locale, now = new Date()): string {
  const tag = locale === "en" ? "en-GB" : locale === "es" ? "es-ES" : "pt-BR";
  const at = (zone: string) => now.toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone });
  return `alicante ${at("Europe/Madrid")} · joão pessoa ${at("America/Fortaleza")}`;
}

/** Keep the last two words together, so a narrow screen never strands one. */
export const bind = (text: string) => text.replace(/ (\S+)$/, "\u00a0$1");
