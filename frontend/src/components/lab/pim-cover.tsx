"use client";

import { useState, type KeyboardEvent } from "react";
import type { Locale } from "@/i18n";
import { scores } from "./pim-scores";

const years = [2018, 2019, 2020, 2021, 2022, 2023];
const series = ["Eletroeletrônico", "Têxtil"].map(name => ({
  mean: scores(name, null).mean("escala"),
  annual: years.map(year => scores(name, year).mean("escala")),
}));

const copy = {
  "pt-BR": {
    heading: "Eficiência de escala", mean: "média", labels: ["Eletroeletrônico", "Têxtil"],
    note: "Os dois atingiram a fronteira técnica nos seis anos. As linhas mostram a eficiência de escala.",
    missing: "sem escore",
  },
  en: {
    heading: "Scale efficiency", mean: "mean", labels: ["Electronics", "Textiles"],
    note: "Both reached the technical frontier every year. The lines show scale efficiency.",
    missing: "no score",
  },
  es: {
    heading: "Eficiencia de escala", mean: "media", labels: ["Electrónica", "Textil"],
    note: "Ambos alcanzaron la frontera técnica cada año. Las líneas muestran la eficiencia de escala.",
    missing: "sin dato",
  },
};

// Do not draw through a missing observation.
function points(values: (number | null)[]) {
  return values.map((value, i) => value === null ? "" :
    (values[i - 1] == null ? "M" : "L") + (30 + i * 60) + " " + (172 - value * 160)).join(" ");
}

export function PimCover({ locale }: { locale: Locale }) {
  const c = copy[locale];
  const [picked, setPicked] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const active = hover ?? picked;
  const percent = new Intl.NumberFormat(locale, { style: "percent", minimumFractionDigits: 1 });
  function move(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: years.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    e.stopPropagation(); // The portfolio also uses the arrow keys to change projects.
    const index = Math.max(0, Math.min(years.length - 1, next));
    setHover(null);
    setPicked(index);
    e.currentTarget.parentElement?.querySelectorAll("button")[index]?.focus();
  }
  return (
    <div className="pim-cover" role="group" aria-label={c.heading}>
      <div className="pc-head">
        <span>{c.heading}</span>
        <button type="button" aria-pressed={active === null} onClick={() => { setPicked(null); setHover(null); }}>
          {c.mean}
        </button>
      </div>
      <div className="pc-values" aria-live="polite" aria-atomic="true">
        <span className="sr">{active === null ? c.mean : years[active]}</span>
        {series.map((row, i) => {
          const value = active === null ? row.mean : row.annual[active];
          return (
            <div key={i}>
              <span>{c.labels[i]}</span>
              <strong>{value === null ? <><span aria-hidden="true">–</span><span className="sr">{c.missing}</span></> : percent.format(value)}</strong>
            </div>
          );
        })}
      </div>
      <div className="pc-plot" onPointerLeave={() => setHover(null)}>
        <div className="pc-axis" aria-hidden="true">
          {[100, 50, 0].map(value => (
            <span key={value} style={{ top: ((172 - value * 1.6) / 184) * 100 + "%" }}>{value}%</span>
          ))}
        </div>
        <svg viewBox="0 0 360 184" preserveAspectRatio="none" aria-hidden="true">
          {[12, 52, 92, 132, 172].map(y => <line key={y} x1={0} x2={360} y1={y} y2={y} />)}
          {series.map(({ annual }, j) => (
            <g key={j}>
              <path d={points(annual)} fill="none" />
              {annual.map((v, i) => v === null ? null : j === 0 ?
                <circle key={i} cx={30 + i * 60} cy={172 - v * 160} r={i === active ? 6.5 : 4} /> :
                <rect key={i} x={30 + i * 60 - (i === active ? 6 : 3.5)} y={172 - v * 160 - (i === active ? 6 : 3.5)}
                  width={i === active ? 12 : 7} height={i === active ? 12 : 7} />)}
            </g>
          ))}
        </svg>
        {years.map((year, i) => (
          <button type="button" key={year} aria-pressed={active === i}
            aria-label={[year, ...series.map((s, j) => c.labels[j] + " " +
              (s.annual[i] === null ? c.missing : percent.format(s.annual[i])))].join(", ")}
            onPointerEnter={e => { if (e.pointerType === "mouse") setHover(i); }}
            onClick={e => { e.currentTarget.focus({ preventScroll: true }); setHover(null); setPicked(i === picked ? null : i); }}
            onKeyDown={e => move(e, i)}>
            {year}
          </button>
        ))}
      </div>
      <p>{c.note}</p>
    </div>
  );
}
