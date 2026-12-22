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

export function panelUrl(name: string, year = 2023, indicator = "dea") {
  const query = new URLSearchParams({ subsetor: name, ano: String(year), indicador: indicator });
  return "https://v1nometrics.github.io/tcc-pim-resultados/?" + query + "#dados";
}
