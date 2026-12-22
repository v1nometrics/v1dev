import type { Locale } from "@/i18n";
import rows from "@/data/pim-scores.json";

export const measures = ["dea", "crs", "escala", "interna", "tgr"] as const;
export type Measure = (typeof measures)[number];

export function scores(name: string, year: number | null) {
  const sample = rows.filter(r => r.name === name && (year === null || r.year === year));
  function mean(key: Measure) {
    const values = sample.map(r => r[key]).filter(v => v !== null);
    return values.length ? values.reduce((a, b) => a + b, 0) / values.length : null;
  }
  return { mean, count: sample.length, scaleCount: sample.filter(r => r.escala !== null).length };
}

export const PANEL = "https://v1nometrics.github.io/tcc-pim-resultados/";

export function researchUrl(href: string, locale: Locale) {
  if (locale === "pt-BR" || !href.startsWith(PANEL)) return href;
  const url = new URL(href);
  if (url.pathname === "/tcc-pim-resultados/" || url.pathname === "/tcc-pim-resultados/apresentacao.html")
    url.searchParams.set("lang", locale);
  return url.href;
}

export function panelUrl(name: string, year = 2023, indicator = "dea", locale: Locale = "pt-BR") {
  const query = new URLSearchParams({ subsetor: name, ano: String(year), indicador: indicator });
  return researchUrl(PANEL + "?" + query + "#dados", locale);
}
