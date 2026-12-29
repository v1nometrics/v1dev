"use client";

import { useId, useState, type KeyboardEvent } from "react";
import type { Locale } from "@/i18n";
import { inventory, type Rating } from "./outreach";
import { useDemoReady } from "./use-demo-ready";
import styles from "./outreach-inventory.module.css";

const labels = {
  "pt-BR": {
    source: "6 mercados dos EUA", research: "anúncios", sheet: "imóveis na planilha",
    found: "encontrados", screened: "analisados", photos: "com fotos analisadas", date: "29 dez 2026",
    filter: "filtrar por nota do anúncio", all: "todas as notas", priority: "até 4,8",
    homes: "imóveis", verified: "verificados", likely: "prováveis", pending: "por confirmar",
  },
  en: {
    source: "6 US markets", research: "listings", sheet: "homes in the spreadsheet",
    found: "found", screened: "screened", photos: "with photos reviewed", date: "Dec 29, 2026",
    filter: "filter by listing rating", all: "all ratings", priority: "4.8 or lower",
    homes: "homes", verified: "verified", likely: "likely matches", pending: "still unconfirmed",
  },
  es: {
    source: "6 mercados de EE. UU.", research: "anuncios", sheet: "inmuebles en la hoja",
    found: "encontrados", screened: "analizados", photos: "con fotos revisadas", date: "29 dic 2026",
    filter: "filtrar por valoración del anuncio", all: "todas las notas", priority: "hasta 4,8",
    homes: "inmuebles", verified: "verificados", likely: "probables", pending: "por confirmar",
  },
};

// Keep the site's previous/next project shortcuts outside this two-button filter.
function switchRating(event: KeyboardEvent<HTMLDivElement>) {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  event.preventDefault();
  event.stopPropagation();
  const [all, priority] = event.currentTarget.querySelectorAll("button");
  const next = event.target === all ? priority : all;
  next.focus();
  next.click();
}

export function OutreachInventory({ locale }: { locale: Locale }) {
  const ready = useDemoReady();
  const pattern = useId();
  const t = labels[locale];
  const [rating, setRating] = useState<Rating>("all");
  const { listings, verified, likely, total } = inventory(rating);
  const number = new Intl.NumberFormat(locale, { useGrouping: "always" });
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 });

  return (
    <figure id="demo" tabIndex={-1} aria-busy={!ready} data-outreach="" className={styles.figure}>
      <figcaption className={styles.caption}>
        <span>{t.source}</span>
        <time dateTime="2026-12-29">{t.date}</time>
      </figcaption>
      <div role="group" aria-label={t.filter} className={styles.filters} onKeyDown={switchRating}>
        {(["all", "priority"] as const).map(value => (
          <button key={value} type="button" disabled={!ready} data-rating={value} aria-pressed={value === rating}
            onClick={() => setRating(value)}>
            {t[value]}
          </button>
        ))}
      </div>
      <div role="status" aria-atomic="true">
        <div className={styles.cut}>
          <span>{t.research}</span>
          <time dateTime="2026-12-29T15:00:00Z">15:00 UTC</time>
        </div>
        <dl className={styles.listings}>
          {(["found", "screened", "photos"] as const).map(key => (
            <div key={key}>
              <dt>{t[key]}</dt>
              <dd data-listings={key}>{number.format(listings[key])}</dd>
            </div>
          ))}
        </dl>
        <div className={styles.cut}>
          <span>{t.sheet}</span>
          <time dateTime="2026-12-29T13:16:00Z">13:16 UTC</time>
        </div>
        <div className={styles.summary}>
          <span><b data-total={total}>{number.format(total)}</b> {t.homes}</span>
          <span>{percent.format(likely / total)} {t.pending}</span>
        </div>
        <svg aria-hidden="true" className={styles.bar} width="100%" height="48">
          <defs>
            <pattern id={pattern} patternUnits="userSpaceOnUse" width="6" height="6">
              <circle cx="3" cy="3" r="1.5" fill="currentColor" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pattern})`} />
          <rect width={`${100 * verified / total}%`} height="100%" fill="currentColor" />
        </svg>
        <div className={styles.breakdown}>
          <span><b data-verified={verified}>{number.format(verified)}</b> {t.verified}</span>
          <span><b data-likely={likely}>{number.format(likely)}</b> {t.likely}</span>
        </div>
      </div>
    </figure>
  );
}
