"use client";

import { useState } from "react";
import type { Locale } from "@/i18n";
import styles from "./report-snapshots.module.css";

// Illustrative daily net gains on the same platform. No campaign records.
const gains = [
  [100, 100, 100, 100, 100, 100, 100],
  [410, 140, 60, 40, 25, 15, 10],
  [10, 15, 25, 40, 60, 140, 410],
];
const weekly = gains.map(row => row.reduce((a, b) => a + b));
const peak = Math.max(...gains.flat());
const labels = {
  "pt-BR": {
    title: "saldo diário de seguidores", sample: "simulação", total: "na semana", each: "por perfil na semana",
    profiles: ["candidato", "aliado", "adversário"], days: ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"],
    hint: "selecione um dia para comparar os três perfis",
  },
  en: {
    title: "daily net follower growth", sample: "simulation", total: "week total", each: "per account this week",
    profiles: ["candidate", "ally", "opponent"], days: ["mon", "tue", "wed", "thu", "fri", "sat", "sun"],
    hint: "select a day to compare all three accounts",
  },
  es: {
    title: "saldo diario de seguidores", sample: "simulación", total: "semana", each: "por perfil en la semana",
    profiles: ["candidato", "aliado", "adversario"], days: ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"],
    hint: "elige un día para comparar los tres perfiles",
  },
};

export function ReportSnapshots({ locale }: { locale: Locale }) {
  const [day, setDay] = useState(6);
  const t = labels[locale];
  return (
    <figure className={styles.figure}>
      <figcaption className={styles.caption}><span>{t.title}</span><span>{t.sample}</span></figcaption>
      <div className={styles.chart} role="group" aria-label={t.hint}>
        <div className={styles.labels}>
          {t.profiles.map((profile, i) => <div key={profile}>{profile}<b>+{gains[i][day]}</b></div>)}
        </div>
        {t.days.map((name, d) => (
          <button key={name} type="button" aria-pressed={d === day} onClick={() => setDay(d)}
            onKeyDown={(event) => {
              if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
              event.preventDefault();
              event.stopPropagation();
              const next = (d + (event.key === "ArrowRight" ? 1 : -1) + t.days.length) % t.days.length;
              event.currentTarget.parentElement?.querySelectorAll("button")[next]?.focus();
              setDay(next);
            }}
            aria-label={[name, ...t.profiles.map((p, i) => p + " +" + gains[i][d])].join(", ")}>
            <span>{name}</span>
            {gains.map((row, i) => (
              <span className={styles.cell} key={i}>
                <span style={{ height: row[d] / peak * 100 + "%" }} />
              </span>
            ))}
          </button>
        ))}
        <div className={styles.totals}>
          <span>{t.total}</span>
          {weekly.map((total, i) => <div key={i}>+{total}</div>)}
        </div>
      </div>
      <div className={styles.compact}>+{weekly[0]} {t.each}</div>
      <div className={styles.hint}>{t.hint}</div>
    </figure>
  );
}
