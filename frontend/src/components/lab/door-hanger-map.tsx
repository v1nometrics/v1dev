"use client";

import { useId, useRef, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/i18n";
import { people, receipts, replay, stops, type Receipt } from "./door-hangers";
import { useDemoReady } from "./use-demo-ready";
import styles from "./door-hanger-map.module.css";

const labels = {
  "pt-BR": {
    sample: "rota simulada", daily: "totais do dia", filter: "filtrar por pessoa",
    entry: "registro", entries: "registros", pin: "ponto", pins: "pontos",
    all: "equipe", map: "pontos no mapa", receipt: "recibo", send: "reenviar", empty: "sem registros neste dia",
    search: "buscar recibo", clear: "limpar", noMatch: "nenhum recibo encontrado",
    reset: "tente outro número ou limpe a busca.", showTeam: "selecione equipe para buscar entre todos os recibos.",
    hint: "abra o ponto com o número 2 para ver as duas fotos ilustradas.",
    try: "reenvie uma das fotos e confira o total do dia.",
    result: (id: string, n: number, total: number) => `recibo ${id} · ${n} envios da mesma foto · total do dia mantido em ${total}`,
  },
  en: {
    sample: "simulated route", daily: "daily totals", filter: "filter by person",
    entry: "record", entries: "records", pin: "pin", pins: "pins",
    all: "team", map: "map pins", receipt: "receipt", send: "resend", empty: "no records for this day",
    search: "find receipt", clear: "clear", noMatch: "no matching receipt",
    reset: "try another number or clear the search.", showTeam: "select team to search everyone’s receipts.",
    hint: "open the pin marked 2 to see both illustrated photos.",
    try: "resend a photo and check the day’s total.",
    result: (id: string, n: number, total: number) => `receipt ${id} · same photo sent ${n} times · daily total still ${total}`,
  },
  es: {
    sample: "recorrido simulado", daily: "totales del día", filter: "filtrar por persona",
    entry: "registro", entries: "registros", pin: "punto", pins: "puntos",
    all: "equipo", map: "puntos del mapa", receipt: "recibo", send: "reenviar", empty: "sin registros ese día",
    search: "buscar recibo", clear: "borrar", noMatch: "no se ha encontrado el recibo",
    reset: "prueba con otro número o borra la búsqueda.", showTeam: "elige equipo para buscar entre todos los recibos.",
    hint: "abre el punto marcado con un 2 para ver las dos fotos ilustradas.",
    try: "vuelve a enviar una foto y comprueba el total del día.",
    result: (id: string, n: number, total: number) => `recibo ${id} · ${n} envíos de la misma foto · el total del día sigue en ${total}`,
  },
};

function Neighborhood() {
  const block = useId();
  return (
    <svg aria-hidden="true" viewBox="0 0 500 310" className={styles.streets}>
      <defs>
        <pattern id={block} width="122" height="90" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
          <g stroke="currentColor" strokeWidth=".55">
            <rect x="3" y="3" width="109" height="77" rx="4" fill="none" />
            <path d="M5 41H110M32 5V78M59 5V78M86 5V78" strokeDasharray="1 2" />
            <g fill="currentColor" stroke="none">
              <path d="M11 12h13v20h-7v-4h-6zM38 14h16v13H38zM65 11h15v18H65zM91 13h16v12h-5v7H91z" />
              <path d="M9 55h17v16H9zM36 58h9v-7h7v19H36zM66 54h13v17H66zM91 56h17v14H91z" />
            </g>
            <circle cx="41" cy="33" r="3" fill="none" />
            <circle cx="98" cy="49" r="3.5" fill="none" />
          </g>
        </pattern>
      </defs>
      <rect width="500" height="310" fill={`url(#${block})`} />
      <path d="M-20 72Q55 62 103 132T207 221Q274 247 305 329" fill="none" stroke="var(--mat)" strokeWidth="17" />
      <path d="M-20 72Q55 62 103 132T207 221Q274 247 305 329" fill="none" stroke="currentColor" strokeDasharray="5 6" />
    </svg>
  );
}

// Each illustration stands in for a different camera capture.
function Door({ id }: { id: string }) {
  const n = Number(id);
  const wood = ["#594738", "#655049", "#374741", "#505463", "#8a6743"][n % 5];
  return (
    <svg viewBox="0 0 120 90" aria-hidden="true" className={styles.door}>
      <rect width="120" height="90" fill={wood} />
      <g fill="none" stroke="#f4efdf" opacity=".42">
        <path d="M7 0V90M10 0V90M108 0V90M111 0V90" />
        {n % 2 ? <path d="M20 0V40H66V0M20 90V49H66V90M24 0V36H62V0M24 90V53H62V90" />
          : <path d="M21 0V90M40 0V90M59 0V90M78 0V90M97 0V90" />}
      </g>
      <g transform={`rotate(${n % 2 ? -7 : 6} 83 26)`}>
        <rect x="66" y="10" width="34" height="69" fill="#faf6e9" />
        <path d="M70 45H96M70 71H96" stroke="#19191b" />
        <text x="83" y="64" fill="#19191b" fontSize="16" fontFamily="var(--mono)" textAnchor="middle">{id}</text>
      </g>
      <circle cx="83" cy="26" r="11" fill="#29251f" />
      <circle cx="83" cy="26" r="8" fill="#c4b598" />
      <path d="M78 26a5 5 0 0 1 5-5" fill="none" stroke="white" />
    </svg>
  );
}

// Keep the site's previous/next project shortcuts out of the two button groups.
function move(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  event.stopPropagation();
  const buttons = Array.from(event.currentTarget.querySelectorAll("button"));
  const at = buttons.indexOf(event.target as HTMLButtonElement);
  const next = buttons[(at + (event.key === "ArrowRight" ? 1 : -1) + buttons.length) % buttons.length];
  next.focus();
  next.click();
}

export function DoorHangerMap({ locale }: { locale: Locale }) {
  const ready = useDemoReady();
  const t = labels[locale];
  const search = useRef<HTMLInputElement>(null);
  const [rows, setRows] = useState(receipts);
  const [person, setPerson] = useState<Receipt["person"] | "all">("all");
  const [query, setQuery] = useState("");
  const [point, setPoint] = useState(0);
  const [retries, setRetries] = useState<Record<string, number>>({});
  const [last, setLast] = useState("");
  const pins = stops(rows, person, query);
  const visible = pins.flat().length;
  const selected = pins[point] ?? [];
  const empty = query.trim() ? t.noMatch : t.empty;
  const canShowTeam = !visible && person !== "all" && stops(rows, "all", query).length > 0;

  function choose(index: number) {
    setPoint(index);
    setLast("");
  }

  function findReceipt(value: string) {
    setQuery(value);
    choose(0);
  }

  function clearSearch() {
    findReceipt("");
    search.current?.focus();
  }

  function resend(row: Receipt) {
    setRows(current => replay(current, row));
    setRetries(counts => ({ ...counts, [row.id]: (counts[row.id] ?? 0) + 1 }));
    setLast(row.id);
  }

  return (
    <figure id="demo" tabIndex={-1} aria-busy={!ready} data-door-hangers="" className={styles.figure}>
      <figcaption className={styles.caption}>
        <span>{t.sample}</span>
        <span>{t.daily}</span>
      </figcaption>
      <div role="group" aria-label={t.filter} className={styles.filters} onKeyDown={move}>
        {(["all", ...people] as const).map(name => (
          <button type="button" disabled={!ready} key={name} data-person={name} aria-pressed={name === person}
            onClick={() => { setPerson(name); choose(0); }}>
            {name === "all" ? t.all : name}
            <b>{name === "all" ? rows.length : rows.filter(row => row.person === name).length}</b>
          </button>
        ))}
      </div>
      <div className={styles.lookup}>
        <label>
          {t.search}
          <input type="search" disabled={!ready} inputMode="numeric" autoComplete="off" placeholder="01–10"
            ref={search} data-receipt-search="" value={query} onChange={event => findReceipt(event.target.value)}
            onKeyDown={event => {
              if (event.key === "Escape" && query) {
                event.preventDefault();
                clearSearch();
              }
            }} />
        </label>
        <button type="button" disabled={!ready || !query} tabIndex={0} data-clear-search="" onClick={clearSearch}>
          {t.clear}
        </button>
        <span data-visible="" aria-live="polite" aria-atomic="true">
          {visible} {visible === 1 ? t.entry : t.entries} · {pins.length} {pins.length === 1 ? t.pin : t.pins}
        </span>
      </div>
      <div className={styles.layout}>
        <div className={styles.map} role="group" aria-label={t.map} onKeyDown={move}>
          <Neighborhood />
          {pins.map((group, i) => {
            const { x, y } = group[0];
            const ids = group.map(row => row.id).join(" ");
            const names = group.map(row => `${t.receipt} ${row.id}, ${row.person}`).join(" · ");
            return (
              <button type="button" disabled={!ready} key={ids} className={styles.pin} data-stop={ids}
                aria-label={group.length > 1 ? `${group.length} ${t.entries} · ${names}` : names}
                aria-pressed={point === i} onClick={() => choose(i)}
                style={{ left: x / 5 + "%", top: y / 3.1 + "%" }}>
                <span aria-hidden="true">{group.length > 1 ? group.length : null}</span>
              </button>
            );
          })}
          {!pins.length && (
            <span className={styles.empty} data-no-matches="">
              {person === "all" ? t.all : person} · {empty}
            </span>
          )}
        </div>
        <div className={styles.details} aria-live="polite">
          {selected.map(row => (
            <div key={row.id} data-receipt={row.id} className={styles.entry}>
              <Door id={row.id} />
              <div>
                <span>{t.receipt} {row.id}</span>
                <b>{row.person} · {row.time}</b>
                <button type="button" disabled={!ready} tabIndex={0} aria-label={`${t.send} ${row.id}`} onClick={() => resend(row)}>
                  <span aria-hidden="true">↻ </span>{t.send}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div role="status" className={styles.hint}>
        {last ? t.result(last, retries[last] + 1, rows.length)
          : !pins.length ? <><span className="sr">{empty}. </span>{canShowTeam ? t.showTeam : t.reset}</>
            : pins.some(group => group.length > 1) && selected.length === 1 ? t.hint : t.try}
      </div>
    </figure>
  );
}
