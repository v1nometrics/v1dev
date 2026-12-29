import type { Locale } from "@/i18n";
import data from "@/data/pim-dea.json";
import { contributions, contributionScale, contributionSummary } from "./pim-contribution";
import { PANEL, researchUrl } from "./pim-scores";

const destinations = ["eficiencia", "produtividade", "revisoes", "extensao"];
const copy = {
  "pt-BR": {
    heading: "Como a pesquisa avançou",
    edition: "Citar a edição 2026.3",
    steps: [
      ["TCC · UFPB · 2026", "Eficiência relativa", "Comparei 23 subsetores de 2018 a 2023. Como o Eletroeletrônico e o Têxtil podiam empatar em eficiência técnica e ficar tão distantes em eficiência de escala?"],
      ["Artigo · 2026", "Produtividade", "Para acompanhar a mudança de um ano para outro, usei a mesma referência nos seis anos. Assim pude comparar 114 transições."],
      ["Nota · dez. 2026", "Revisões", "Comparei 33 cadernos da SUFRAMA para medir quanto os resultados do TCC dependem da edição dos dados."],
      ["Extensão · dez. 2026", "Novos anos", "Com 2024 e 2025 completos, refiz as perguntas do TCC. Também investiguei quem puxou a aceleração da produtividade e quanto a resposta depende da medida de emprego."],
    ],
    title: "Ganho médio por biênio",
    legend: "Ganho médio de produtividade por transição anual",
    groups: ["23 subsetores", "Sem Brinquedos e Couros na média"],
    caption: "Mantive os 23 subsetores como referência. Cada biênio tem 46 transições na primeira comparação e 42 na segunda.",
    data: "Baixar os cinco anos em CSV",
    parts: {
      title: "De onde vem a distância?",
      legend: "Parcela média da distância até a fronteira CRS",
      keys: ["dentro do cluster", "entre clusters", "escala"],
      rows: ["TCC · 2018–2023", "Caderno de out. 2026 · 2021–2023", "Caderno de out. 2026 · 2024–2025", "2024–2025 sem Brinquedos e Couros"],
      caption: "Em cada subsetor e ano, o escore CRS é o produto das três parcelas. Em logaritmos, elas somam a distância total. Cada subsetor tem o mesmo peso.",
      data: "Abrir as parcelas em CSV",
    },
    pull: {
      title: "Índice global por transição",
      legend: "Em 2021–23 e 2023–25, em ordem de contribuição à mudança",
      head: ["Subsetor", "2021–23", "2023–25", "Contribuição"],
      caption: (pair: string, rest: string) => `Índice acima de 1 indica crescimento. A contribuição é 100 × ln(índice final ÷ inicial) ÷ 23. Em pontos de log, Brinquedos e Couros somam ${pair} e os demais, ${rest}.`,
      data: "Abrir os índices em CSV",
      row: (name: string, a: string, b: string, c: string) => `${name}: índice ${a} em 2021–23 e ${b} em 2023–25, contribuição ${c}`,
    },
    levels: {
      title: "Dentro do cluster, diante do polo e escala",
      legend: "Média por subsetor. 1 é a fronteira.",
      keys: ["TCC · 2018–2023", "Caderno de out. 2026 · 2021–2023", "Caderno de out. 2026 · 2024–2025"],
      short: ["TCC", "2021–23", "2024–25"],
      clusters: ["Diversificado · 16 subsetores", "Intensivo em capital · 6 subsetores"],
      measures: ["dentro do cluster", "cluster diante do polo (TGR)", "escala"],
      vrs: "eficiência técnica",
      caption: "Em cada observação, o escore VRS diante do polo é o produto dos dois primeiros fatores. Sem Brinquedos e Couros entre as referências, a escala de 2024–2025 fica em 0,562 no diversificado e em 0,357 no intensivo em capital.",
      data: "Abrir os níveis em CSV",
    },
  },
  en: {
    heading: "How the research evolved",
    edition: "Cite edition 2026.3 (PT)",
    steps: [
      ["Thesis · UFPB · 2026", "Relative efficiency", "I compared 23 subsectors from 2018 to 2023. How could Electronics and Textiles tie on technical efficiency yet differ so much in scale efficiency?"],
      ["Paper · 2026", "Productivity", "I used one benchmark for all six years to track changes from one year to the next. That gave me 114 annual transitions to compare."],
      ["Note · Dec 2026", "Revisions", "I compared 33 editions of SUFRAMA’s statistics to measure how much the thesis results depend on the data edition."],
      ["Extension · Dec 2026", "Two more years", "With full data for 2024 and 2025, I asked the thesis questions again. I also looked at which subsectors drove faster growth and how the definition of employment affected the answer."],
    ],
    title: "Average gain per two-year period",
    legend: "Average productivity gain per annual transition",
    groups: ["All 23 subsectors", "Excluding Toys and Leather Goods from the mean"],
    caption: "All 23 subsectors remain in the benchmark. Each two-year period covers 46 transitions in the first comparison and 42 in the second.",
    data: "Download five years of data (CSV, PT)",
    parts: {
      title: "Where does the distance come from?",
      legend: "Average share of the distance to the CRS frontier",
      keys: ["within the cluster", "between clusters", "scale"],
      rows: ["Thesis · 2018–2023", "Oct 2026 edition · 2021–2023", "Oct 2026 edition · 2024–2025", "2024–2025 without Toys and Leather Goods"],
      caption: "For each subsector and year, the CRS score is the product of the three components. In logarithms, they add up to the total distance. Each subsector has equal weight.",
      data: "Open the shares (CSV, PT)",
    },
    pull: {
      title: "Global index per transition",
      legend: "In 2021–23 and 2023–25, ranked by contribution to the change",
      head: ["Subsector", "2021–23", "2023–25", "Contribution"],
      caption: (pair: string, rest: string) => `An index above 1 means growth. The contribution is 100 × ln(final index ÷ initial index) ÷ 23. In log points, Toys and Leather goods add up to ${pair} and the rest to ${rest}.`,
      data: "Open the indices (CSV, PT)",
      row: (name: string, a: string, b: string, c: string) => `${name}: index ${a} in 2021–23 and ${b} in 2023–25, contribution ${c}`,
    },
    levels: {
      title: "Within the cluster, against the pole and scale",
      legend: "Mean per subsector. 1 is the frontier.",
      keys: ["Thesis · 2018–2023", "Oct 2026 edition · 2021–2023", "Oct 2026 edition · 2024–2025"],
      short: ["thesis", "2021–23", "2024–25"],
      clusters: ["Diversified · 16 subsectors", "Capital-intensive · 6 subsectors"],
      measures: ["within the cluster", "cluster against the pole (TGR)", "scale"],
      vrs: "technical efficiency",
      caption: "For each observation, the VRS score against the pole is the product of the first two factors. Without Toys and Leather goods among the benchmarks, 2024–2025 scale is 0.562 in the diversified cluster and 0.357 in the capital-intensive one.",
      data: "Open the levels (CSV, PT)",
    },
  },
  es: {
    heading: "Cómo avanzó la investigación",
    edition: "Citar la edición 2026.3 (PT)",
    steps: [
      ["Tesis · UFPB · 2026", "Eficiencia relativa", "Comparé 23 subsectores entre 2018 y 2023. ¿Cómo podían Electrónica y Textil empatar en eficiencia técnica y diferir tanto en eficiencia de escala?"],
      ["Artículo · 2026", "Productividad", "Para seguir los cambios de un año a otro, usé la misma referencia durante los seis años. Así pude comparar 114 transiciones."],
      ["Nota · dic. 2026", "Revisiones", "Comparé 33 ediciones de las estadísticas de la SUFRAMA para medir cuánto dependen los resultados de la tesis de la edición de los datos."],
      ["Extensión · dic. 2026", "Dos años más", "Con los datos completos de 2024 y 2025, volví a plantear las preguntas de la tesis. También estudié qué subsectores impulsaron la aceleración y cómo influye la definición de empleo."],
    ],
    title: "Aumento medio por bienio",
    legend: "Aumento medio de la productividad por transición anual",
    groups: ["Los 23 subsectores", "Sin Juguetes ni Artículos de cuero en la media"],
    caption: "Los 23 subsectores siguen como referencia. Cada bienio incluye 46 transiciones en la primera comparación y 42 en la segunda.",
    data: "Descargar cinco años en CSV (PT)",
    parts: {
      title: "¿De dónde viene la distancia?",
      legend: "Parte media de la distancia hasta la frontera CRS",
      keys: ["dentro del clúster", "entre clústeres", "escala"],
      rows: ["Tesis · 2018–2023", "Edición de oct. 2026 · 2021–2023", "Edición de oct. 2026 · 2024–2025", "2024–2025 sin Juguetes ni Artículos de cuero"],
      caption: "En cada subsector y año, la puntuación CRS es el producto de los tres componentes. En logaritmos, suman la distancia total. Cada subsector tiene el mismo peso.",
      data: "Abrir los componentes en CSV (PT)",
    },
    pull: {
      title: "Índice global por transición",
      legend: "En 2021–23 y 2023–25, en orden de contribución al cambio",
      head: ["Subsector", "2021–23", "2023–25", "Contribución"],
      caption: (pair: string, rest: string) => `Un índice superior a 1 indica crecimiento. La contribución es 100 × ln(índice final ÷ inicial) ÷ 23. En puntos logarítmicos, Juguetes y Artículos de cuero suman ${pair} y los demás, ${rest}.`,
      data: "Abrir los índices en CSV (PT)",
      row: (name: string, a: string, b: string, c: string) => `${name}: índice ${a} en 2021–23 y ${b} en 2023–25, contribución ${c}`,
    },
    levels: {
      title: "Dentro del clúster, frente al polo y escala",
      legend: "Media por subsector. 1 es la frontera.",
      keys: ["Tesis · 2018–2023", "Edición de oct. 2026 · 2021–2023", "Edición de oct. 2026 · 2024–2025"],
      short: ["tesis", "2021–23", "2024–25"],
      clusters: ["Diversificado · 16 subsectores", "Intensivo en capital · 6 subsectores"],
      measures: ["dentro del clúster", "clúster frente al polo (TGR)", "escala"],
      vrs: "eficiencia técnica",
      caption: "En cada observación, la puntuación VRS frente al polo es el producto de los dos primeros factores. Sin Juguetes ni Artículos de cuero entre las referencias, la escala de 2024–2025 queda en 0,562 en el diversificado y en 0,357 en el intensivo en capital.",
      data: "Abrir los niveles en CSV (PT)",
    },
  },
};

export function PimPath({ locale }: { locale: Locale }) {
  const c = copy[locale];
  return (
    <nav id="trajetoria" className="sec pim-path" aria-labelledby="path-title">
      <div className="path-head">
        <h2 id="path-title">{c.heading}</h2>
        <a className="link" href={researchUrl(PANEL + "edicao-2026-3.html#citar", locale)}>{c.edition} ↗</a>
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

// 2026.2 · geometric means of annual changes in global CRS scores, October 2026.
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
      <a className="link" href="https://github.com/v1nometrics/tcc-pim-resultados/releases/download/v2026.3/painel-2021-2025.csv">{c.data} ↓</a>
    </figure>
  );
}

// 2026.2 · perguntas_resumo.csv, polo, equal weight per subsector. Shares of −ln CRS:
// within the group (interno), between groups (TGR) and scale. Each row sums to 1.
const parts = [
  [0.104256931513, 0.085723109834, 0.810019958653],
  [0.096217187311, 0.097028657314, 0.806754155375],
  [0.078407293708, 0.058414185057, 0.863178521235],
  [0.125672915648, 0.086475136754, 0.787851947598],
];
const tones = ["part-grupo", "part-entre", "part-escala"];
export function PimQuestions({ locale }: { locale: Locale }) {
  const c = copy[locale].parts;
  const format = new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (
    <figure className="pim-rhythm pim-parts" aria-labelledby="parts-title">
      <h3 id="parts-title">{c.title}</h3>
      <p>{c.legend}</p>
      <ul className="parts-key">
        {c.keys.map((key, i) => <li key={key}><i className={tones[i]} aria-hidden="true" />{key}</li>)}
      </ul>
      {parts.map((row, i) => {
        const text = row.map((share, j) => `${c.keys[j]} ${format.format(share)}`).join(" · ");
        return (
          <div key={i}>
            <strong>{c.rows[i]}</strong>
            <div className="parts-bar" aria-hidden="true">
              {row.map((share, j) => <i key={j} className={tones[j]} style={{ flexGrow: share }} title={`${c.keys[j]} ${format.format(share)}`} />)}
            </div>
            <span className="parts-values">{text}</span>
          </div>
        );
      })}
      <figcaption>{c.caption}</figcaption>
      <a className="link" href="https://github.com/v1nometrics/tcc-pim-resultados/blob/v2026.3/pos_artigo/resultados/perguntas_resumo.csv">{c.data} ↗</a>
    </figure>
  );
}

// 2026.3 · perguntas_resumo.csv, clusters 2 and 3, equal weight per subsector. Columns:
// cut A (thesis, Dec 2023 edition, R$ 1 convention), B (Oct 2026, 2021–2023), C (Oct 2026, 2024–2025).
const levels = [
  {
    vrs: [0.866201718596, 0.896822506552, 0.886647802836],
    rows: [
      [0.875121900347, 0.904881571216, 0.899929820750],
      [0.989819795035, 0.991283258970, 0.984856003393],
      [0.538325090339, 0.530565858719, 0.446108090461],
    ],
  },
  {
    vrs: [0.659682688838, 0.670860857003, 0.680915265639],
    rows: [
      [0.932908531902, 0.916527134189, 0.884999470006],
      [0.719420512432, 0.744440800932, 0.789451631826],
      [0.197428905977, 0.327027391735, 0.109473015388],
    ],
  },
];
const marks = ["lv lv-tcc", "lv lv-antes", "lv lv-novos"];
export function PimClusterLevels({ locale }: { locale: Locale }) {
  const c = copy[locale].levels;
  const format = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const values = (row: number[]) => row.map((v, k) => `${c.short[k]} ${format.format(v)}`).join(" · ");
  return (
    <figure className="pim-rhythm pim-parts pim-levels" aria-labelledby="levels-title">
      <h3 id="levels-title">{c.title}</h3>
      <p>{c.legend}</p>
      <ul className="parts-key">
        {c.keys.map((key, i) => <li key={key}><i className={marks[i]} aria-hidden="true" />{key}</li>)}
      </ul>
      {levels.map((cluster, i) => (
        <div key={i}>
          <strong>{c.clusters[i]}</strong>
          <span className="parts-values levels-vrs">{c.vrs}: {values(cluster.vrs)}</span>
          {cluster.rows.map((row, j) => (
            <div className="level-row" key={j}>
              <span className="level-name">{c.measures[j]}</span>
              <span className="level-track" aria-hidden="true">
                {row.map((v, k) => <i key={k} className={marks[k]} style={{ left: `${100 * v}%` }} title={`${c.keys[k]} ${format.format(v)}`} />)}
              </span>
              <span className="parts-values">{values(row)}</span>
            </div>
          ))}
        </div>
      ))}
      <figcaption>{c.caption}</figcaption>
      <a className="link" href="https://github.com/v1nometrics/tcc-pim-resultados/blob/v2026.3/pos_artigo/resultados/perguntas_resumo.csv">{c.data} ↗</a>
    </figure>
  );
}

const sectorNames = new Map(data.subsectors.map(s => [s.name, { "pt-BR": s.name, en: s.nameEn, es: s.nameEs }]));
export function PimContributions({ locale }: { locale: Locale }) {
  const c = copy[locale].pull;
  const index = new Intl.NumberFormat(locale, { minimumFractionDigits: 3, maximumFractionDigits: 3 });
  const points = new Intl.NumberFormat(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2, signDisplay: "always" });
  const signed = (value: number) => points.format(value).replace("-", "−");
  const { pair, rest } = contributionSummary();
  const { low, high, axis } = contributionScale();
  const firstNegative = contributions.findIndex(row => row[3] < 0);
  return (
    <figure className="pim-rhythm pim-pull" aria-labelledby="pull-title">
      <h3 id="pull-title">{c.title}</h3>
      <p>{c.legend}</p>
      <div className="pull-head" aria-hidden="true">
        <span>{c.head[0]}</span><span>{c.head[1]}</span><span>{c.head[2]}</span><span /><span>{c.head[3]}</span>
      </div>
      <ol className="pull-list">
        {contributions.map(([name, before, after, value], i) => {
          const label = sectorNames.get(name)?.[locale] ?? name;
          const share = `${(100 * Math.abs(value)) / (high - low)}%`;
          return (
            <li key={name} className={i === firstNegative ? "pull-turn" : undefined} aria-label={c.row(label, index.format(before), index.format(after), signed(value))}>
              <span className="pull-name" aria-hidden="true">{label}</span>
              <span className="pull-before" aria-hidden="true">{index.format(before)}</span>
              <span className="pull-after" aria-hidden="true">{index.format(after)}</span>
              <span className="pull-bar" aria-hidden="true" style={{ "--axis": `${100 * axis}%` } as React.CSSProperties}>
                <i className={value >= 0 ? "pull-up" : "pull-down"} style={value >= 0 ? { left: `${100 * axis}%`, width: share } : { right: `${100 - 100 * axis}%`, width: share }} />
              </span>
              <b className={value >= 0 ? "pull-up" : "pull-down"} aria-hidden="true">{signed(value)}</b>
            </li>
          );
        })}
      </ol>
      <figcaption>{c.caption(signed(pair), signed(rest))}</figcaption>
      <a className="link" href="https://github.com/v1nometrics/tcc-pim-resultados/blob/v2026.3/pos_artigo/resultados/ritmo.csv">{c.data} ↗</a>
    </figure>
  );
}

