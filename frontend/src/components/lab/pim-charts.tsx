"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import data from "@/data/pim-dea.json";
import type { Locale } from "@/i18n";

/* ------------------------------------------------------------------ */
/* Shared                                                               */
/* ------------------------------------------------------------------ */

type Subsector = (typeof data.subsectors)[number];
type MetricKey = "vrs" | "crs" | "se" | "tgr";

/** Group identity is a glyph, never colour (the site is achromatic). */
const groupGlyph: Record<number, string> = { 1: "□", 2: "●", 3: "○" };

const groupName: Record<Locale, Record<number, string>> = {
  "pt-BR": { 1: "grupo 1 · dependência fiscal atípica", 2: "grupo 2 · diversificado", 3: "grupo 3 · capital-intensivo" },
  en: { 1: "group 1 · atypical fiscal dependence", 2: "group 2 · diversified", 3: "group 3 · capital-intensive" },
};

const envName: Record<Locale, Record<number, string>> = {
  "pt-BR": { 1: "baixo", 2: "médio", 3: "alto" },
  en: { 1: "low", 2: "medium", 3: "high" },
};

function fmt(locale: Locale, value: number, digits = 3) {
  return value.toLocaleString(locale === "en" ? "en-US" : "pt-BR", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function fmtInt(locale: Locale, value: number) {
  return value.toLocaleString(locale === "en" ? "en-US" : "pt-BR");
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
    tgr: { label: "hiato tecnológico", hint: "eficiência na metafronteira ÷ eficiência no próprio grupo; 1 = sem hiato" },
  },
  en: {
    vrs: { label: "vrs efficiency", hint: "mean θ 2018–2023 under variable returns; 1 = on the frontier" },
    crs: { label: "crs efficiency", hint: "mean θ 2018–2023 under constant returns, stricter" },
    se: { label: "scale", hint: "θ_crs ÷ θ_vrs: how close the subsector runs to its technically optimal size" },
    tgr: { label: "technology gap", hint: "metafrontier efficiency ÷ own-group efficiency; 1 = no gap" },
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
        en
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
          label={en ? "Group" : "Grupo"}
          value={group}
          onChange={setGroup}
          options={[
            { value: "all" as const, label: en ? "all groups" : "todos os grupos" },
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
                  {en ? s.nameEn : s.name}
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
              {isOpen ? <SubsectorDetail s={s} locale={locale} /> : null}
            </li>
          );
        })}
      </ul>

      <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-fg-subtle">
        {[2, 3, 1].map((g) => (
          <span key={g}>
            {groupGlyph[g]} {groupName[locale][g]}
          </span>
        ))}
      </div>
    </Figure>
  );
}

function SubsectorDetail({ s, locale }: { s: Subsector; locale: Locale }) {
  const en = locale === "en";
  const stats: [string, string][] = [
    [en ? "revenue (R$ mn/yr)" : "faturamento (R$ mi/ano)", fmtInt(locale, s.fat)],
    [en ? "jobs (monthly avg)" : "emprego (média/mês)", fmtInt(locale, s.emp)],
    [en ? "capex (R$ mn/yr)" : "capex (R$ mi/ano)", fmtInt(locale, s.capex)],
    [en ? "icms refunded (R$ mn)" : "icms restituído (R$ mi)", fmtInt(locale, s.icms)],
    [en ? "incentive / revenue" : "incentivo / faturamento", fmt(locale, s.ifat, 2)],
    [en ? "capex / worker (R$ k)" : "capex / trab. (R$ mil)", fmtInt(locale, s.kl)],
    [en ? "avg wage (R$)" : "salário médio (R$)", fmtInt(locale, s.wl)],
    [en ? "env. risk (exploratory)" : "risco ambiental (exploratório)", envName[locale][s.env]],
  ];

  return (
    <div className="ml-6 mb-3 mt-1 grid gap-4 border-l border-dotted border-border-default pl-4 sm:grid-cols-[12rem_1fr]">
      <div>
        <div className="text-[11px] text-fg-subtle mb-1">
          {en ? "vrs efficiency by year" : "eficiência vrs por ano"}
        </div>
        <YearSpark values={s.yearly} locale={locale} />
      </div>
      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px]">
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
      <div className="flex justify-between text-[10px] text-fg-subtle max-w-[12rem]">
        <span>2018</span>
        <span>2023</span>
      </div>
      <div className="mt-1 text-[10px] text-fg-subtle">
        {locale === "en" ? "dashed = frontier (1.0)" : "tracejado = fronteira (1,0)"}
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
        en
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
      <svg
        viewBox={`0 0 ${w} ${h}`}
        className="w-full h-auto"
        role="img"
        aria-labelledby={id}
        onMouseLeave={() => setHover(null)}
      >
        <polyline
          points={values.map((v, i) => `${x(i)},${y(v)}`).join(" ")}
          fill="none"
          className="stroke-fg-primary"
          strokeWidth={2}
          strokeLinejoin="round"
        />
        {hover !== null ? (
          <line x1={x(hover)} x2={x(hover)} y1={0} y2={h} className="stroke-border-strong" strokeDasharray="2 3" />
        ) : null}
        {values.map((v, i) => (
          <g key={i}>
            <circle
              cx={x(i)}
              cy={y(v)}
              r={hover === i ? 4.5 : 3}
              className="fill-fg-primary stroke-bg-primary"
              strokeWidth={2}
            />
            <rect
              x={x(i) - step / 2}
              y={0}
              width={step}
              height={h}
              fill="transparent"
              onMouseEnter={() => setHover(i)}
            >
              <title>{`${data.years[i].year}: ${format(v)}`}</title>
            </rect>
          </g>
        ))}
      </svg>
      <div className="flex justify-between text-[10px] text-fg-subtle">
        <span>{data.years[0].year}</span>
        <span>
          {delta >= 0 ? "+" : ""}
          {fmt(locale, delta, 1)}% {locale === "en" ? "2018→2023" : "2018→2023"}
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
        en
          ? "Global Malmquist index (Pastor & Lovell, 2005), geometric means over 23 subsectors and 114 transitions. Below 1 = loss."
          : "Índice de Malmquist global (Pastor & Lovell, 2005), médias geométricas de 23 subsetores e 114 transições. Abaixo de 1 = perda."
      }
    >
      <div className="mb-4 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-fg-muted">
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
      <div className="mt-1 grid grid-cols-[4rem_1fr_3rem] gap-2 text-[10px] text-fg-subtle">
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
          {en ? "full decomposition table" : "tabela completa da decomposição"}
        </summary>
        <div className="mt-3 overflow-x-auto">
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
        </div>
      </details>
    </Figure>
  );
}
