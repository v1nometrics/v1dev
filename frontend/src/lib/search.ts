import { sections } from "@/config/site";
import type { Locale } from "@/i18n";

export type SearchItem = {
  path: string;
  type: "lab" | "blog" | "notes" | "refs" | "page";
  title: string;
  keywords?: string;
};

export function normalizeSearch(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

export function searchItems(query: string, items: SearchItem[], locale: Locale) {
  const pages: SearchItem[] = [
    { type: "page", path: "/", title: locale === "es" ? "inicio" : locale === "en" ? "home" : "início" },
    ...sections.map((title) => ({ type: "page" as const, path: "/" + title, title })),
  ];
  const terms = normalizeSearch(query).trim().split(/\s+/);
  const all = [...pages, ...items];
  if (!terms[0]) return all;
  return all.filter(({ type, title, keywords }) => {
    const index = normalizeSearch([type, title, keywords].join(" "));
    return terms.every((term) => index.includes(term));
  });
}
