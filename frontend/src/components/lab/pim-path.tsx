import type { Locale } from "@/i18n";
import { PANEL, researchUrl } from "./pim-scores";

const destinations = ["eficiencia", "produtividade", "revisoes", "extensao"];
const copy = {
  "pt-BR": {
    heading: "Como a pesquisa avançou",
    edition: "Citar a edição 2026.1",
    steps: [
      ["TCC · UFPB · 2026", "Escala", "No TCC, comparei 23 subsetores entre 2018 e 2023. Por que a eficiência de escala variava tanto entre subsetores na fronteira técnica?"],
      ["Artigo · 2026", "Produtividade", "Para acompanhar a mudança de um ano para outro, usei a mesma referência nos seis anos. Assim pude comparar 114 transições."],
      ["Nota · dez. 2026", "Revisões", "Ao consultar 33 cadernos da SUFRAMA, vi o escore de Couros mudar sem que mudasse um único dado do próprio subsetor."],
      ["Extensão · dez. 2026", "Novos anos", "Com 2024 e 2025 completos, investiguei quem puxou a aceleração da produtividade e quanto a resposta depende da medida de emprego."],
    ],
    title: "Quem puxou a média?",
    legend: "Ganho médio de produtividade por transição anual",
    groups: ["23 subsetores", "Sem Brinquedos e Couros na média"],
    caption: "Mantive os 23 subsetores como referência. Cada biênio tem 46 transições na primeira comparação e 42 na segunda.",
    data: "Baixar os cinco anos em CSV",
  },
  en: {
    heading: "How the research evolved",
    edition: "Cite edition 2026.1 (PT)",
    steps: [
      ["Thesis · UFPB · 2026", "Scale", "I compared 23 subsectors from 2018 to 2023. Electronics and Textiles reached the frontier every year. Why did their scale efficiency differ so much?"],
      ["Paper · 2026", "Productivity", "I used one benchmark for all six years to track changes from one year to the next. That gave me 114 annual transitions to compare."],
      ["Note · Dec 2026", "Revisions", "Across 33 editions of SUFRAMA’s statistics, the score for Leather Goods changed even though its own figures stayed the same."],
      ["Extension · Dec 2026", "Two more years", "With full data for 2024 and 2025, I asked which subsectors drove faster growth and how the definition of employment affected the answer."],
    ],
    title: "What drove the average?",
    legend: "Average productivity gain per annual transition",
    groups: ["All 23 subsectors", "Excluding Toys and Leather Goods from the mean"],
    caption: "All 23 subsectors remain in the benchmark. Each two-year period covers 46 transitions in the first comparison and 42 in the second.",
    data: "Download five years of data (CSV, PT)",
  },
  es: {
    heading: "Cómo avanzó la investigación",
    edition: "Citar la edición 2026.1 (PT)",
    steps: [
      ["Tesis · UFPB · 2026", "Escala", "Comparé 23 subsectores de 2018 a 2023. Electrónica y Textil alcanzaron la frontera cada año. ¿Por qué era tan distinta su eficiencia de escala?"],
      ["Artículo · 2026", "Productividad", "Para seguir los cambios de un año a otro, usé la misma referencia durante los seis años. Así pude comparar 114 transiciones."],
      ["Nota · dic. 2026", "Revisiones", "Al consultar 33 ediciones de las estadísticas de la SUFRAMA, vi cambiar la eficiencia de Artículos de cuero sin que cambiaran sus propios datos."],
      ["Extensión · dic. 2026", "Dos años más", "Con los datos completos de 2024 y 2025, estudié qué subsectores impulsaron la aceleración y cómo influye la definición de empleo."],
    ],
    title: "¿Qué impulsó la media?",
    legend: "Aumento medio de la productividad por transición anual",
    groups: ["Los 23 subsectores", "Sin Juguetes ni Artículos de cuero en la media"],
    caption: "Los 23 subsectores siguen como referencia. Cada bienio incluye 46 transiciones en la primera comparación y 42 en la segunda.",
    data: "Descargar cinco años en CSV (PT)",
  },
};

export function PimPath({ locale }: { locale: Locale }) {
  const c = copy[locale];
  return (
    <nav id="trajetoria" className="sec pim-path" aria-labelledby="path-title">
      <div className="path-head">
        <h2 id="path-title">{c.heading}</h2>
        <a className="link" href={researchUrl(PANEL + "edicao-2026-1.html#citar", locale)}>{c.edition} ↗</a>
      </div>
      <ol>
        {c.steps.map(([stage, topic, text], i) => (
          <li key={stage}>
            <a href={"#" + destinations[i]}>
              <span>{stage}</span>
              <strong>{topic} <span aria-hidden="true">↓</span></strong>
            </a>
            <p>{text}</p>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// 2026.1 · geometric means of annual changes in global CRS scores, October 2026.
// Both rows use the same frontier. Only the observations entering the mean change.
const gains = [[0.032614848307, 0.104524016077], [0.057346577314, 0.029428712012]];
export function PimRhythm({ locale }: { locale: Locale }) {
  const c = copy[locale];
  const format = new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 2, signDisplay: "always" });
  return (
    <figure className="pim-rhythm" aria-labelledby="rhythm-title">
      <h3 id="rhythm-title">{c.title}</h3>
      <p>{c.legend}</p>
      {gains.map((row, i) => (
        <div key={i}>
          <strong>{c.groups[i]}</strong>
          {row.map((gain, j) => (
            <div className="rhythm-bar" key={j}>
              <span>{j === 0 ? "2021–23" : "2023–25"}</span>
              <span aria-hidden="true"><i style={{ width: `${100 * gain / 0.12}%` }} /></span>
              <b>{format.format(gain)}</b>
            </div>
          ))}
        </div>
      ))}
      <figcaption>{c.caption}</figcaption>
      <a className="link" href="https://github.com/v1nometrics/tcc-pim-resultados/releases/download/v2026.1/painel-2021-2025.csv">{c.data} ↓</a>
    </figure>
  );
}
