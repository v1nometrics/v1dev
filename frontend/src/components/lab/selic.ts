export const forecasts = ["last", "history", "focus", "taylor", "calendar"] as const;
export type Month = Record<(typeof forecasts)[number] | "actual", number> & { year: string; decision: boolean };

// The R export is a fixed, unquoted file of dates and numbers.
export function readMonths(csv: string): Month[] {
  const [header, ...lines] = csv.trim().split(/\r?\n/);
  const fields = header.split(",");
  if (lines.length !== 120) throw new Error("Expected 120 Selic forecasts");
  return lines.map((line, i) => {
    const row = line.split(",");
    const date = new Date(Date.UTC(2016, i, 1)).toISOString().slice(0, 7);
    if (row[fields.indexOf("month")] !== date) throw new Error("Expected month " + date);
    function rate(key: string) {
      const value = row[fields.indexOf(key)];
      if (!value?.trim() || !Number.isFinite(Number(value))) throw new Error("Invalid rate " + key);
      return Number(value);
    }
    const flag = row[fields.indexOf("decision_window")];
    if (flag !== "0" && flag !== "1") throw new Error("Missing Copom calendar flag for " + date);
    return {
      decision: flag === "1",
      year: date.slice(0, 4), actual: rate("actual"), last: rate("last"),
      history: rate("history"), focus: rate("focus"), taylor: rate("taylor"),
      calendar: rate("calendar"),
    };
  });
}

export function scores(months: Month[], sample: string, metric: "mae" | "rmse") {
  const rows = months.filter(m => {
    if (sample === "decision") return m.decision;
    if (sample === "changed") return m.actual !== m.last;
    if (sample === "unchanged") return m.actual === m.last;
    return sample === "all" || sample === m.year;
  });
  const errors = forecasts.map(key => {
    const total = rows.reduce((sum, m) => {
      const bp = (m[key] - m.actual) * 100;
      return sum + (metric === "mae" ? Math.abs(bp) : bp * bp);
    }, 0);
    const mean = total / rows.length;
    return metric === "mae" ? mean : Math.sqrt(mean);
  });
  return { errors, count: rows.length };
}
