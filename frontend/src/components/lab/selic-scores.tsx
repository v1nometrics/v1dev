"use client";

import { useState } from "react";
import type { Locale } from "@/i18n";
import { forecasts, scores, type Month } from "./selic";
import styles from "./selic.module.css";

const copy = {
  "pt-BR": {
    metric: "Medida de erro", sample: "Amostra", mae: "Erro absoluto médio", rmse: "Raiz do erro quadrático médio",
    all: "2016–2025", changed: "Com mudança", unchanged: "Sem mudança", months: "meses",
    models: ["Repetir a taxa", "Histórico da Selic", "Histórico + Focus", "Histórico + Focus + atividade"],
    units: "Pontos-base", best: "Menor erro", note: "Só sabemos se houve mudança depois de fechar o mês.",
  },
  en: {
    metric: "Error measure", sample: "Sample", mae: "Mean absolute error", rmse: "Root mean squared error",
    all: "2016–2025", changed: "Rate changed", unchanged: "Rate held", months: "months",
    models: ["Repeat the rate", "Rate history", "History + Focus", "History + Focus + activity"],
    units: "Basis points", best: "Lowest error", note: "We only know whether the rate changed after the month ends.",
  },
  es: {
    metric: "Medida de error", sample: "Muestra", mae: "Error absoluto medio", rmse: "Raíz del error cuadrático medio",
    all: "2016–2025", changed: "Con cambio", unchanged: "Sin cambio", months: "meses",
    models: ["Repetir la tasa", "Historial de la Selic", "Historial + Focus", "Historial + Focus + actividad"],
    units: "Puntos básicos", best: "Menor error", note: "Solo sabemos si hubo un cambio una vez cerrado el mes.",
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
  const scale = Math.ceil(Math.max(...errors) / 10) * 10;
  return (
    <figure className={styles.figure}>
      <div className={styles.controls}>
        <label>{t.metric}
          <select value={metric} onChange={e => setMetric(e.target.value === "mae" ? "mae" : "rmse")}>
            <option value="mae">{t.mae}</option>
            <option value="rmse">{t.rmse}</option>
          </select>
        </label>
        <label>{t.sample}
          <select value={sample} onChange={e => setSample(e.target.value)}>
            <option value="all">{t.all}</option>
            <option value="changed">{t.changed}</option>
            <option value="unchanged">{t.unchanged}</option>
            {years.map(year => <option key={year}>{year}</option>)}
          </select>
        </label>
      </div>
      <div className={styles.legend}><span>{count} {t.months}</span><span>{t.units}</span></div>
      {forecasts.map((key, i) => (
        <div key={key} className={styles.row} data-best={best === i}>
          <span>{t.models[i]}</span>
          <div className={styles.track} aria-hidden="true">
            <div style={{ width: (100 * errors[i] / scale) + "%" }} />
          </div>
          <span className={styles.value}>{format.format(errors[i])}</span>
        </div>
      ))}
      <figcaption aria-live="polite" aria-atomic="true">
        {t.best} · {t.models[best]} ({format.format(errors[best])}).
        {["changed", "unchanged"].includes(sample) && " " + t.note}
      </figcaption>
    </figure>
  );
}
