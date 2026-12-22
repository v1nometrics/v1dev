import type { ReactNode } from "react";
import type { Locale } from "@/i18n";
import rows from "@/data/pim-scores.json";
import data from "@/data/pim-dea.json";

// Building blocks for a study page: each chapter asks one question, answers it in a sentence
// and keeps the figure beside the text instead of below it.

export function Chapter({
  id,
  n,
  label,
  title,
  children,
}: {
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

export function Finding({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="st-finding">
      <h3>{title}</h3>
      <div className="story">{children}</div>
    </div>
  );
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
    oldNote: "En 23 pares de años el cálculo original quedó sin índice. Varios, Madera y Textil quedaron fuera de la media en todos los intervalos.",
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
  "pt-BR": { title: "Capital intensivo · TGR médio de 2018 a 2023", caption: "1 indica que a fronteira do cluster coincide com a do polo." },
  en: { title: "Capital-intensive · mean TGR, 2018–2023", caption: "1 means the cluster frontier coincides with the frontier of the whole pole." },
  es: { title: "Intensivo en capital · TGR medio de 2018 a 2023", caption: "1 indica que la frontera del clúster coincide con la del polo." },
};

export function PimGap({ locale }: { locale: Locale }) {
  const c = gapCopy[locale];
  const sectors = data.subsectors.filter((s) => s.group === 3).sort((a, b) => b.tgr - a.tgr);
  return (
    <figure className="pim-gap">
      <p className="pim-version-label">{c.title}</p>
      <ul>
        {sectors.map((s) => (
          <li key={s.name}>
            <span>{locale === "es" ? s.nameEs : locale === "en" ? s.nameEn : s.name}</span>
            <i aria-hidden="true">
              <i style={{ width: s.tgr * 100 + "%" }} />
            </i>
            <span>{s.tgr.toFixed(3).replace(".", locale === "en" ? "." : ",")}</span>
          </li>
        ))}
      </ul>
      <figcaption>{c.caption}</figcaption>
    </figure>
  );
}
