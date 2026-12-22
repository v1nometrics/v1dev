"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { panelUrl } from "./pim-scores";
import data from "@/data/pim-dea.json";
import observations from "@/data/pim-obs.json";
import { ScrollArea } from "@/components/mdx/scroll-area";
import type { Locale } from "@/i18n";

/* ------------------------------------------------------------------ */
/* Shared                                                               */
/* ------------------------------------------------------------------ */

type Subsector = (typeof data.subsectors)[number];
type MetricKey = "vrs" | "crs" | "se" | "tgr";

/** Group identity is a glyph, never colour (the site is achromatic). */
const groupGlyph: Record<number, string> = { 1: "□", 2: "●", 3: "○" };

const groupName: Record<Locale, Record<number, string>> = {
  "pt-BR": { 1: "cluster 1 · dependência fiscal atípica", 2: "cluster 2 · diversificado", 3: "cluster 3 · capital-intensivo" },
  es: { 1: "clúster 1 · dependencia fiscal atípica", 2: "clúster 2 · diversificado", 3: "clúster 3 · intensivo en capital" },
  en: { 1: "cluster 1 · atypical fiscal dependence", 2: "cluster 2 · diversified", 3: "cluster 3 · capital-intensive" },
};

const envName: Record<Locale, Record<number, string>> = {
  "pt-BR": { 1: "baixo", 2: "médio", 3: "alto" },
  es: { 1: "bajo", 2: "medio", 3: "alto" },
  en: { 1: "low", 2: "medium", 3: "high" },
};

function fmt(locale: Locale, value: number, digits = 3) {
  return value.toLocaleString(locale === "es" ? "es-ES" : locale === "en" ? "en-US" : "pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function fmtInt(locale: Locale, value: number) {
  return value.toLocaleString(locale === "es" ? "es-ES" : locale === "en" ? "en-US" : "pt-BR");
}

function Figure({ caption, children }: { caption?: string; children: ReactNode }) {
  return (
    <figure className="mdx-diagram mdx-chart">
      <div className="border border-dotted border-border-default p-4 sm:p-5">{children}</div>
      {caption ? (
        <figcaption className="mdx-diagram-caption">
          <span className="mdx-diagram-caption-mark">›</span>
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}

function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-x-3 gap-y-1 text-xs">
      {options.map((o) => {
        const active = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`border-none transition-colors ${
              active
                ? "text-fg-primary underline underline-offset-4 decoration-dotted"
                : "text-fg-subtle hover:text-fg-primary"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Explorer: ranked subsectors                                          */
/* ------------------------------------------------------------------ */

const metricCopy: Record<Locale, Record<MetricKey, { label: string; hint: string }>> = {
  "pt-BR": {
    vrs: { label: "eficiência vrs", hint: "θ médio 2018–2023 com retornos variáveis; 1 = sobre a fronteira" },
    crs: { label: "eficiência crs", hint: "θ médio 2018–2023 com retornos constantes, mais restritivo" },
    se: { label: "escala", hint: "θ_crs ÷ θ_vrs: quão perto o subsetor opera do porte tecnicamente ótimo" },
    tgr: { label: "hiato tecnológico", hint: "eficiência na metafronteira ÷ eficiência no próprio cluster; 1 = sem hiato" },
  },
  es: {
    vrs: { label: "eficiencia vrs", hint: "θ media 2018–2023 con rendimientos variables. 1 indica la frontera" },
    crs: { label: "eficiencia crs", hint: "θ media 2018–2023 con rendimientos constantes, un criterio más estricto" },
    se: { label: "escala", hint: "θ_crs ÷ θ_vrs mide la proximidad del subsector a su escala óptima" },
    tgr: { label: "brecha tecnológica", hint: "eficiencia en la metafrontera ÷ eficiencia en el clúster. 1 indica que no hay brecha" },
  },
  en: {
    vrs: { label: "vrs efficiency", hint: "mean θ 2018–2023 under variable returns; 1 = on the frontier" },
    crs: { label: "crs efficiency", hint: "mean θ 2018–2023 under constant returns, stricter" },
    se: { label: "scale", hint: "θ_crs ÷ θ_vrs: how close the subsector runs to its technically optimal size" },
    tgr: { label: "technology gap", hint: "metafrontier efficiency ÷ own-cluster efficiency; 1 = no gap" },
  },
};

export function PimExplorer({ locale = "pt-BR" }: { locale?: Locale }) {
  const [metric, setMetric] = useState<MetricKey>("vrs");
  const [group, setGroup] = useState<number | "all">("all");
  const [open, setOpen] = useState<string | null>(null);
  const en = locale === "en";

  const rows = useMemo(
    () =>
      data.subsectors
        .filter((s) => group === "all" || s.group === group)
        .sort((a, b) => b[metric] - a[metric] || b.fat - a.fat),
    [metric, group]
  );

  return (
    <Figure
      caption={
        locale === "es" ? "23 subsectores del polo industrial de Manaus, 137 observaciones y medias de 2018 a 2023. Elige una fila para ver la evolución anual." : en
          ? "23 subsectors of the Manaus Industrial Pole, 137 subsector-years, means for 2018–2023. Select a row for its yearly path and structure."
          : "23 subsetores do Polo Industrial de Manaus, 137 subsetor-anos, médias de 2018–2023. Selecione uma linha para ver a trajetória anual e a estrutura."
      }
    >
      <div className="space-y-3 mb-5">
        <Segmented
          label={en ? "Metric" : "Métrica"}
          value={metric}
          onChange={setMetric}
          options={(Object.keys(metricCopy[locale]) as MetricKey[]).map((k) => ({
            value: k,
            label: metricCopy[locale][k].label,
          }))}
        />
        <Segmented
          label="Cluster"
          value={group}
          onChange={setGroup}
          options={[
            { value: "all" as const, label: locale === "es" ? "todos los clústeres" : en ? "all clusters" : "todos os clusters" },
            ...[2, 3, 1].map((g) => ({ value: g, label: `${groupGlyph[g]} ${groupName[locale][g]}` })),
          ]}
        />
        <p className="text-xs text-fg-subtle">{metricCopy[locale][metric].hint}</p>
      </div>

      <ul className="space-y-0.5" aria-label={metricCopy[locale][metric].label}>
        {rows.map((s) => {
          const v = s[metric];
          const isOpen = open === s.name;
          return (
            <li key={s.name}>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? null : s.name)}
                aria-expanded={isOpen}
                className="group w-full border-none grid grid-cols-[1rem_minmax(0,8.5rem)_1fr_3rem] sm:grid-cols-[1rem_minmax(0,14rem)_1fr_3.5rem] items-center gap-2 py-1 text-left text-xs hover:bg-bg-secondary"
              >
                <span className="text-fg-subtle" title={groupName[locale][s.group]}>
                  {groupGlyph[s.group]}
                  <span className="sr-only">{groupName[locale][s.group]}</span>
                </span>
                <span className="truncate text-fg-secondary group-hover:text-fg-primary">
                  {locale === "es" ? s.nameEs : en ? s.nameEn : s.name}
                </span>
                <span className="relative h-3" aria-hidden>
                  <span
                    className="absolute top-1/2 left-0 h-[3px] -translate-y-1/2 bg-border-default"
                    style={{ width: `${v * 100}%` }}
                  />
                  <span
                    className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-fg-primary ring-2 ring-bg-primary"
                    style={{ left: `${v * 100}%` }}
                  />
                </span>
                <span className="text-right tabular-nums text-fg-primary">{fmt(locale, v)}</span>
              </button>
              {isOpen ? <SubsectorDetail s={s} locale={locale} metric={metric} /> : null}
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-fg-subtle">
        {[2, 3, 1].map((g) => (
          <span key={g}>
            {groupGlyph[g]} {groupName[locale][g]}
          </span>
        ))}
      </div>
    </Figure>
  );
}

function SubsectorDetail({ s, locale, metric }: { s: Subsector; locale: Locale; metric: MetricKey }) {
  const en = locale === "en";
  const stats: [string, string][] = [
    [locale === "es" ? "facturación (M R$/año)" : en ? "revenue (R$ mn/yr)" : "faturamento (R$ mi/ano)", fmtInt(locale, s.fat)],
    [locale === "es" ? "empleo (media mensual)" : en ? "jobs (monthly avg)" : "emprego (média/mês)", fmtInt(locale, s.emp)],
    [locale === "es" ? "inversión (M R$/año)" : en ? "capex (R$ mn/yr)" : "capex (R$ mi/ano)", fmtInt(locale, s.capex)],
    [locale === "es" ? "icms devuelto (M R$)" : en ? "icms refunded (R$ mn)" : "icms restituído (R$ mi)", fmtInt(locale, s.icms)],
    [locale === "es" ? "incentivos / facturación" : en ? "incentive / revenue" : "incentivo / faturamento", fmt(locale, s.ifat, 2)],
    [locale === "es" ? "inversión / trabajador (miles de R$)" : en ? "capex / worker (R$ k)" : "capex / trab. (R$ mil)", fmtInt(locale, s.kl)],
    [locale === "es" ? "salario medio (R$)" : en ? "avg wage (R$)" : "salário médio (R$)", fmtInt(locale, s.wl)],
    [locale === "es" ? "riesgo ambiental (exploratorio)" : en ? "env. risk (exploratory)" : "risco ambiental (exploratório)", envName[locale][s.env]],
  ];

  return (
    <div className="ml-6 mb-3 mt-1 grid gap-4 border-l border-dotted border-border-default pl-4 sm:grid-cols-[12rem_1fr]">
      <div>
        <div className="text-[12px] text-fg-subtle mb-1">
          {locale === "es" ? "eficiencia vrs por año" : en ? "vrs efficiency by year" : "eficiência vrs por ano"}
        </div>
        <YearSpark values={s.yearly} locale={locale} />
        <a className="link" target="_blank" rel="noopener noreferrer"
          href={panelUrl(s.name, 2023, { vrs: "dea", crs: "crs", se: "escala", tgr: "tgr" }[metric])}>
          {locale === "es" ? "Ver en el panel (PT)" : en ? "Open in dashboard (PT)" : "Abrir no painel"} ↗
        </a>
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[12px]">
        {stats.map(([k, v]) => (
          <div key={k} className="flex justify-between gap-2 border-b border-dotted border-border-subtle">
            <dt className="text-fg-subtle">{k}</dt>
            <dd className="tabular-nums text-fg-secondary">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function YearSpark({ values, locale }: { values: (number | null)[]; locale: Locale }) {
  const w = 180;
  const h = 56;
  const pad = 6;
  const x = (i: number) => pad + (i * (w - 2 * pad)) / (values.length - 1);
  const y = (v: number) => pad + (1 - v) * (h - 2 * pad);
  const pts = values
    .map((v, i) => (v === null ? null : ([x(i), y(v)] as const)))
    .filter((p): p is readonly [number, number] => p !== null);

  return (
    <div>
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[12rem] h-auto" aria-hidden>
        <line x1={pad} x2={w - pad} y1={y(1)} y2={y(1)} className="stroke-border-default" strokeDasharray="2 3" />
        <polyline
          points={pts.map((p) => p.join(",")).join(" ")}
          fill="none"
          className="stroke-fg-primary"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {pts.map(([px, py], i) => (
          <circle key={i} cx={px} cy={py} r={3} className="fill-fg-primary stroke-bg-primary" strokeWidth={2} />
        ))}
      </svg>
      <div className="flex justify-between text-[11px] text-fg-subtle max-w-[12rem]">
        <span>2018</span>
        <span>2023</span>
      </div>
      <div className="mt-1 text-[11px] text-fg-subtle">
        {locale === "es" ? "línea discontinua = frontera (1,0)" : locale === "en" ? "dashed = frontier (1.0)" : "tracejado = fronteira (1,0)"}
      </div>
      <p className="sr-only">
        {values.map((v, i) => `${2018 + i}: ${v === null ? "—" : fmt(locale, v)}`).join("; ")}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Aggregate series: small multiples, one axis each                     */
/* ------------------------------------------------------------------ */

type SeriesKey = "fat" | "emp" | "capex" | "icms";

const seriesCopy: Record<Locale, Record<SeriesKey, string>> = {
  "pt-BR": {
    fat: "faturamento (R$ bi)",
    emp: "emprego (média/mês)",
    capex: "capex (R$ bi)",
    icms: "icms restituído (R$ bi)",
  },
  es: {
    fat: "facturación (miles de millones de R$)",
    emp: "empleo (media mensual)",
    capex: "inversión (miles de millones de R$)",
    icms: "icms devuelto (miles de millones de R$)",
  },
  en: {
    fat: "revenue (R$ bn)",
    emp: "jobs (monthly avg)",
    capex: "capex (R$ bn)",
    icms: "icms refunded (R$ bn)",
  },
};

export function PimSeries({ locale = "pt-BR" }: { locale?: Locale }) {
  const en = locale === "en";
  return (
    <Figure
      caption={
        locale === "es" ? "Totales a precios de 2023 (IPCA). Cada panel tiene su propia escala. Selecciona un año para ver el valor." : en
          ? "Pole aggregates at 2023 prices (IPCA). Each panel has its own scale; hover or focus a year for its value."
          : "Agregados do polo em preços de 2023 (IPCA). Cada painel tem a própria escala; passe o cursor sobre um ano para ver o valor."
      }
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {(Object.keys(seriesCopy[locale]) as SeriesKey[]).map((k) => (
          <SeriesPanel key={k} k={k} locale={locale} />
        ))}
      </div>
    </Figure>
  );
}

function SeriesPanel({ k, locale }: { k: SeriesKey; locale: Locale }) {
  const [hover, setHover] = useState<number | null>(null);
  const id = useId();
  const values = data.years.map((y) => y[k]);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const w = 260;
  const h = 90;
  const pad = 8;
  const step = (w - 2 * pad) / (values.length - 1);
  const x = (i: number) => pad + i * step;
  const y = (v: number) => pad + (1 - (v - min) / (max - min || 1)) * (h - 2 * pad);
  const shown = hover ?? values.length - 1;
  const format = (v: number) => (k === "emp" ? fmtInt(locale, v) : fmt(locale, v, 1));
  const delta = ((values[values.length - 1] - values[0]) / values[0]) * 100;

  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 mb-1">
        <span id={id} className="text-xs text-fg-muted">
          {seriesCopy[locale][k]}
        </span>
        <span className="text-xs tabular-nums" aria-live="polite">
          <span className="text-fg-subtle">{data.years[shown].year} </span>
          <span className="text-fg-primary">{format(values[shown])}</span>
        </span>
      </div>
      <div className="series-plot">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" aria-hidden="true">
          <polyline
            points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
            fill="none"
            className="stroke-fg-primary"
            strokeWidth={2}
            strokeLinejoin="round"
          />
          {hover !== null && (
            <line x1={x(hover)} x2={x(hover)} y1={0} y2={h} className="stroke-border-strong" strokeDasharray="2 3" />
          )}
          {values.map((v, i) => (
            <circle
              key={i}
              cx={x(i)}
              cy={y(v)}
              r={hover === i ? 4.5 : 3}
              className="fill-fg-primary stroke-bg-primary"
              strokeWidth={2}
            />
          ))}
        </svg>
        <input
          type="range"
          min={0}
          max={values.length - 1}
          value={shown}
          aria-labelledby={id}
          aria-valuetext={`${data.years[shown].year} · ${format(values[shown])}`}
          onChange={(event) => setHover(event.currentTarget.valueAsNumber)}
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse" || event.buttons) return;
            const rect = event.currentTarget.getBoundingClientRect();
            const point = ((event.clientX - rect.left) / rect.width * w - pad) / step;
            setHover(Math.max(0, Math.min(values.length - 1, Math.round(point))));
          }}
          onPointerLeave={(event) => {
            if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-visible")) setHover(null);
          }}
        />
      </div>
      <div className="flex justify-between text-[11px] text-fg-subtle">
        <span>{data.years[0].year}</span>
        <span>
          {delta >= 0 ? "+" : ""}
          {fmt(locale, delta, 1)}% 2018→2023
        </span>
        <span>{data.years[data.years.length - 1].year}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Global Malmquist decomposition by period                             */
/* ------------------------------------------------------------------ */

type MqKey = "m" | "sc" | "bpc";
const mqGlyph: Record<MqKey, string> = { m: "●", sc: "○", bpc: "□" };

const mqCopy: Record<Locale, Record<MqKey | "pec" | "ec", string>> = {
  "pt-BR": {
    m: "índice global",
    sc: "escala",
    bpc: "aprox. da melhor prática",
    pec: "eficiência pura",
    ec: "mudança de eficiência",
  },
  es: {
    m: "índice global",
    sc: "escala",
    bpc: "convergencia hacia las mejores prácticas",
    pec: "eficiencia pura",
    ec: "variación de la eficiencia",
  },
  en: {
    m: "global index",
    sc: "scale",
    bpc: "best-practice catch-up",
    pec: "pure efficiency",
    ec: "efficiency change",
  },
};

export function PimMalmquist({ locale = "pt-BR" }: { locale?: Locale }) {
  const en = locale === "en";
  const lo = 0.6;
  const hi = 1.45;
  const pos = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const keys: MqKey[] = ["m", "sc", "bpc"];

  return (
    <Figure
      caption={
        locale === "es" ? "Índice global de Malmquist (Pastor y Lovell, 2005). Medias geométricas de 23 subsectores y 114 transiciones. Por debajo de 1 hay pérdida." : en
          ? "Global Malmquist index (Pastor & Lovell, 2005), geometric means over 23 subsectors and 114 transitions. Below 1 = loss."
          : "Índice de Malmquist global (Pastor & Lovell, 2005), médias geométricas de 23 subsetores e 114 transições. Abaixo de 1 = perda."
      }
    >
      <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-fg-muted">
        {keys.map((k) => (
          <span key={k}>
            {mqGlyph[k]} {mqCopy[locale][k]}
          </span>
        ))}
      </div>

      <ul className="space-y-1.5">
        {data.malmquistGlobal.map((r) => {
          const isTotal = r.p === "total";
          return (
            <li
              key={r.p}
              className={`grid grid-cols-[4rem_1fr_3rem] items-center gap-2 text-xs ${
                isTotal ? "pt-2 border-t border-dotted border-border-default" : ""
              }`}
            >
              <span className={isTotal ? "text-fg-primary" : "text-fg-secondary"}>
                {isTotal && en ? "total" : r.p}
              </span>
              <span className="relative h-5" aria-hidden>
                <span className="absolute inset-y-0 w-px bg-border-strong" style={{ left: `${pos(1)}%` }} />
                {keys.map((k) => (
                  <span
                    key={k}
                    title={`${mqCopy[locale][k]}: ${fmt(locale, r[k])}`}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 leading-none text-fg-primary text-sm"
                    style={{ left: `${pos(r[k])}%` }}
                  >
                    {mqGlyph[k]}
                  </span>
                ))}
              </span>
              <span className="text-right tabular-nums text-fg-primary">{fmt(locale, r.m)}</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-1 grid grid-cols-[4rem_1fr_3rem] gap-2 text-[11px] text-fg-subtle">
        <span />
        <span className="relative h-3">
          {[0.7, 1, 1.3].map((t) => (
            <span key={t} className="absolute -translate-x-1/2" style={{ left: `${pos(t)}%` }}>
              {fmt(locale, t, 1)}
            </span>
          ))}
        </span>
        <span className="text-right">{en ? "index" : "índice"}</span>
      </div>

      <details className="mt-4 text-xs">
        <summary className="cursor-pointer text-fg-subtle hover:text-fg-primary">
          {locale === "es" ? "tabla de descomposición completa" : en ? "full decomposition table" : "tabela completa da decomposição"}
        </summary>
        <ScrollArea className="mt-3 overflow-x-auto">
          <table className="w-full tabular-nums">
            <thead>
              <tr className="text-fg-subtle text-left">
                <th className="font-normal pr-3">{en ? "period" : "período"}</th>
                {(["pec", "sc", "ec", "bpc", "m"] as const).map((k) => (
                  <th key={k} className="font-normal pr-3 text-right">
                    {mqCopy[locale][k]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.malmquistGlobal.map((r) => (
                <tr key={r.p} className="border-t border-dotted border-border-subtle">
                  <td className="pr-3 py-1">{r.p}</td>
                  {(["pec", "sc", "ec", "bpc", "m"] as const).map((k) => (
                    <td key={k} className="pr-3 py-1 text-right">
                      {fmt(locale, r[k])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollArea>
      </details>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Clustering: PCA map, per-variable strips, choice of k                */
/* ------------------------------------------------------------------ */

const clusterCopy = {
  "pt-BR": {
    views: { map: "mapa (pca)", vars: "por variável", k: "escolha de k" },
    hint: "selecionar subsetor",
    kl: "investimento por trabalhador",
    wl: "salário médio",
    ifat: "incentivo / faturamento",
    klUnit: "R$ mil",
    wlUnit: "R$",
    pc1: "PC1 · intensidade de capital e salário",
    pc2: "PC2 · dependência fiscal",
    groupMean: "média do cluster",
    caption:
      "137 observações (subsetor × ano) e as médias 2018–2023 de 23 subsetores, nas três razões padronizadas. Os clusters foram definidos pela clusterização por k-means (aprendizado de máquina não supervisionado) no espaço tridimensional original; a projeção serve só para leitura.",
    mapNote: (e1: string, e2: string) =>
      `PC1 (${e1}) carrega investimento por trabalhador (0,71) e salário médio (0,70); PC2 (${e2}) carrega quase só incentivo/faturamento (0,99). Juntos, explicam 91,5% da variância.`,
    criteria: "critério",
    rule: "regra",
    rows: {
      elbow: ["cotovelo (WCSS)", "maior 2ª diferença"],
      silhouette: ["silhueta", "maior"],
      ch: ["Calinski-Harabasz", "maior"],
      db: ["Davies-Bouldin", "menor"],
      gap: ["gap statistic", "1º k com Gap(k) ≥ Gap(k+1) − s"],
    },
    verdict:
      "Os cinco critérios não convergem: cotovelo e silhueta apontam k = 3, o gap aponta 4, Davies-Bouldin 7 e Calinski-Harabasz 8. O desempate pela maior silhueta média escolheu k = 3.",
    silhouetteRow: "silhueta média",
    ariRow: "estabilidade (ARI médio, 100 reamostragens)",
  },
  es: {
    views: { map: "mapa (pca)", vars: "por variable", k: "elección de k" },
    hint: "elige un subsector",
    kl: "inversión por trabajador",
    wl: "salario medio",
    ifat: "incentivo / facturación",
    klUnit: "miles de R$",
    wlUnit: "R$",
    pc1: "CP1 · intensidad de capital y salarios",
    pc2: "CP2 · dependencia fiscal",
    groupMean: "media del clúster",
    caption:
      "137 observaciones (subsector × año) y medias de 23 subsectores entre 2018 y 2023 para los tres indicadores estandarizados. Los clústeres se estimaron con k-means (aprendizaje automático no supervisado) en el espacio tridimensional original. La proyección facilita la lectura.",
    mapNote: (e1: string, e2: string) =>
      `CP1 (${e1}) recoge la inversión por trabajador (0,71) y el salario medio (0,70). CP2 (${e2}) refleja sobre todo el cociente entre incentivos y facturación (0,99). Juntos explican el 91,5 % de la varianza.`,
    criteria: "criterio",
    rule: "regla",
    rows: {
      elbow: ["codo (WCSS)", "mayor segunda diferencia"],
      silhouette: ["silueta", "máximo"],
      ch: ["Calinski-Harabasz", "máximo"],
      db: ["Davies-Bouldin", "mínimo"],
      gap: ["estadístico gap", "primer k con Gap(k) ≥ Gap(k+1) − s"],
    },
    verdict:
      "Los cinco criterios discrepan. El codo y la silueta apuntan a 3 clústeres, gap a 4, Davies-Bouldin a 7 y Calinski-Harabasz a 8. La mayor silueta media resolvió el empate a favor de k = 3.",
    silhouetteRow: "silueta media",
    ariRow: "estabilidad (ARI medio, 100 remuestreos)",
  },
  en: {
    views: { map: "map (pca)", vars: "by variable", k: "choosing k" },
    hint: "select a subsector",
    kl: "investment per worker",
    wl: "average wage",
    ifat: "incentive / revenue",
    klUnit: "R$ k",
    wlUnit: "R$",
    pc1: "PC1 · capital intensity and wages",
    pc2: "PC2 · fiscal dependence",
    groupMean: "cluster mean",
    caption:
      "137 observations (subsector × year) and the 2018–2023 means of 23 subsectors, on the three standardised ratios. Clusters were defined by k-means (unsupervised machine learning) in the original three-dimensional space; the projection is for reading only.",
    mapNote: (e1: string, e2: string) =>
      `PC1 (${e1}) loads on investment per worker (0.71) and average wage (0.70); PC2 (${e2}) loads almost only on incentive/revenue (0.99). Together they explain 91.5% of the variance.`,
    criteria: "criterion",
    rule: "rule",
    rows: {
      elbow: ["elbow (WCSS)", "largest 2nd difference"],
      silhouette: ["silhouette", "highest"],
      ch: ["Calinski-Harabasz", "highest"],
      db: ["Davies-Bouldin", "lowest"],
      gap: ["gap statistic", "first k with Gap(k) ≥ Gap(k+1) − s"],
    },
    verdict:
      "The five criteria disagree: elbow and silhouette point to k = 3, gap to 4, Davies-Bouldin to 7 and Calinski-Harabasz to 8. The tie-break by highest mean silhouette chose k = 3.",
    silhouetteRow: "mean silhouette",
    ariRow: "stability (mean ARI, 100 resamples)",
  },
} as const;

type ClusterView = "map" | "vars" | "k";

const groupOf = new Map(data.subsectors.map((s) => [s.name, s.group]));
/** One row per subsector and year: the panel behind the 23 means. */
const yearly = (observations as [string, number, number, number, number, number, number][]).map(
  ([name, year, pc1, pc2, kl, wl, ifat], i) => ({ name, year, pc1, pc2, kl, wl, ifat, i, group: groupOf.get(name)! })
);
/** Deterministic 0..1 noise, identical on server and client. */
const noise = (i: number, salt: number) => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

/** Small sample glyph: filled, ring or square, matching the group of the subsector. */
function Sample({ g, r }: { g: number; r: number }) {
  if (g === 1) return <rect x={-r} y={-r} width={2 * r} height={2 * r} className="fill-none stroke-fg-primary" />;
  if (g === 2) return <circle r={r} className="fill-fg-primary" />;
  return <circle r={r} className="fill-none stroke-fg-primary" />;
}

// Charts are drawn at the container's real width. Until it is measured the SVG stays hidden, and motion
// only starts two frames later, so marks never glide in from the server's default width.
function useWidth(initial = 600) {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(initial);
  const [measured, setMeasured] = useState(false);
  const [settled, setSettled] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setWidth(Math.round(el.getBoundingClientRect().width));
    setMeasured(true);
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setSettled(true));
    });
    const ro = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    ro.observe(el);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, []);
  return [ref, width, measured, settled] as const;
}

/** SVG mark per group: □ group 1, ● group 2, ○ group 3. Shape carries identity, never colour. */
function GroupMark({ g, x, y, r = 5 }: { g: number; x: number; y: number; r?: number }) {
  if (g === 1)
    return (
      <rect
        x={x - r}
        y={y - r}
        width={2 * r}
        height={2 * r}
        className="fill-bg-primary stroke-fg-primary"
        strokeWidth={1.75}
      />
    );
  if (g === 2) return <circle cx={x} cy={y} r={r} className="fill-fg-primary stroke-bg-primary" strokeWidth={1.5} />;
  return <circle cx={x} cy={y} r={r} className="fill-bg-primary stroke-fg-primary" strokeWidth={1.75} />;
}

function convexHull(points: [number, number][]) {
  const pts = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (pts.length < 3) return pts;
  const cross = (o: number[], a: number[], b: number[]) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lower: [number, number][] = [];
  for (const p of pts) {
    while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p) <= 0) lower.pop();
    lower.push(p);
  }
  const upper: [number, number][] = [];
  for (const p of [...pts].reverse()) {
    while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p) <= 0) upper.pop();
    upper.push(p);
  }
  return [...lower.slice(0, -1), ...upper.slice(0, -1)];
}

/** Push hull vertices away from the centroid so marks sit inside, not on, the outline. */
function padHull(hull: [number, number][], pad: number) {
  const cx = hull.reduce((s, p) => s + p[0], 0) / hull.length;
  const cy = hull.reduce((s, p) => s + p[1], 0) / hull.length;
  return hull.map(([x, y]) => {
    const dx = x - cx;
    const dy = y - cy;
    const d = Math.hypot(dx, dy) || 1;
    return [x + (dx / d) * pad, y + (dy / d) * pad] as [number, number];
  });
}

/** Nearest mark to the pointer, so dense clusters stay reachable on touch and mouse. */
function pickNearest(
  e: ReactPointerEvent<SVGRectElement>,
  points: { name: string; px: number; py: number }[],
  maxDist: number
) {
  const box = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
  if (!box) return null;
  const mx = e.clientX - box.left;
  const my = e.clientY - box.top;
  let best: string | null = null;
  let bestD = maxDist;
  for (const p of points) {
    const d = Math.hypot(p.px - mx, p.py - my);
    if (d < bestD) {
      bestD = d;
      best = p.name;
    }
  }
  return best;
}

export function PimClusters({ locale = "pt-BR" }: { locale?: Locale }) {
  const t = clusterCopy[locale];
  const [view, setView] = useState<ClusterView>("map");
  const [active, setActive] = useState<string | null>(null);
  const en = locale === "en";
  const selected = data.subsectors.find((s) => s.name === active) ?? null;

  return (
    <Figure caption={t.caption}>
      <div className="mb-4 space-y-3">
        <Segmented
          label={en ? "View" : "Vista"}
          value={view}
          onChange={setView}
          options={(Object.keys(t.views) as ClusterView[]).map((v) => ({ value: v, label: t.views[v] }))}
        />
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12px] text-fg-muted">
          {[2, 3, 1].map((g) => (
            <span key={g}>
              {groupGlyph[g]} {groupName[locale][g]}
            </span>
          ))}
        </div>
      </div>

      {view !== "k" ? (
        <div className="mb-3 border-l border-dotted border-border-default pl-3 text-xs">
          <select
            aria-label={t.hint}
            className="max-w-full cursor-pointer bg-bg-primary text-fg-primary py-2"
            value={active ?? ""}
            onChange={(event) => setActive(event.target.value || null)}
          >
            <option value="">{t.hint}</option>
            {data.subsectors.map((sector) => (
              <option key={sector.name} value={sector.name}>
                {groupGlyph[sector.group]} {locale === "es" ? sector.nameEs : en ? sector.nameEn : sector.name}
              </option>
            ))}
          </select>
          <div className="sector-readout text-fg-secondary tabular-nums" aria-live="polite">
            {selected ? (
              <>
                <span className="block text-fg-subtle">{groupName[locale][selected.group]}</span>
                {t.kl}: {en ? `R$ ${fmtInt(locale, selected.kl)}k` : `R$ ${fmtInt(locale, selected.kl)} mil`} · {t.wl}: R${" "}
                {fmtInt(locale, selected.wl)} · {t.ifat}: {fmt(locale, selected.ifat, 2)}
              </>
            ) : (
              <span className="text-fg-subtle">
                {locale === "es" ? "Elige un subsector o explora los puntos del gráfico." : en ? "Choose from the list or explore the points below." : "escolha na lista ou explore os pontos abaixo."}
              </span>
            )}
          </div>
        </div>
      ) : null}

      {view === "map" ? <ClusterMap locale={locale} active={active} setActive={setActive} /> : null}
      {view === "vars" ? <ClusterStrips locale={locale} active={active} setActive={setActive} /> : null}
      {view === "k" ? <ClusterChoice locale={locale} /> : null}
    </Figure>
  );
}

function ClusterMap({
  locale,
  active,
  setActive,
}: {
  locale: Locale;
  active: string | null;
  setActive: (s: string | null) => void;
}) {
  const t = clusterCopy[locale];
  const en = locale === "en";
  const [ref, width, measured, settled] = useWidth();
  const [formed, setFormed] = useState(false);
  // Groups assemble the first time the map is on screen; the button takes them apart and back.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        timer = window.setTimeout(() => setFormed(true), calm ? 0 : 500);
        io.disconnect();
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [ref]);
  const height = width < 480 ? 340 : 420;
  const m = { l: 30, r: 12, t: 14, b: 40 };
  const xd = [-2, 4];
  const yd = [-1.3, 5.5];
  const x = (v: number) => m.l + ((v - xd[0]) / (xd[1] - xd[0])) * (width - m.l - m.r);
  const y = (v: number) => m.t + (1 - (v - yd[0]) / (yd[1] - yd[0])) * (height - m.t - m.b);
  const pts = data.subsectors.map((s) => ({ s, px: x(s.pca[0]), py: y(s.pca[1]) }));
  const scatter = (i: number) => ({
    px: m.l + 6 + noise(i, 1) * (width - m.l - m.r - 12),
    py: m.t + 16 + noise(i, 2) * (height - m.t - m.b - 22),
  });
  const samples = yearly.map((o) => {
    // Three observations sit far above the frame; they are pinned to the edge and noted below.
    const home = { px: x(o.pc1), py: y(Math.min(o.pc2, 4.85)) };
    return { o, ...home, at: formed ? home : scatter(o.i) };
  });
  const ease = (i: number) => (!settled ? {} : {
    transition: `transform ${700 + noise(i, 3) * 600}ms cubic-bezier(.45,.05,.2,1) ${noise(i, 4) * 250}ms, opacity .25s`,
  });
  const hulls = [2, 3].map((g) => {
    const hull = padHull(
      convexHull(pts.filter((p) => p.s.group === g).map((p) => [p.px, p.py] as [number, number])),
      14
    );
    return { g, hull };
  });
  const labelled = new Set(["Brinquedos", "Químico", "Isqueiros, Canetas e Barbeadores", "Eletroeletrônico", "Têxtil"]);
  const short = (s: (typeof data.subsectors)[number]) => {
    const n = locale === "es" ? s.nameEs : en ? s.nameEn : s.name;
    return n.startsWith("Isqueiros") || n.startsWith("Lighters") ? (en ? "Lighters, pens…" : "Isqueiros, canetas…") : n;
  };
  const e = data.clustering.explained.map((v) => `${fmt(locale, v * 100, 1)}%`);

  return (
    <div ref={ref}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setFormed((v) => !v)}
          className="min-h-9 cursor-pointer border border-dotted border-border-strong px-3 py-1 text-[12px] text-fg-primary hover:border-solid"
        >
          {formed ? (locale === "es" ? "dispersar puntos" : en ? "scatter the points" : "desfazer os clusters") : locale === "es" ? "formar clústeres" : en ? "form the clusters" : "formar os clusters"}
        </button>
        <span className="text-[12px] text-fg-subtle">
          {locale === "es" ? "pequeño: un año · grande: media de seis años" : en ? "small: one year · large: six-year mean" : "pequeno: um ano · grande: média de seis anos"}
        </span>
      </div>
      <svg width={width} height={height} role="img" aria-label={`${t.pc1} × ${t.pc2}`} className="block max-w-full overflow-visible" style={measured ? undefined : { visibility: "hidden" }}>
        {[-2, -1, 0, 1, 2, 3, 4].map((v) => (
          <g key={`x${v}`}>
            <line
              x1={x(v)}
              x2={x(v)}
              y1={m.t}
              y2={height - m.b}
              className={v === 0 ? "stroke-border-strong" : "stroke-border-subtle"}
              strokeDasharray={v === 0 ? "3 3" : undefined}
            />
            <text x={x(v)} y={height - m.b + 13} textAnchor="middle" className="fill-fg-subtle text-[11px]">
              {v}
            </text>
          </g>
        ))}
        {[-1, 0, 1, 2, 3, 4].map((v) => (
          <g key={`y${v}`}>
            <line
              x1={m.l}
              x2={width - m.r}
              y1={y(v)}
              y2={y(v)}
              className={v === 0 ? "stroke-border-strong" : "stroke-border-subtle"}
              strokeDasharray={v === 0 ? "3 3" : undefined}
            />
            <text x={m.l - 6} y={y(v) + 3} textAnchor="end" className="fill-fg-subtle text-[11px]">
              {v}
            </text>
          </g>
        ))}
        <text x={width - m.r} y={height - 6} textAnchor="end" className="fill-fg-muted text-[11px]">
          {t.pc1} → ({e[0]})
        </text>
        <text x={m.l + 4} y={m.t + 4} className="fill-fg-muted text-[11px]" dominantBaseline="hanging">
          ↑ {t.pc2} ({e[1]})
        </text>

        {hulls.map(({ g, hull }) => (
          <polygon
            key={g}
            points={hull.map((p) => p.join(",")).join(" ")}
            className="fill-bg-secondary stroke-border-strong"
            fillOpacity={0.6}
            strokeDasharray="3 3"
            style={{ opacity: formed ? 1 : 0, transition: `opacity .5s ${formed ? "1s" : "0s"}` }}
          />
        ))}
        <g style={{ opacity: formed ? 1 : 0, transition: `opacity .4s ${formed ? "1.1s" : "0s"}` }}>
        <text x={x(-1.75)} y={y(1.45)} className="fill-fg-muted text-[11px]">
          ● {en ? "cluster 2" : "cluster 2"}
        </text>
        <text x={x(2.4)} y={y(0.95)} textAnchor="middle" className="fill-fg-muted text-[11px]">
          ○ {en ? "cluster 3" : "cluster 3"}
        </text>

        {pts.map(({ s, px, py }) =>
          labelled.has(s.name) ? (
            <text
              key={`l${s.name}`}
              x={s.name === "Isqueiros, Canetas e Barbeadores" ? px : s.name === "Eletroeletrônico" ? px - 9 : px + 9}
              y={
                s.name === "Isqueiros, Canetas e Barbeadores"
                  ? py + 18
                  : s.name === "Eletroeletrônico"
                    ? py - 24
                    : py + 3
              }
              textAnchor={
                s.name === "Isqueiros, Canetas e Barbeadores" || s.name === "Têxtil"
                  ? "end"
                  : s.name === "Eletroeletrônico"
                    ? "middle"
                    : "start"
              }
              dx={s.name === "Têxtil" ? -18 : 0}
              className="fill-fg-secondary text-[11px]"
            >
              {short(s)}
              {s.group === 1 ? ` · ${en ? "cluster 1" : "cluster 1"}` : ""}
            </text>
          ) : null
        )}
        </g>

        {samples.map(({ o, at }) => {
          const on = active === o.name;
          return (
            <g
              key={`${o.name}-${o.year}`}
              style={{ transform: `translate(${at.px}px, ${at.py}px)`, opacity: on ? 1 : active ? 0.14 : 0.45, ...ease(o.i) }}
            >
              <Sample g={formed ? o.group : 2} r={on ? 3.4 : 2.3} />
            </g>
          );
        })}

        {/* The six years of the selected subsector, tied to their mean. */}
        {formed
          ? pts
              .filter((p) => p.s.name === active)
              .map((p) =>
                samples
                  .filter((q) => q.o.name === p.s.name)
                  .map((q) => (
                    <line key={q.o.year} x1={p.px} y1={p.py} x2={q.px} y2={q.py} className="stroke-fg-primary" strokeOpacity={0.55} />
                  ))
              )
          : null}

        {pts.map(({ s, px, py }, i) => {
          const at = formed ? { px, py } : scatter(1000 + i);
          return (
            <g key={s.name} style={{ transform: `translate(${at.px}px, ${at.py}px)`, ...ease(1000 + i) }}>
              <GroupMark g={formed ? s.group : 2} x={0} y={0} r={active === s.name ? 7 : 5} />
              {active === s.name ? <circle r={11} fill="none" className="stroke-fg-primary" strokeWidth={1} /> : null}
            </g>
          );
        })}
        <rect
          x={0}
          y={0}
          width={width}
          height={height}
          fill="transparent"
          className="cursor-crosshair"
          onPointerMove={(ev) => {
            const hit = pickNearest(ev, pts.map((p) => ({ name: p.s.name, px: p.px, py: p.py })), 28);
            if (hit) setActive(hit);
          }}
          onPointerDown={(ev) => {
            const hit = pickNearest(ev, pts.map((p) => ({ name: p.s.name, px: p.px, py: p.py })), 36);
            if (hit) setActive(hit);
          }}
        />
      </svg>
      <p className="mt-3 text-[12px] leading-relaxed text-fg-subtle">
        {t.mapNote(e[0], e[1])}{" "}
        {locale === "es" ? "Los puntos anuales siguen la misma estandarización que las medias. Tres superan el límite superior y aparecen en el borde." : en
          ? "Yearly points use the same standardisation as the means; three of them lie above the frame and sit on its top edge."
          : "Os pontos anuais usam a mesma padronização das médias; três ficam acima do quadro e aparecem na borda superior."}
      </p>
    </div>
  );
}

type StripKey = "kl" | "wl" | "ifat";

function ClusterStrips({
  locale,
  active,
  setActive,
}: {
  locale: Locale;
  active: string | null;
  setActive: (s: string | null) => void;
}) {
  const t = clusterCopy[locale];
  const en = locale === "en";
  const [ref, width, measured] = useWidth();
  const m = { l: 8, r: 12 };
  const row = 22;
  const groups = [2, 3, 1];
  const scales: Record<StripKey, { f: (v: number) => number; ticks: number[]; tick: (v: number) => string }> = {
    kl: {
      f: (v) => (Math.log10(v) - 1) / (Math.log10(2000) - 1),
      ticks: [10, 30, 100, 300, 1000],
      tick: (v) => fmtInt(locale, v),
    },
    wl: { f: (v) => (v - 2000) / 9000, ticks: [2000, 4000, 6000, 8000, 10000], tick: (v) => fmtInt(locale, v) },
    ifat: { f: (v) => v / 0.7, ticks: [0, 0.2, 0.4, 0.6], tick: (v) => fmt(locale, v, 1) },
  };
  const titles: Record<StripKey, string> = {
    kl: `${t.kl} (${t.klUnit}, ${locale === "es" ? "escala logarítmica" : en ? "log scale" : "escala log"})`,
    wl: `${t.wl} (${t.wlUnit})`,
    ifat: t.ifat,
  };
  const px = (k: StripKey, v: number) => m.l + scales[k].f(v) * (width - m.l - m.r);
  const stripPoints = (k: StripKey) =>
    data.subsectors.map((s) => ({
      name: s.name,
      px: px(k, s[k]),
      py: groups.indexOf(s.group) * row + row / 2,
    }));

  return (
    <div ref={ref} className="space-y-6">
      {(Object.keys(scales) as StripKey[]).map((k) => {
        const h = groups.length * row + 22;
        return (
          <div key={k}>
            <div className="mb-1 text-xs text-fg-muted">{titles[k]}</div>
            <svg width={width} height={h} className="block max-w-full overflow-visible" role="img" aria-label={titles[k]} style={measured ? undefined : { visibility: "hidden" }}>
              {scales[k].ticks.map((v) => (
                <g key={v}>
                  <line
                    x1={px(k, v)}
                    x2={px(k, v)}
                    y1={0}
                    y2={groups.length * row}
                    className="stroke-border-subtle"
                  />
                  <text x={px(k, v)} y={groups.length * row + 14} textAnchor="middle" className="fill-fg-subtle text-[11px]">
                    {scales[k].tick(v)}
                  </text>
                </g>
              ))}
              {yearly.map((o) => (
                <g
                  key={`${o.name}-${o.year}`}
                  style={{ transform: `translate(${px(k, Math.min(o[k], k === "ifat" ? 0.7 : k === "wl" ? 11000 : 2000))}px, ${groups.indexOf(o.group) * row + row / 2 + (noise(o.i, 5) - 0.5) * 17}px)` }}
                  opacity={active === o.name ? 0.95 : 0.25}
                >
                  <Sample g={o.group} r={1.8} />
                </g>
              ))}
              {groups.map((g, gi) => {
                const members = data.subsectors.filter((s) => s.group === g);
                const mean = members.reduce((acc, s) => acc + s[k], 0) / members.length;
                const cy = gi * row + row / 2;
                return (
                  <g key={g}>
                    {members.length > 1 ? (
                      <line
                        x1={px(k, mean)}
                        x2={px(k, mean)}
                        y1={cy - 9}
                        y2={cy + 9}
                        className="stroke-fg-primary"
                        strokeWidth={2}
                      >
                        <title>{`${t.groupMean}: ${k === "ifat" ? fmt(locale, mean, 3) : fmtInt(locale, mean)}`}</title>
                      </line>
                    ) : null}
                    {members.map((s) => (
                      <GroupMark key={s.name} g={g} x={px(k, s[k])} y={cy} r={active === s.name ? 6.5 : 4.5} />
                    ))}
                  </g>
                );
              })}
              <rect
                x={0}
                y={0}
                width={width}
                height={groups.length * row}
                fill="transparent"
                className="cursor-crosshair"
                onPointerMove={(ev) => {
                  const hit = pickNearest(ev, stripPoints(k), 20);
                  if (hit) setActive(hit);
                }}
                onPointerDown={(ev) => {
                  const hit = pickNearest(ev, stripPoints(k), 28);
                  if (hit) setActive(hit);
                }}
              />
            </svg>
          </div>
        );
      })}
      <p className="text-[12px] text-fg-subtle">
        {locale === "es" ? "Cada fila representa un clúster. Los puntos pequeños indican años, los grandes son medias por subsector y la barra vertical marca la media del clúster." : en ? "Each row is a cluster; small points are single years, large ones subsector means, and the vertical bar is the group mean." : "Cada linha é um cluster; pontos pequenos são anos, grandes são médias por subsetor, e a barra vertical é a média do cluster."}
      </p>
    </div>
  );
}

function ClusterChoice({ locale }: { locale: Locale }) {
  const t = clusterCopy[locale];
  const v = data.clustering.validation;
  const ks = v.map((r) => r.k);
  const argmax = (f: (r: (typeof v)[number]) => number) => v.reduce((b, r) => (f(r) > f(b) ? r : b)).k;
  const argmin = (f: (r: (typeof v)[number]) => number) => v.reduce((b, r) => (f(r) < f(b) ? r : b)).k;
  // Elbow: largest second difference of WCSS (defined for interior k).
  const d2 = v.slice(1, -1).map((r, i) => ({ k: r.k, d: v[i].wcss - 2 * r.wcss + v[i + 2].wcss }));
  const elbow = d2.reduce((b, r) => (r.d > b.d ? r : b)).k;
  const picks: Record<keyof typeof t.rows, number> = {
    elbow,
    silhouette: argmax((r) => r.silhouette),
    ch: argmax((r) => r.ch),
    db: argmin((r) => r.db),
    gap: v.find((r) => r.gapOk)?.k ?? 0,
  };
  const value = (key: keyof typeof t.rows, r: (typeof v)[number]) =>
    key === "elbow"
      ? fmt(locale, r.wcss, 1)
      : key === "silhouette"
        ? fmt(locale, r.silhouette, 3)
        : key === "ch"
          ? fmt(locale, r.ch, 1)
          : key === "db"
            ? fmt(locale, r.db, 2)
            : fmt(locale, r.gap, 2);
  const sil = v.map((r) => r.silhouette);
  const sMin = Math.min(...sil);
  const sMax = Math.max(...sil);
  const cols = `minmax(6.25rem,1.4fr) repeat(${ks.length}, minmax(1.75rem,1fr))`;

  return (
    <div>
      <ScrollArea className="overflow-x-auto">
        <div className="min-w-[19.5rem] text-[12px]">
          <div className="grid items-end gap-x-0.5 pb-1 text-fg-subtle" style={{ gridTemplateColumns: cols }}>
            <span>{t.criteria}</span>
            {ks.map((k) => (
              <span key={k} className={`text-center tabular-nums ${k === 3 ? "text-fg-primary" : ""}`}>
                {k}
              </span>
            ))}
          </div>
          {(Object.keys(t.rows) as (keyof typeof t.rows)[]).map((key) => (
            <div
              key={key}
              className="grid items-center gap-x-0.5 border-t border-dotted border-border-subtle py-1.5"
              style={{ gridTemplateColumns: cols }}
            >
              <span className="leading-tight">
                <span className="text-fg-secondary">{t.rows[key][0]}</span>
                <span className="block text-[11px] text-fg-subtle">{t.rows[key][1]}</span>
              </span>
              {v.map((r) => {
                const chosen = picks[key] === r.k;
                return (
                  <span
                    key={r.k}
                    title={value(key, r)}
                    className={`flex h-7 flex-col items-center justify-center rounded-sm ${r.k === 3 ? "bg-bg-secondary" : ""}`}
                  >
                    <span className={chosen ? "text-fg-primary text-sm leading-none" : "text-fg-subtle leading-none"}>
                      {chosen ? "●" : "·"}
                    </span>
                    {chosen ? <span className="mt-0.5 text-[9px] tabular-nums text-fg-secondary">{value(key, r)}</span> : null}
                  </span>
                );
              })}
            </div>
          ))}

          <div
            className="grid items-end gap-x-0.5 border-t border-dotted border-border-default pt-3"
            style={{ gridTemplateColumns: cols }}
          >
            <span className="self-center text-fg-secondary">{t.silhouetteRow}</span>
            {v.map((r) => (
              <span key={r.k} className={`flex flex-col items-center rounded-sm ${r.k === 3 ? "bg-bg-secondary" : ""}`}>
                <span className="relative h-12 w-full">
                  <span
                    className={`absolute left-1/2 -translate-x-1/2 translate-y-1/2 rounded-full ${
                      r.k === 3 ? "h-3 w-3 bg-fg-primary" : "h-2 w-2 bg-fg-subtle"
                    }`}
                    style={{ bottom: `${((r.silhouette - sMin) / (sMax - sMin)) * 85}%` }}
                  />
                </span>
                <span className={`mt-1 text-[9px] tabular-nums ${r.k === 3 ? "text-fg-primary" : "text-fg-subtle"}`}>
                  {fmt(locale, r.silhouette, 3)}
                </span>
              </span>
            ))}
          </div>

          <div
            className="mt-2 grid items-center gap-x-0.5 border-t border-dotted border-border-subtle py-1.5"
            style={{ gridTemplateColumns: cols }}
          >
            <span className="leading-tight text-fg-secondary">{t.ariRow}</span>
            {v.map((r) => (
              <span
                key={r.k}
                className={`text-center text-[9px] tabular-nums ${r.k === 3 ? "rounded-sm bg-bg-secondary py-1 text-fg-primary" : "text-fg-subtle"}`}
              >
                {r.ari === null || r.ari === undefined ? "—" : fmt(locale, r.ari, 3)}
              </span>
            ))}
          </div>
        </div>
      </ScrollArea>
      <p className="mt-4 text-xs leading-relaxed text-fg-secondary">{t.verdict}</p>
    </div>
  );
}
