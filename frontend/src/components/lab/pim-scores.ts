import type { Locale } from "@/i18n";
import archive from "@/data/pim-scores.json";
import current from "@/data/pim-verified.json";
import editions from "@/data/pim-revisions.json";
import swaps from "@/data/pim-trial.json";
import peers from "@/data/pim-peers.json";

export const peerGroups = peers;
// PCPR 2025, effective 2023 entries, PDF pp. 9, 11, 12. SUFRAMA Aug 2026 p. 104 and Dec 2023 p. 107.
export const fiscal2023 = {
  federal: 4_169_383_576 + 12_455_214_069 + 4_034_619_530,
  refund: 13_620_083_359,
  sample: 13_240_248_317 - 1_354_301,
};
export const verifiedRows = current;
export type Series = "verificada" | "arquivo";
type Revision = [
  edition: string, tax: number, investment: number, revenue: number, jobs: number,
  vrs: number, otherTax: number, machineryTax: number,
];
export const leatherRevisions = editions as Revision[];

// Only the ICMS field in Miscellaneous changes in the counterfactuals.
// These are separate DEA solutions, not interpolations of the observed scores.
export function revisionTrial(edition: keyof typeof swaps, mixed: boolean) {
  const [, , , , jobs, originalScore, originalTax] = leatherRevisions.find(r => r[0] === edition)!;
  const [tax, score] = mixed ? swaps[edition] : [originalTax, originalScore];
  return { jobs, tax, score, mixed };
}

export const measures = ["dea", "crs", "escala", "interna", "tgr"] as const;
export type Measure = (typeof measures)[number];

export function scores(name: string, year: number | null, series: Series = "verificada") {
  const rows = series === "arquivo" ? archive : verifiedRows;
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
  if (["", "apresentacao.html", "revisoes.html", "edicao-2026-1.html", "edicao-2026-2.html", "edicao-2026-3.html"].some(page => url.origin + url.pathname === PANEL + page))
    url.searchParams.set("lang", locale);
  return url.href;
}

export function panelUrl(name: string, year = 2023, indicator = "dea", locale: Locale = "pt-BR", series: Series = "verificada") {
  const query = new URLSearchParams({ subsetor: name, ano: String(year), indicador: indicator });
  if (series === "arquivo") query.set("base", series);
  return researchUrl(PANEL + "?" + query + "#dados", locale);
}
