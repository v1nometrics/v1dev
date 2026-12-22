"use client";

import { useState } from "react";
import type { Locale } from "@/i18n";
import data from "@/data/pim-dea.json";
import { measures, scores, panelUrl, type Series } from "./pim-scores";

const copy = {
  "pt-BR": {
    edition: "Cálculo", verificada: "Recálculo", arquivo: "Arquivo do TCC",
    sector: "Subsetor", period: "Período", average: "Média", paths: ["Escala", "Hiato tecnológico", "Cluster unitário"],
    metrics: ["Técnica · VRS", "Técnica · CRS", "Escala", "No cluster", "Hiato · TGR"],
    panel: "Série anual", empty: "sem observação", missing: "sem escore",
    note: "Escores de 0 a 1. A média usa os anos disponíveis para cada indicador.",
    scale: "Faltam CRS e escala do Eletroeletrônico em 2020.",
    leather: "Sem ICMS identificado para Couros em 2018. A série começa em 2019.",
    single: "Brinquedos está sozinho no cluster. O escore interno vale 1 por convenção.",
  },
  en: {
    edition: "Calculation", verificada: "Recalculated", arquivo: "Thesis archive",
    sector: "Subsector", period: "Period", average: "Mean", paths: ["Scale", "Technology gap", "Singleton cluster"],
    metrics: ["Technical · VRS", "Technical · CRS", "Scale", "Within cluster", "Gap ratio · TGR"],
    panel: "Annual data (PT)", empty: "no observation", missing: "no score",
    note: "Scores range from 0 to 1. Each mean uses the available years for that measure.",
    scale: "Electronics has no CRS or scale score for 2020.",
    leather: "No ICMS figure was identified for Leather Goods in 2018. Its series begins in 2019.",
    single: "Toys is the only member of its cluster. Its within-cluster score is 1 by convention.",
  },
  es: {
    edition: "Cálculo", verificada: "Recálculo", arquivo: "Archivo original",
    sector: "Subsector", period: "Periodo", average: "Media", paths: ["Escala", "Brecha tecnológica", "Clúster unitario"],
    metrics: ["Técnica · VRS", "Técnica · CRS", "Escala", "En el clúster", "Brecha · TGR"],
    panel: "Serie anual (PT)", empty: "sin observación", missing: "sin puntuación",
    note: "Puntuaciones de 0 a 1. Cada media incluye los años disponibles para ese indicador.",
    scale: "Faltan los valores de CRS y escala de Electrónica en 2020.",
    leather: "No se identificó el ICMS de Cuero en 2018. Su serie empieza en 2019.",
    single: "Juguetes es el único miembro de su clúster. Su eficiencia interna vale 1 por convenio.",
  },
};

const examples = [
  ["Eletroeletrônico", "Têxtil"],
  ["Ótico", "Mineral Não Metálico"],
  ["Brinquedos", "Duas Rodas"],
];

export function PimComparison({ locale }: { locale: Locale }) {
  const c = copy[locale];
  const [series, setSeries] = useState<Series>("verificada");
  const [pair, setPair] = useState(examples[0]);
  const [year, setYear] = useState<number | null>(null);
  const activeExample = examples.findIndex(row => row.every((name, i) => pair[i] === name));
  const indicator = ["escala", "tgr", "interna"][activeExample] ?? "dea";
  const label = locale === "en" ? "nameEn" : locale === "es" ? "nameEs" : "name";
  const options = [...data.subsectors].sort((a, b) => a[label].localeCompare(b[label], locale));
  const names = pair.map(name => options.find(s => s.name === name)![label]);
  const samples = pair.map(name => scores(name, year, series));
  const format = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });

  return (
    <figure className="mdx-chart pim-compare" id="comparar">
      <div className="pim-board">
        <p className="pim-static">{c[series]} · {year ?? (c.average + " 2018–23")}<br />A · {names[0]}<br />B · {names[1]}</p>
        <div className="pim-editions" role="group" aria-label={c.edition}>
          {(["verificada", "arquivo"] as const).map(key => (
            <button type="button" key={key} aria-pressed={series === key} onClick={() => setSeries(key)}>
              {c[key]}
            </button>
          ))}
        </div>
        <div className="pim-paths">
          {examples.map((example, i) => (
            <button type="button" key={example[0]} aria-pressed={i === activeExample}
              onClick={() => { setPair(example); setYear(null); }}>
              {c.paths[i]}
            </button>
          ))}
        </div>
        <div className="pim-pickers">
          {pair.map((name, i) => (
            <label key={i}>
              {c.sector} {i ? "B" : "A"}
              <select value={name} onChange={e => setPair(pair.map((n, j) => i === j ? e.target.value : n))}>
                {options.map(s => (
                  <option key={s.name} value={s.name} disabled={s.name === pair[1-i]}>{s[label]}</option>
                ))}
              </select>
            </label>
          ))}
          <label>
            {c.period}
            <select value={year ?? ""} onChange={e => setYear(Number(e.target.value) || null)}>
              <option value="">{c.average} 2018–23</option>
              {data.years.map(y => <option key={y.year}>{y.year}</option>)}
            </select>
          </label>
        </div>
        <div aria-live="polite" aria-atomic="true">
          {measures.map((key, index) => (
            <div key={key} className="pim-measure">
              <span>{c.metrics[index]}</span>
              {samples.map((sample, i) => {
                const value = sample.mean(key);
                return (
                  <div key={i} className="pim-score">
                    <span className="sr-only">{names[i]} </span>
                    <b aria-hidden="true">{i ? "B" : "A"}</b>
                    <span className="pim-track" aria-hidden="true">
                      {value !== null && <i style={{ width: Math.min(1, value) * 100 + "%" }} />}
                    </span>
                    {value === null ? (sample.count ? c.missing : c.empty) : format.format(value)}
                  </div>
                );
              })}
            </div>
          ))}
          <div className="pim-notes">
            {samples.some(s => s.count !== s.scaleCount) && <p>{c.scale}</p>}
            {pair.includes("Couros e Similares") && (!year || year === 2018) && <p>{c.leather}</p>}
            {pair.includes("Brinquedos") && <p>{c.single}</p>}
          </div>
        </div>
        <div className="links">
          {pair.map((name, i) => (
            <a key={name} href={panelUrl(name, year ?? 2023, indicator, locale, series)} target="_blank" rel="noopener noreferrer">
              {c.panel} · {names[i]} ↗
            </a>
          ))}
        </div>
      </div>
      <figcaption>{c.note}</figcaption>
    </figure>
  );
}
