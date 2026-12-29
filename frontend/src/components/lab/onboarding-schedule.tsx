"use client";

import { useId, useState } from "react";
import type { Locale } from "@/i18n";
import { photoStatus } from "./onboarding";
import { useDemoReady } from "./use-demo-ready";
import styles from "./onboarding-schedule.module.css";

const labels = {
  "pt-BR": {
    day: "dia simulado", local: "hora local do imóvel", choose: "quando a limpeza terminou?",
    unknown: "sem registro", clean: "fim da limpeza", shoot: "sessão de fotos", gallery: "galeria aprovada",
    missing: "Falta registrar o fim da limpeza. A galeria aprovada não comprova a hora da visita.",
    ready: "A equipe pode registrar a sessão das 13:30. A limpeza terminou às 11:30 do mesmo dia.",
    early: "A sessão das 13:30 veio antes do fim da limpeza. A equipe precisa conferir os horários.",
  },
  en: {
    day: "simulated day", local: "property local time", choose: "when did cleaning end?",
    unknown: "not recorded", clean: "cleaning finished", shoot: "photo shoot", gallery: "gallery approved",
    missing: "The team still needs to record when cleaning ended. Gallery approval can’t confirm the time of the visit.",
    ready: "The team can record the 13:30 shoot. Cleaning finished at 11:30 on the same day.",
    early: "The 13:30 shoot came before cleaning ended. The team needs to check both times.",
  },
  es: {
    day: "día simulado", local: "hora local del inmueble", choose: "¿cuándo terminó la limpieza?",
    unknown: "sin registrar", clean: "fin de la limpieza", shoot: "sesión de fotos", gallery: "galería aprobada",
    missing: "Falta registrar el fin de la limpieza. La galería aprobada no acredita la hora de la visita.",
    ready: "El equipo puede registrar la sesión de las 13:30. La limpieza terminó a las 11:30 del mismo día.",
    early: "La sesión de las 13:30 fue antes de que terminara la limpieza. El equipo debe revisar los horarios.",
  },
};

const options = [null, 11 * 60 + 30, 14 * 60 + 30];
const shoot = 13 * 60 + 30;

function clock(minutes: number) {
  return `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}`;
}

function Room() {
  return (
    <>
      <rect width="180" height="112" fill="#e1d7c6" />
      <path d="M0 85H180V112H0z" fill="#c1a68b" />
      <path d="M0 81H180" stroke="#fffef9" strokeWidth="5" />
      <rect x="14" y="12" width="72" height="52" fill="#acbec6" />
      <circle cx="64" cy="27" r="8" fill="#fffef9" />
      <path d="M14 47L33 27L57 50L69 40L86 52V64H14z" fill="#65756d" />
      <path d="M14 47L39 55L59 46L86 39V64H14z" fill="#404f48" />
      <path d="M14 12H86V64H14zM50 12V64M14 39H86" stroke="#fffef9" strokeWidth="3" fill="none" />
      <path d="M8 67H92" stroke="#624e3d" strokeWidth="2" />
      <path d="M111 0V22" stroke="#272722" />
      <path d="M97 30L105 19H117L125 30z" fill="#526158" />
      <path d="M12 92H103L113 103H1z" fill="#ece3ce" />
      <path d="M17 94H97M12 100H102" stroke="#aa8a6e" strokeDasharray="1 2" />
      <path d="M25 94V84M89 94V84" stroke="#483729" strokeWidth="4" />
      <rect x="23" y="55" width="68" height="30" rx="6" fill="#774434" />
      <path d="M18 72Q18 68 22 68H29L32 78H82L85 68H92Q96 68 96 72V89H18z" fill="#9d6048" />
      <rect x="31" y="73" width="52" height="8" rx="3" fill="#bf7c5c" />
      <path d="M36 58L53 62L50 76L32 72z" fill="#eee3c5" />
    </>
  );
}

function Scene({ event }: { event: "clean" | "shoot" | "gallery" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 180 112">
      {event === "gallery" ? (
        <>
          <rect width="180" height="112" fill="#68766f" />
          <g transform="rotate(-7 90 56)" stroke="#adab9e">
            <rect x="26" y="15" width="128" height="82" fill="#eeeae0" />
            <rect x="26" y="15" width="128" height="82" fill="#fffef9" transform="rotate(10 90 56)" />
          </g>
          <g transform="translate(31 18) scale(.66)"><Room /></g>
          <circle cx="148" cy="86" r="16" fill="#232723" stroke="#fffef9" strokeWidth="2" />
          <path d="M140 86l5 5 10-11" stroke="#fffef9" strokeWidth="3" fill="none" />
        </>
      ) : (
        <>
          <Room />
          {event === "clean" ? (
            <g stroke="#313731" fill="none">
              <path d="M156 13L121 93" strokeWidth="4" />
              <path d="M108 90H134L140 103H102z" fill="#e5cda6" />
              <path d="M108 90H134" strokeWidth="5" />
              <path d="M111 96L109 103M117 96L116 103M123 96V103M129 96L131 103" />
              <path d="M135 73H169L164 99H140z" fill="#566962" />
              <path d="M138 73C138 49 166 49 166 73" strokeWidth="2" />
              <path d="M133 74H171" strokeWidth="4" />
              <path d="M140 73H151V87H140z" fill="#fffef9" stroke="none" />
            </g>
          ) : (
            <g stroke="#222725" fill="#222725">
              <path d="M136 52L111 103M136 52L161 103M136 52V96" strokeWidth="3.5" />
              <path d="M108 32H123L128 25H144L149 32H162V59H108z" />
              <path d="M112 37H120" stroke="#fffef9" strokeWidth="2" />
              <circle cx="136" cy="45" r="14" stroke="#fffef9" />
              <circle cx="136" cy="45" r="10" fill="#566962" />
              <circle cx="132" cy="42" r="3" fill="#fffef9" stroke="none" />
            </g>
          )}
        </>
      )}
    </svg>
  );
}

export function OnboardingSchedule({ locale }: { locale: Locale }) {
  const ready = useDemoReady();
  const t = labels[locale];
  const group = useId();
  const [clean, setClean] = useState<number | null>(null);
  const status = photoStatus(clean, shoot);
  const times = { clean, shoot, gallery: 16 * 60 };
  const events = status === "early" ? ["shoot", "clean", "gallery"] as const : ["clean", "shoot", "gallery"] as const;

  return (
    <figure id="demo" tabIndex={-1} aria-busy={!ready} data-onboarding="" className={styles.figure}>
      <figcaption className={styles.caption}>
        <span>{t.day}</span>
        <span>{t.local}</span>
      </figcaption>
      <div role="radiogroup" aria-labelledby={group} className={styles.controls}>
        <span id={group}>{t.choose}</span>
        {options.map(minutes => (
          <label key={minutes ?? "missing"}>
            <input type="radio" disabled={!ready} name={group} value={minutes === null ? "missing" : clock(minutes)}
              checked={clean === minutes} onChange={() => setClean(minutes)} />
            {minutes === null ? t.unknown : clock(minutes)}
          </label>
        ))}
      </div>
      <div className={styles.timeline}>
        {events.map(event => {
          const time = times[event];
          return (
            <div key={event} data-event={event} className={styles.event}>
              <Scene event={event} />
              <span className={styles.point} aria-hidden="true" />
              {time === null ? <span className={styles.unknown}>{t.unknown}</span>
                : <time dateTime={clock(time)}>{clock(time)}</time>}
              <span>{t[event]}</span>
            </div>
          );
        })}
      </div>
      <div role="status" data-photo-status={status} className={styles.outcome}>{t[status]}</div>
    </figure>
  );
}
