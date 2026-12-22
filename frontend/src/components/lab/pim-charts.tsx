"use client";

import { useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import data from "@/data/pim-dea.json";
import observations from "@/data/pim-obs.json";
import { ScrollArea } from "@/components/mdx/scroll-area";
import type { Locale } from "@/i18n";

/* ------------------------------------------------------------------ */
/* Shared                                                               */
/* ------------------------------------------------------------------ */

/** Group identity is a glyph, never colour (the site is achromatic). */
const groupGlyph: Record<number, string> = { 1: "□", 2: "●", 3: "○" };

const groupName: Record<Locale, Record<number, string>> = {
  "pt-BR": { 1: "cluster 1 · dependência fiscal atípica", 2: "cluster 2 · diversificado", 3: "cluster 3 · capital-intensivo" },
  es: { 1: "clúster 1 · dependencia fiscal atípica", 2: "clúster 2 · diversificado", 3: "clúster 3 · intensivo en capital" },
  en: { 1: "cluster 1 · atypical fiscal dependence", 2: "cluster 2 · diversified", 3: "cluster 3 · capital-intensive" },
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
    <figure className="mdx-chart pim-interactive">
      <div className="pim-figure">{children}</div>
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
/* Global Malmquist decomposition by period                             */
/* ------------------------------------------------------------------ */

type MqKey = "m" | "sc" | "bpc" | "pec" | "ec";
const mqCopy: Record<Locale, Record<MqKey, string>> = {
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
  const [metric, setMetric] = useState<MqKey>("m");
  const t = mqCopy[locale];
  const [caption, average, label, breakdown] = {
    "pt-BR": ["Recálculo da tabela 4 do artigo. Os 23 subsetores têm o mesmo peso na média geométrica. A linha central marca o índice 1, sem variação.", "por transição", "Componente", "Tabela completa da decomposição"],
    en: ["Recalculation of Table 4 in the paper. All 23 subsectors have equal weight in the geometric mean. The central line marks an index of 1, or no change.", "per transition", "Component", "Full decomposition table"],
    es: ["Nuevo cálculo de la tabla 4 del artículo. Los 23 subsectores tienen el mismo peso en la media geométrica. La línea central marca el índice 1, sin variación.", "por transición", "Componente", "Tabla de descomposición completa"],
  }[locale];
  const rows = data.malmquistGlobal;
  const total = rows.find(row => row.p === "total")!;
  const delta = (value: number) => (value < 1 ? "−" : value > 1 ? "+" : "") + fmt(locale, Math.abs(value - 1) * 100, 1) + "%";
  const keys: MqKey[] = ["m", "ec", "bpc", "pec", "sc"];
  return (
    <Figure caption={caption}>
      <div className="pim-dynamics">
        <p className="pim-static">{t[metric]} ({metric.toUpperCase()})</p>
        <label>{label}
          <select value={metric} onChange={event => setMetric(event.target.value as MqKey)}>
            {keys.map(k => <option key={k} value={k}>{t[k]} ({k.toUpperCase()})</option>)}
          </select>
        </label>
        <div aria-live="polite" aria-atomic="true" className="dynamic-total" data-loss={total[metric] < 1}>
          <strong>{delta(total[metric])}</strong>
          <span>{metric.toUpperCase()} = {fmt(locale, total[metric])}<br />{average}</span>
        </div>
        <div className="dynamic-axis" aria-hidden="true">
          <span>−50%</span><span>0</span><span>+50%</span>
        </div>
        <ul>
          {rows.filter(r => r.p !== "total").map(row => {
            const change = row[metric] - 1;
            return (
              <li key={row.p}>
                <span>{row.p}</span>
                <span className="dynamic-track" data-loss={change < 0} aria-hidden="true">
                  <i style={{ width: Math.abs(change) * 100 + "%", left: (50 + Math.min(change, 0) * 100) + "%" }} />
                </span>
                <span>{delta(row[metric])}</span>
              </li>
            );
          })}
        </ul>
      </div>
      <details className="pim-breakdown">
        <summary>{breakdown}</summary>
        <ScrollArea className="mdx-table-scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">{en ? "period" : "período"}</th>
                {(["pec", "sc", "ec", "bpc", "m"] as const).map(k => (
                  <th scope="col" key={k}><abbr title={t[k]}>{k.toUpperCase()}</abbr></th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(r => (
                <tr key={r.p}>
                  <th scope="row">{r.p}</th>
                  {(["pec", "sc", "ec", "bpc", "m"] as const).map(k => <td key={k}>{fmt(locale, r[k])}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollArea>
        <p>{keys.map(k => k.toUpperCase() + " · " + t[k]).join(" / ")}</p>
      </details>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Clustering: PCA map, per-variable strips, choice of k                */
/* ------------------------------------------------------------------ */

const clusterCopy = {
  "pt-BR": {
    views: { map: "mapa (PCA)", vars: "por variável", k: "escolha de k" },
    hint: "selecionar subsetor",
    kl: "investimento por trabalhador",
    wl: "salário médio",
    ifat: "incentivo / faturamento",
    klUnit: "R$ mil",
    wlUnit: "R$",
    pc1: "PC1 · capital e salários",
    pc2: "PC2 · dependência fiscal",
    groupMean: "média do cluster",
    mapNote: (e1: string, e2: string) =>
      `PC1 (${e1}) carrega investimento por trabalhador (0,71) e salário médio (0,70). PC2 (${e2}) carrega quase só incentivo/faturamento (0,99). Juntos, explicam 91,5% da variância.`,
    criteria: "critério",
    value: "valor",
    compare: "Comparar as soluções",
    rows: {
      elbow: ["cotovelo (WCSS)", "maior 2ª diferença"],
      silhouette: ["silhueta", "maior"],
      ch: ["Calinski-Harabasz", "maior"],
      db: ["Davies-Bouldin", "menor"],
      gap: ["gap statistic", "1º k com Gap(k) ≥ Gap(k+1) − s"],
    },
    verdict:
      "A maior silhueta média decidiu a escolha de três clusters. Selecione um critério para conferir os valores de k de 2 a 8.",
    silhouetteRow: "silhueta média",
    ariRow: "estabilidade média em 100 reamostragens, avaliada para k de 2 a 4.",
  },
  es: {
    views: { map: "mapa (PCA)", vars: "por variable", k: "elección de k" },
    hint: "elige un subsector",
    kl: "inversión por trabajador",
    wl: "salario medio",
    ifat: "incentivo / facturación",
    klUnit: "miles de R$",
    wlUnit: "R$",
    pc1: "CP1 · capital y salarios",
    pc2: "CP2 · dependencia fiscal",
    groupMean: "media del clúster",
    mapNote: (e1: string, e2: string) =>
      `CP1 (${e1}) recoge la inversión por trabajador (0,71) y el salario medio (0,70). CP2 (${e2}) refleja sobre todo el cociente entre incentivos y facturación (0,99). Juntos explican el 91,5 % de la varianza.`,
    criteria: "criterio",
    value: "valor",
    compare: "Comparar las soluciones",
    rows: {
      elbow: ["codo (WCSS)", "mayor segunda diferencia"],
      silhouette: ["silueta", "máximo"],
      ch: ["Calinski-Harabasz", "máximo"],
      db: ["Davies-Bouldin", "mínimo"],
      gap: ["estadístico gap", "primer k con Gap(k) ≥ Gap(k+1) − s"],
    },
    verdict:
      "La mayor silueta media decidió la elección de tres clústeres. Elige un criterio para comparar los valores de k de 2 a 8.",
    silhouetteRow: "silueta media",
    ariRow: "estabilidad media en 100 remuestreos, evaluada para k de 2 a 4.",
  },
  en: {
    views: { map: "map (PCA)", vars: "by variable", k: "choosing k" },
    hint: "select a subsector",
    kl: "investment per worker",
    wl: "average wage",
    ifat: "incentive / revenue",
    klUnit: "R$ k",
    wlUnit: "R$",
    pc1: "PC1 · capital and wages",
    pc2: "PC2 · fiscal dependence",
    groupMean: "cluster mean",
    mapNote: (e1: string, e2: string) =>
      `PC1 (${e1}) loads on investment per worker (0.71) and average wage (0.70). PC2 (${e2}) loads almost only on incentive/revenue (0.99). Together they explain 91.5% of the variance.`,
    criteria: "criterion",
    value: "value",
    compare: "Compare solutions",
    rows: {
      elbow: ["elbow (WCSS)", "largest 2nd difference"],
      silhouette: ["silhouette", "highest"],
      ch: ["Calinski-Harabasz", "highest"],
      db: ["Davies-Bouldin", "lowest"],
      gap: ["gap statistic", "first k with Gap(k) ≥ Gap(k+1) − s"],
    },
    verdict:
      "The highest mean silhouette settled the choice of three clusters. Select a criterion to compare the values for k from 2 to 8.",
    silhouetteRow: "mean silhouette",
    ariRow: "mean stability over 100 resamples, evaluated for k from 2 to 4.",
  },
} as const;

type ClusterView = "map" | "vars" | "k";

const groupOf = new Map(data.subsectors.map((s) => [s.name, s.group]));
/** One row per subsector and year: the panel behind the 23 means. */
const yearly = (observations as [string, number, number, number, number, number, number][]).map(
  ([name, year, pc1, pc2, kl, wl, ifat], i) => ({ name, year, pc1, pc2, kl, wl, ifat, i, group: groupOf.get(name)! })
);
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
function pickNearest<T extends { name: string; px: number; py: number }>(
  e: ReactPointerEvent<SVGRectElement>,
  points: T[],
  maxDist: number
) {
  const box = e.currentTarget.ownerSVGElement?.getBoundingClientRect();
  if (!box) return null;
  const mx = e.clientX - box.left;
  const my = e.clientY - box.top;
  let best: T | null = null;
  let bestD = maxDist;
  for (const p of points) {
    const d = Math.hypot(p.px - mx, p.py - my);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

export function PimClusters({ locale = "pt-BR" }: { locale?: Locale }) {
  const t = clusterCopy[locale];
  const [view, setView] = useState<ClusterView>("map");
  const [active, setActive] = useState("Eletroeletrônico");
  const [year, setYear] = useState<number | null>(null);
  const en = locale === "en";
  const sector = data.subsectors.find(s => s.name === active)!;
  const series = yearly.filter(o => o.name === active);
  const point = series.find(o => o.year === year);
  const selected = point ?? sector;
  const period = locale === "es" ? "Año" : en ? "Year" : "Ano";
  const mean = locale === "es" ? "media" : en ? "mean" : "média";
  function selectSector(name: string) {
    setActive(name);
    // Leather has no observation in 2018. Never show a mean as an annual value.
    if (year !== null && !yearly.some(o => o.name === name && o.year === year)) {
      setYear(yearly.find(o => o.name === name)!.year);
    }
  }

  return (
    <Figure>
      <div className="mb-4 space-y-3">
        <Segmented
          label={en ? "View" : locale === "es" ? "Vista" : "Visualização"}
          value={view}
          onChange={value => { setView(value); setYear(null); }}
          options={(Object.keys(t.views) as ClusterView[]).map((v) => ({ value: v, label: t.views[v] }))}
        />
        {view !== "k" && <div className="profile-legend">
          {[2, 3, 1].map((g) => (
            <span key={g}>
              {groupGlyph[g]} {groupName[locale][g].split(" · ")[1]} ({data.subsectors.filter(s => s.group === g).length})
            </span>
          ))}
        </div>}
      </div>

      {view !== "k" ? (
        <div className="profile-summary">
          <p className="pim-static">
            {groupGlyph[sector.group]} {locale === "es" ? sector.nameEs : en ? sector.nameEn : sector.name}
          </p>
          <div className="profile-pickers">
            <select
              aria-label={t.hint}
              className="profile-select"
              value={active}
              onChange={event => selectSector(event.target.value)}
            >
              {data.subsectors.map((sector) => (
                <option key={sector.name} value={sector.name}>
                  {groupGlyph[sector.group]} {locale === "es" ? sector.nameEs : en ? sector.nameEn : sector.name}
                </option>
              ))}
            </select>
            {point && (
              <select className="profile-year" aria-label={period} value={point.year}
                onChange={event => setYear(Number(event.target.value))}>
                {series.map(o => <option key={o.year} value={o.year}>{o.year}</option>)}
              </select>
            )}
          </div>
          <div className="profile-data" aria-live="polite" aria-atomic="true">
            <span>
              {groupName[locale][selected.group]} · {point ? point.year :
                mean + " " + series[0].year + "–" + series[series.length - 1].year}
            </span>
            <dl>
              <div><dt>{t.kl}</dt><dd>R$ {point ? fmt(locale, point.kl, 1) : fmtInt(locale, sector.kl)}{en ? "k" : " mil"}</dd></div>
              <div><dt>{t.wl}</dt><dd>R$ {fmtInt(locale, selected.wl)}</dd></div>
              <div><dt>{t.ifat}</dt><dd>{fmt(locale, selected.ifat, 3)}</dd></div>
            </dl>
          </div>
        </div>
      ) : null}

      {view === "map" ? (
        <ClusterMap locale={locale} active={active} year={year}
          select={(name, nextYear) => { setActive(name); setYear(nextYear); }} />
      ) : null}
      {view === "vars" ? <ClusterStrips locale={locale} active={active} setActive={setActive} /> : null}
      {view === "k" ? <ClusterChoice locale={locale} /> : null}
    </Figure>
  );
}

function ClusterMap({
  locale,
  active,
  year,
  select,
}: {
  locale: Locale;
  active: string;
  year: number | null;
  select: (name: string, year: number | null) => void;
}) {
  const t = clusterCopy[locale];
  const [ref, width, measured, settled] = useWidth(380);
  const annual = year !== null;
  const height = width < 440 ? 346 : 412;
  const m = { l: 23, r: 12, t: 30, b: 48 };
  const top = annual ? 9.65 : 4.9;
  const x = (v: number) => m.l + ((v + 2.2) / 6.5) * (width - m.l - m.r);
  const y = (v: number) => m.t + (top - v) / (top + 1.22) * (height - m.t - m.b);
  const pts = data.subsectors.map(s => ({
    name: s.name, group: s.group, year: null, label: locale === "es" ? s.nameEs : locale === "en" ? s.nameEn : s.name,
    px: x(s.pca[0]), py: y(s.pca[1]),
  }));
  const samples = yearly.map(o => ({ ...o, px: x(o.pc1), py: y(o.pc2) }));
  const points = annual ? samples : pts;
  const pick = (event: ReactPointerEvent<SVGRectElement>) => {
    const hit = pickNearest<(typeof points)[number]>(event, points, event.pointerType === "touch" ? 22 : 14);
    if (hit) select(hit.name, hit.year);
  };
  const hulls = [2, 3].map(g => padHull(convexHull(
    pts.filter(p => p.group === g).map(p => [p.px, p.py] as [number, number])
  ), 7));
  const e = data.clustering.explained.map(v => fmt(locale, v * 100, 1) + "%");
  const [meansLabel, yearLabel, note] = {
    "pt-BR": ["23 médias", "137 observações", "Os três pontos mais altos são de Brinquedos (2021 e 2022) e Beneficiamento de Borracha (2018). O ICMS restituído superou o faturamento nesses anos."],
    en: ["23 means", "137 observations", "The three highest points are Toys (2021 and 2022) and Rubber processing (2018). Refunded ICMS exceeded revenue in those years."],
    es: ["23 medias", "137 observaciones", "Los tres puntos más altos corresponden a Juguetes (2021 y 2022) y Procesamiento de caucho (2018). El ICMS devuelto superó la facturación esos años."],
  }[locale];
  return (
    <div ref={ref} className="pim-projection">
      <div className="projection-switch">
        <button type="button" aria-pressed={!annual} onClick={() => select(active, null)}>{meansLabel}</button>
        <button type="button" aria-pressed={annual} onClick={() => select(active, year ?? 2023)}>{yearLabel}</button>
      </div>
      <svg width={width} height={height} role="img" aria-label={(annual ? yearLabel : meansLabel) + " · " + t.pc1 + " × " + t.pc2}
        data-measured={measured} viewBox={`0 0 ${width} ${height}`}>
        {[-2, -1, 0, 1, 2, 3, 4].map(v => (
          <g key={"x"+v}>
            <line x1={x(v)} x2={x(v)} y1={m.t} y2={height - m.b} className={v ? "grid-line" : "zero-line"} />
            <text x={x(v)} y={height - m.b + 16} textAnchor="middle">{v}</text>
          </g>
        ))}
        {(annual ? [-1, 0, 2, 4, 6, 8, 9] : [-1, 0, 1, 2, 3, 4]).map(v => (
          <g key={"y"+v}>
            <line x1={m.l} x2={width - m.r} y1={y(v)} y2={y(v)} className={v ? "grid-line" : "zero-line"} />
            <text x={m.l - 6} y={y(v) + 4} textAnchor="end">{v}</text>
          </g>
        ))}
        <text x={width - m.r} y={height - 5} textAnchor="end">{t.pc1} →</text>
        <text x={m.l} y={15}>↑ {t.pc2}</text>
        {!annual && hulls.map((hull, i) => <polygon key={i} points={hull.map(p => p.join(",")).join(" ")} />)}
        {/* Every point travels between its annual projection and its own subsector mean. */}
        <g className={settled ? "projection-placed" : undefined} data-annual={annual}>
          {samples.map(o => {
            const dest = annual ? o : pts.find(p => p.name === o.name)!;
            return (
              <g key={o.i} className="pim-observation"
                style={{ transform: "translate(" + dest.px + "px," + dest.py + "px)", opacity: !annual ? 0 : o.name === active ? 1 : 0.6 }}>
                <Sample g={o.group} r={o.name === active ? 4.5 : 2.8} />
              </g>
            );
          })}
        </g>
        {!annual && pts.map(p => (
          <g key={p.name} opacity={!active || active === p.name ? 1 : 0.72}>
            <GroupMark g={p.group} x={p.px} y={p.py} r={width < 400 ? 4.3 : 5} />
          </g>
        ))}
        {points.filter(p => p.name === active && p.year === year).map((p, i) => (
          <circle key={i} cx={p.px} cy={p.py} r={annual ? 7 : 9} className="projection-selected" />
        ))}
        {!annual && pts.filter(p => p.name === "Brinquedos" || p.name === "Químico" || p.name === "Eletroeletrônico").map(p => {
          const left = p.name === "Químico";
          const isolated = p.name === "Brinquedos";
          const tx = p.px + (isolated ? 15 : left ? -4 : -14);
          const ty = isolated ? p.py + 4 : y(left ? 2.2 : 1.32);
          return (
            <g key={p.name} className="projection-label">
              {!isolated && <line x1={p.px} x2={p.px} y1={p.py - 10} y2={ty + 6} />}
              <text x={tx} y={ty} textAnchor={left ? "middle" : isolated ? "start" : "middle"}>{p.label}</text>
            </g>
          );
        })}
        <rect x={0} y={m.t} width={width} height={height - m.b - m.t} fill="transparent" className="cursor-crosshair"
          onPointerMove={event => { if (event.pointerType === "mouse") pick(event); }} onPointerDown={pick} />
      </svg>
      <p className="pim-explanation">{annual ? note : t.mapNote(e[0], e[1])}</p>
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
  active: string;
  setActive: (s: string) => void;
}) {
  const t = clusterCopy[locale];
  const en = locale === "en";
  const [ref, width, measured] = useWidth();
  const m = { l: 30, r: 18 };
  const row = 35;
  const groups = [2, 3, 1];
  const scales: Record<StripKey, { f: (v: number) => number; ticks: number[]; tick: (v: number) => string }> = {
    kl: {
      f: (v) => (Math.log10(v) - 1) / (Math.log10(2000) - 1),
      ticks: [10, 30, 100, 300, 1000],
      tick: (v) => fmtInt(locale, v),
    },
    wl: { f: (v) => (v - 1800) / 13200, ticks: [2000, 5000, 8000, 11000, 14000], tick: (v) => fmtInt(locale, v) },
    ifat: { f: (v) => v / 1.3, ticks: [0, 0.3, 0.6, 0.9, 1.2], tick: (v) => fmt(locale, v, 1) },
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
                  transform={"translate(" + px(k, o[k]) + " " + (groups.indexOf(o.group) * row + row / 2 + (o.year - 2020.5) * 4) + ")"}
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
                    <text x={1} y={cy + 4} className="fill-fg-muted text-[11px]">{groupGlyph[g]}{g}</text>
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
                  if (hit) setActive(hit.name);
                }}
                onPointerDown={(ev) => {
                  const hit = pickNearest(ev, stripPoints(k), 28);
                  if (hit) setActive(hit.name);
                }}
              />
            </svg>
          </div>
        );
      })}
      <p className="text-[12px] text-fg-subtle">
        {locale === "es" ? "Cada fila representa un clúster. Los puntos pequeños indican años, los grandes son medias por subsector y la barra vertical marca la media del clúster." : en ? "Each row is a cluster. Small points are single years, large ones subsector means, and the vertical bar is the cluster mean." : "Cada linha é um cluster. Pontos pequenos são anos, grandes são médias por subsetor, e a barra vertical é a média do cluster."}
      </p>
    </div>
  );
}

function ClusterChoice({ locale }: { locale: Locale }) {
  const t = clusterCopy[locale];
  const v = data.clustering.validation;
  const [chosen, setChosen] = useState<keyof typeof t.rows>("silhouette");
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
  const criteria = Object.keys(t.rows) as (keyof typeof t.rows)[];
  const metric = (key: keyof typeof t.rows, row: (typeof v)[number]) =>
    row[key === "elbow" ? "wcss" : key];
  const display = (key: keyof typeof t.rows, row: (typeof v)[number]) =>
    fmt(locale, metric(key, row), key === "silhouette" ? 4 : key === "ch" ? 2 : 3);
  const maximum = Math.max(...v.map(row => metric(chosen, row)));

  return (
    <div className="pim-solutions">
      <table>
        <thead>
          <tr>
            <th scope="col">{t.criteria}</th>
            <th scope="col">k</th>
            <th scope="col">{t.value}</th>
          </tr>
        </thead>
        <tbody>
          {criteria.map(key => {
            const best = v.find(row => row.k === picks[key])!;
            return (
              <tr key={key} data-picked={key === chosen}>
                <th scope="row">
                  <button type="button" aria-pressed={key === chosen} onClick={() => setChosen(key)}>
                    {t.rows[key][0]}
                    <span>{t.rows[key][1]}</span>
                  </button>
                </th>
                <td>{best.k}</td>
                <td>{display(key, best)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="pim-explanation">{t.verdict}</p>
      <table aria-live="polite">
        <caption>{t.compare} · {chosen === "silhouette" ? t.silhouetteRow : t.rows[chosen][0]}</caption>
        <thead>
          <tr>
            <th scope="col">k</th>
            <th scope="col">{t.value}</th>
            <th scope="col">ARI</th>
          </tr>
        </thead>
        <tbody>
          {v.map(row => (
            <tr key={row.k} data-picked={row.k === picks[chosen]}>
              <th scope="row">{row.k}</th>
              <td>
                <div className="solution-bar">
                  <span aria-hidden="true"><i style={{ width: metric(chosen, row) / maximum * 100 + "%" }} /></span>
                  {display(chosen, row)}
                </div>
              </td>
              <td>{row.ari === null ? "–" : fmt(locale, row.ari, 3)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="pim-explanation">ARI · {t.ariRow}</p>
    </div>
  );
}
