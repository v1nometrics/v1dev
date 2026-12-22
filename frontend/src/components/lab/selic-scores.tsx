"use client";

import { useState } from "react";
import type { Locale } from "@/i18n";
import { forecasts, scores, type Month } from "./selic";
import styles from "./selic.module.css";

const copy = {
  "pt-BR": {
    metric: "medida de erro", sample: "amostra", mae: "erro absoluto médio", rmse: "raiz do erro quadrático médio",
    changed: "com mudança", unchanged: "sem mudança", months: "meses",
    models: ["repetir a taxa", "histórico da Selic", "histórico + Focus", "histórico + Focus + atividade", "histórico + Focus + calendário"],
    units: "pontos-base", best: "menor erro", note: "Só sabemos se houve mudança depois de fechar o mês.",
    decision: "decisão no mês", timing: "O Copom anunciou a decisão e ela entrou em vigor no mês previsto.",
    csv: "previsões mensais",
  },
  en: {
    metric: "error measure", sample: "sample", mae: "mean absolute error", rmse: "root mean squared error",
    changed: "rate changed", unchanged: "rate held", months: "months",
    models: ["no change", "rate history", "history + inflation outlook", "history + outlook + activity", "history + outlook + calendar"],
    units: "basis points", best: "lowest error", note: "We only know whether the rate changed after the month ends.",
    decision: "decision months", timing: "The decision was announced and took effect within the forecast month.",
    csv: "monthly forecasts",
  },
  es: {
    metric: "medida de error", sample: "muestra", mae: "error absoluto medio", rmse: "raíz del error cuadrático medio",
    changed: "con cambio", unchanged: "sin cambio", months: "meses",
    models: ["repetir el tipo", "historial de la Selic", "historial + Focus", "historial + Focus + actividad", "historial + Focus + calendario"],
    units: "puntos básicos", best: "menor error", note: "Solo sabemos si hubo un cambio una vez cerrado el mes.",
    decision: "decisión del mes", timing: "La decisión se anunció y entró en vigor en el mes previsto.",
    csv: "previsiones mensuales",
  },
};

export function SelicScores({ locale, months }: { locale: Locale; months: Month[] }) {
  const t = copy[locale];
  const [metric, setMetric] = useState<"mae" | "rmse">("mae");
  const [sample, setSample] = useState("all");
  const { count, errors } = scores(months, sample, metric);
  const years = Array.from(new Set(months.map(m => m.year)));
  const format = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const best = errors.indexOf(Math.min(...errors));
  // RMSE bounds MAE. Keep the same axis when the reader switches measures.
  const scale = Math.ceil(Math.max(...scores(months, sample, "rmse").errors) / 10) * 10;
  return (
    <figure id="selic" className={styles.figure}>
      <div className={styles.board}>
        <div className={styles.controls}>
          <label>{t.metric}
            <select value={metric} onChange={e => setMetric(e.target.value === "mae" ? "mae" : "rmse")}>
              <option value="mae">{t.mae}</option>
              <option value="rmse">{t.rmse}</option>
            </select>
          </label>
          <label>{t.sample}
            <select value={sample} onChange={e => setSample(e.target.value)}>
              <option value="all">{years[0]}–{years.at(-1)}</option>
              <option value="decision">{t.decision}</option>
              <option value="changed">{t.changed}</option>
              <option value="unchanged">{t.unchanged}</option>
              {years.map(year => <option key={year}>{year}</option>)}
            </select>
          </label>
        </div>
        <div className={styles.legend}><span data-count>{count} {t.months}</span><span data-scale>0–{scale} {t.units}</span></div>
        {forecasts.map((key, i) => (
          <div key={key} className={styles.row} data-best={best === i}>
            <span>{t.models[i]}</span>
            <div className={styles.track} aria-hidden="true">
              <i style={{ width: (100 * errors[i] / scale) + "%" }} />
            </div>
            <span className={styles.value}>{format.format(errors[i])}</span>
          </div>
        ))}
      </div>
      <figcaption>
        <span aria-live="polite" aria-atomic="true">
          {t.best} · {t.models[best]} ({format.format(errors[best])} {t.units}).
          {sample === "decision" && " " + t.timing}
          {["changed", "unchanged"].includes(sample) && " " + t.note}
        </span>{" "}
        <a download href="/blog/selic/predictions.csv">{t.csv} (CSV) ↓</a>
      </figcaption>
    </figure>
  );
}
