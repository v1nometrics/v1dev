import type { ReactNode } from "react";
import type { Locale } from "@/i18n";
import { PANEL, panelUrl, researchUrl, verifiedRows, peerGroups, fiscal2023 } from "./pim-scores";
import rows from "@/data/pim-scores.json";
import data from "@/data/pim-dea.json";

// Building blocks for a study page: each chapter asks one question, answers it in a sentence
// and keeps the figure beside the text instead of below it.

export function Chapter({
  locale,
  id,
  n,
  label,
  title,
  children,
}: {
  locale: Locale;
  id: string;
  n?: string;
  label: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="sec g st-chapter" id={id} aria-labelledby={`${id}-title`}>
      <p className="ch-kicker">
        {n ? <span>{n}</span> : null}
        {label}
        <a href="#capitulos">{{ "pt-BR": "capítulos", en: "chapters", es: "capítulos" }[locale]} ↑</a>
      </p>
      <h2 className="ch-title" id={`${id}-title`}>
        {title}
      </h2>
      <div className="ch-body">{children}</div>
    </section>
  );
}

export function Split({ children }: { children: ReactNode }) {
  return <div className="st-split">{children}</div>;
}

export function Side({ children }: { children: ReactNode }) {
  return <div className="st-side story">{children}</div>;
}

export function Visual({ children }: { children: ReactNode }) {
  return <div className="st-visual story">{children}</div>;
}

export function Lede({ children }: { children: ReactNode }) {
  return <div className="st-lede">{children}</div>;
}

export function Note({ children }: { children: ReactNode }) {
  return <div className="st-note">{children}</div>;
}

export function Sources({ children }: { children: ReactNode }) {
  return <div className="st-sources">{children}</div>;
}

export function Method({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="st-method">
      <summary>{title}</summary>
      <div className="story">{children}</div>
    </details>
  );
}

const versionCopy = {
  "pt-BR": {
    old: "TCC · cálculo histórico",
    now: "Artigo · fronteira global",
    of: "de 114 transições",
    oldNote: "Para 23 pares de anos, o cálculo original ficou sem índice. Diversos, Madeireiro e Têxtil ficaram fora da média em todos os intervalos.",
    nowNote: "A fronteira global reúne as 137 observações. Isso permite comparar cada subsetor com a mesma referência ao longo dos seis anos.",
    caption: "Cada marca é uma transição anual. Marcas vazias indicam índices ausentes. As taxas são médias geométricas por transição, calculadas primeiro por subsetor. Não equivalem à variação acumulada nos seis anos.",
  },
  en: {
    old: "Thesis · original calculation",
    now: "Paper · global frontier",
    of: "of 114 transitions",
    oldNote: "For 23 year pairs the original calculation produced no index. Miscellaneous, Timber and Textiles were left out of the mean in every interval.",
    nowNote: "The global frontier pools all 137 observations, so every subsector is measured against the same reference across the six years.",
    caption: "Each mark is one annual transition. Empty marks are missing indices. Rates are geometric means per transition, taken first within each subsector. They are not the cumulative change over six years.",
  },
  es: {
    old: "Trabajo · cálculo original",
    now: "Artículo · frontera global",
    of: "de 114 transiciones",
    oldNote: "En 23 pares de años el cálculo original quedó sin índice. Diversos, Madera y Textil quedaron fuera de la media en todos los intervalos.",
    nowNote: "La frontera global reúne las 137 observaciones. Así cada subsector se compara con la misma referencia durante los seis años.",
    caption: "Cada marca es una transición anual. Las marcas vacías indican índices ausentes. Las tasas son medias geométricas por transición, calculadas primero por subsector. No equivalen a la variación acumulada en los seis años.",
  },
};

// Geometric mean by subsector, then across subsectors with equal weight.
function productivity(key: "malmquist" | "malmquist_global") {
  const bySector = new Map<string, number[]>();
  for (const r of rows) {
    const v = r[key];
    if (v === null) continue;
    bySector.set(r.name, [...(bySector.get(r.name) ?? []), Math.log(v)]);
  }
  const means = [...bySector.values()].map((logs) => logs.reduce((a, b) => a + b, 0) / logs.length);
  return Math.exp(means.reduce((a, b) => a + b, 0) / means.length);
}

export function PimVersions({ locale }: { locale: Locale }) {
  const c = versionCopy[locale];
  const transitions = rows.filter((r) => r.malmquist_global !== null);
  const present = transitions.filter((r) => r.malmquist !== null).length;
  const decimal = (v: number) => v.toFixed(3).replace(".", locale === "en" ? "." : ",");
  const rate = new Intl.NumberFormat(locale, { style: "percent", signDisplay: "always", minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const versions = [
    { key: "malmquist" as const, label: c.old, count: present, note: c.oldNote },
    { key: "malmquist_global" as const, label: c.now, count: transitions.length, note: c.nowNote },
  ];

  return (
    <figure className="pim-versions">
      <div>
        {versions.map(({ key, label, count, note }) => {
          const m = productivity(key);
          return (
            <div key={key} className="pim-version">
              <p className="pim-version-label">{label}</p>
              <strong>{rate.format(m - 1).replace("-", "−").replace(/\s/g, "")}</strong>
              <div className="pim-tiles" aria-hidden="true">
                {transitions.map((r) => (
                  <i key={r.name + r.year} className={r[key] === null ? "missing" : undefined} />
                ))}
              </div>
              <p className="pim-version-count">
                {count} {c.of} · M = {decimal(m)}
              </p>
              <p>{note}</p>
            </div>
          );
        })}
      </div>
      <figcaption>{c.caption}</figcaption>
    </figure>
  );
}

const gapCopy = {
  "pt-BR": {
    title: "Cluster intensivo em capital · TGR médio de 2018 a 2023",
    study: "Estudo", mean: "Média", sector: "Subsetor",
    caption: "O ponto mostra o TGR no cluster do estudo. O traço marca a média de todas as 15.504 maneiras de escolher cinco pares para o mesmo subsetor. A escala vai de 0 a 1.",
  },
  en: {
    title: "Capital-intensive group · mean TGR, 2018–2023",
    study: "Study", mean: "Mean", sector: "Subsector",
    caption: "The dot shows the study group. The tick marks the average across all 15,504 ways to choose five peers for the same subsector. The scale runs from 0 to 1.",
  },
  es: {
    title: "Grupo intensivo en capital · TGR medio de 2018 a 2023",
    study: "Estudio", mean: "Media", sector: "Subsector",
    caption: "El punto indica el grupo del estudio. La línea vertical marca el promedio de las 15.504 formas de elegir a cinco pares para el mismo subsector. La escala va de 0 a 1.",
  },
};

export function PimGap({ locale }: { locale: Locale }) {
  const c = gapCopy[locale];
  const format = (n: number) => n.toFixed(3).replace(".", locale === "en" ? "." : ",");
  return (
    <figure className="pim-gap">
      <table>
        <caption>{c.title}</caption>
        <thead>
          <tr>
            <th scope="col" colSpan={2}>{c.sector}</th>
            <th scope="col"><i aria-hidden="true" className="pim-dot" />{c.study}</th>
            <th scope="col"><i aria-hidden="true" className="pim-tick" />{c.mean}</th>
          </tr>
        </thead>
        <tbody>
          {peerGroups.map(({ name, observed, average }) => {
            const sector = data.subsectors.find(s => s.name === name)!;
            return (
              <tr key={name}>
                <th scope="row">{locale === "es" ? sector.nameEs : locale === "en" ? sector.nameEn : name}</th>
                <td aria-hidden="true">
                  <div className="pim-gap-axis">
                    <span style={{ left: Math.min(observed, average) * 100 + "%", width: Math.abs(average - observed) * 100 + "%" }} />
                    <i className="pim-tick" style={{ left: average * 100 + "%" }} />
                    <i className="pim-dot" style={{ left: observed * 100 + "%" }} />
                  </div>
                </td>
                <td>{format(observed)}</td>
                <td>{format(average)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <figcaption>{c.caption}</figcaption>
    </figure>
  );
}

// The study explains; the panel is where the numbers are queried. Each link opens the panel on the matching selection.
const panelCopy = {
  "pt-BR": {
    label: "Painel de dados",
    title: "Consulte qualquer subsetor, ano e indicador",
    rows: [
      ["Faturamento, emprego, ICMS e investimento", "Série de 2018 a 2023, do polo ou de um subsetor"],
      ["Eficiência técnica em 2023", "Os 23 escores do ano, em ordem"],
      ["Hiato tecnológico (TGR)", "Distância entre a fronteira do cluster e a do polo"],
      ["Malmquist global", "Índice por transição anual, com o cálculo original ao lado"],
      ["Fontes e reprodução", "Valor do incentivo, CSV das 114 transições e citação"],
    ],
    more: ["Apresentação", "Síntese em PDF", "Código e dados"],
  },
  en: {
    label: "Data panel · in Portuguese",
    title: "Query any subsector, year and indicator",
    rows: [
      ["Revenue, employment, ICMS and investment", "2018–2023 series for the pole or a single subsector"],
      ["Technical efficiency in 2023", "All 23 scores for the year, ranked"],
      ["Technology gap (TGR)", "Distance between the cluster frontier and the pole's"],
      ["Global Malmquist", "Index per annual transition, beside the original calculation"],
      ["Sources and reproduction", "Incentive value, CSV of the 114 transitions and citation"],
    ],
    more: ["Presentation", "Summary PDF", "Code and data"],
  },
  es: {
    label: "Panel de datos · en portugués",
    title: "Consulta cualquier subsector, año e indicador",
    rows: [
      ["Facturación, empleo, ICMS e inversión", "Serie de 2018 a 2023, del polo o de un subsector"],
      ["Eficiencia técnica en 2023", "Las 23 puntuaciones del año, ordenadas"],
      ["Brecha tecnológica (TGR)", "Distancia entre la frontera del clúster y la del polo"],
      ["Malmquist global", "Índice por transición anual, junto al cálculo original"],
      ["Fuentes y reproducción", "Valor del incentivo, CSV de las 114 transiciones y cita"],
    ],
    more: ["Presentación", "Síntesis en PDF", "Código y datos"],
  },
};

const panelLinks = [
  "?indicador=faturamento&ano=2023#dados",
  "?indicador=dea&ano=2023#dados",
  "?indicador=tgr&ano=2023#dados",
  "?indicador=malmquist_global&ano=2023#dados",
  "#fontes",
];

export function PimPanel({ locale }: { locale: Locale }) {
  const c = panelCopy[locale];
  const more = [PANEL + "apresentacao.html", PANEL + "pesquisa-pim.pdf", "https://github.com/v1nometrics/tcc-pim-resultados"];
  return (
    <nav className="pim-panel" aria-label={c.label}>
      <p className="pim-version-label">{c.label}</p>
      <p className="pim-panel-title">{c.title}</p>
      <ul>
        {c.rows.map(([title, sub], i) => (
          <li key={title}>
            <a href={researchUrl(PANEL + panelLinks[i], locale)} target="_blank" rel="noopener noreferrer">
              <span>
                <strong>{title}</strong>
                <span>{sub}</span>
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="pim-panel-more">
        {c.more.map((label, i) => (
          <a key={label} href={researchUrl(more[i], locale)} target="_blank" rel="noopener noreferrer">
            {label} ↗
          </a>
        ))}
      </p>
    </nav>
  );
}

const peerCopy = {
  "pt-BR": ["Os três menores escores do polo em 2023", "Polo", "Cluster", "Selecione um subsetor para consultar a série anual no painel."],
  en: ["The three lowest scores in the pole in 2023", "Pole", "Cluster", "Select a subsector to see its annual data in the panel (PT)."],
  es: ["Las tres puntuaciones más bajas del polo en 2023", "Polo", "Clúster", "Elige un subsector para consultar la serie anual en el panel (PT)."],
};

export function PimPeers({ locale }: { locale: Locale }) {
  const [title, overall, group, tip] = peerCopy[locale];
  const format = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const sectors = verifiedRows.filter(r => r.year === 2023).sort((a, b) => a.dea - b.dea).slice(0, 3);

  return (
    <figure className="pim-peers">
      <p className="pim-version-label">{title}</p>
      <div className="peer-head" aria-hidden="true">
        <span>● {overall}</span><span>□ {group}</span>
      </div>
      {sectors.map(row => {
        const s = data.subsectors.find(sector => sector.name === row.name)!;
        return (
          <a className="peer" key={row.name} href={panelUrl(row.name, 2023, "interna", locale)} target="_blank" rel="noopener noreferrer">
            <span>{locale === "en" ? s.nameEn : locale === "es" ? s.nameEs : s.name} ↗</span>
            <span className="peer-axis" aria-hidden="true">
              <i style={{ left: row.dea * 100 + "%", width: Math.max(0, row.interna - row.dea) * 100 + "%" }} />
            </span>
            <span><span className="sr">{overall} </span>{format.format(row.dea)}</span>
            <span><span className="sr">{group} </span>{format.format(row.interna)}</span>
          </a>
        );
      })}
      <figcaption>{tip}</figcaption>
    </figure>
  );
}

const fiscalCopy = {
  "pt-BR": ["Benefícios identificáveis em 2023", "bilhões", "Tributos federais · Zona Franca", "ICMS revisto · Polo Industrial"],
  en: ["Identifiable tax benefits in 2023", "billion", "Federal taxes · Free Trade Zone", "Revised ICMS · Industrial Pole"],
  es: ["Beneficios identificables en 2023", "mil millones", "Tributos federales · Zona Franca", "ICMS revisado · Polo Industrial"],
};

export function PimFiscal({ locale }: { locale: Locale }) {
  const [title, unit, federal, state] = fiscalCopy[locale];
  const amounts = [fiscal2023.federal, fiscal2023.refund].map(value => value / 1e9);
  const floor = amounts[0] + amounts[1];
  const format = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <figure className="pim-fiscal">
      <figcaption>{title}</figcaption>
      <p><strong>R$ {format.format(floor)}</strong> {unit}</p>
      <div aria-hidden="true"><i style={{ width: amounts[0] / floor * 100 + "%" }} /></div>
      <dl>
        {[federal, state].map((label, i) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{format.format(amounts[i])}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
