"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import type { Locale } from "@/i18n";

/**
 * A browser study of timbr's notch: the same five states and timings as the app
 * (docs/05-design-system). It never touches audio.
 */

type State = "rest" | "compact" | "peek" | "expanded" | "hud";

const copy = {
  es: {
    states: {rest: "reposo", compact: "compacto", peek: "vista previa", expanded: "mezclador", hud: "volumen"},
    apps: ["música", "navegador", "llamada"], master: "general", open: "abrir el mezclador",
    mute: "silenciar", pick: "estados del notch", hint: "pasa el cursor para ver, pulsa para abrir y esc para cerrar.",
    note: "demo en html. no captura ni modifica el audio del ordenador.",
  },
  "pt-BR": {
    states: { rest: "repouso", compact: "compacto", peek: "espiada", expanded: "mixer", hud: "volume" },
    apps: ["música", "navegador", "chamada"],
    master: "geral",
    open: "abrir o mixer",
    mute: "silenciar",
    pick: "estados do notch",
    hint: "passe o mouse para espiar, clique para abrir, esc fecha.",
    note: "demonstração em html. não captura nem altera o áudio do seu computador.",
  },
  en: {
    states: { rest: "resting", compact: "compact", peek: "peek", expanded: "mixer", hud: "volume" },
    apps: ["music", "browser", "call"],
    master: "master",
    open: "open the mixer",
    mute: "mute",
    pick: "notch states",
    hint: "hover to peek, click to open, esc closes.",
    note: "an html demonstration. it does not capture or change your computer's audio.",
  },
};

function decibels(volume: number, locale: Locale) {
  if (volume === 0) return "−∞ dB";
  const db = 20 * Math.log10(volume / 100);
  const text = Math.abs(db).toLocaleString(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (db > 0.05 ? "+" : db < -0.05 ? "−" : "") + text + " dB";
}

/** The app's five-bar symmetric mark; it settles into dots when nothing sounds. */
function Meter({ on }: { on: boolean }) {
  return (
    <span className="tn-meter" data-on={on || undefined} aria-hidden="true">
      {[4, 7.4, 10.8, 7.4, 4].map((h, i) => (
        <i key={i} style={{ "--h": h + "px", "--i": i } as CSSProperties} />
      ))}
    </span>
  );
}

function Fader({ label, value, max = 200, onChange }: { label: string; value: number; max?: number; onChange: (v: number) => void }) {
  return (
    <input
      type="range"
      min={0}
      max={max}
      value={value}
      aria-label={label}
      aria-valuetext={value + "%"}
      style={{ "--fill": (value / max) * 100 + "%" } as CSSProperties}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  );
}

export function TimbrNotch({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [state, setState] = useState<State>("compact");
  const [pop, setPop] = useState(false);
  const [volumes, setVolumes] = useState([50, 100, 80]);
  const [muted, setMuted] = useState([false, false, false]);
  const [master, setMaster] = useState(64);
  const timer = useRef(0);
  const island = useRef<HTMLDivElement>(null);

  const later = (next: State, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setState(next), ms);
  };
  const go = (next: State) => {
    window.clearTimeout(timer.current);
    setPop(false);
    setState(next);
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (state !== "expanded") return;
    const outside = (e: globalThis.PointerEvent) => {
      const target = e.target as HTMLElement;
      if (!island.current?.contains(target) && !target.closest(".tn-states")) setState("compact");
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [state]);

  const enter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    if (state === "compact" || state === "rest") {
      setPop(true);
      later("peek", 150);
    }
  };
  const leave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.clearTimeout(timer.current);
    setPop(false);
    if (state === "peek") later("compact", 260);
    if (state === "expanded") later("compact", 700);
  };
  const keys = (e: KeyboardEvent) => {
    if (e.key === "Escape") go("compact");
  };

  const sounding = state !== "rest" && muted.some((m, i) => !m && volumes[i] > 0) && master > 0;
  const set = <T,>(list: T[], i: number, v: T) => list.map((x, j) => (j === i ? v : x));

  const row = (i: number) => (
    <div className="tn-row" key={i}>
      <span className="tn-name">{t.apps[i]}</span>
      <Fader
        label={t.apps[i]}
        value={muted[i] ? 0 : volumes[i]}
        onChange={(v) => {
          setVolumes(set(volumes, i, v));
          setMuted(set(muted, i, false));
        }}
      />
      <output>{decibels(muted[i] ? 0 : volumes[i], locale)}</output>
      <button
        type="button"
        className="tn-mute"
        aria-pressed={muted[i]}
        aria-label={t.mute + " " + t.apps[i]}
        onClick={() => setMuted(set(muted, i, !muted[i]))}
      >
        {muted[i] ? "×" : "♪"}
      </button>
    </div>
  );

  return (
    <figure className="tn">
      <div className="tn-screen">
        <div className="tn-menubar" aria-hidden="true">
          <span>timbr</span>
          <span>9:41</span>
        </div>
        <div
          ref={island}
          className="tn-island"
          data-state={state}
          data-pop={pop || undefined}
          onPointerEnter={enter}
          onPointerLeave={leave}
          onKeyDown={keys}
        >
          {(state === "rest" || state === "compact") && (
            <button type="button" className="tn-closed" aria-label={t.open} onClick={() => go("expanded")}>
              {state === "compact" && (
                <>
                  <span className="tn-eye" aria-hidden="true" />
                  <Meter on={sounding} />
                </>
              )}
            </button>
          )}
          {state === "hud" && (
            <div className="tn-body tn-hud" key="hud">
              <div className="tn-wings">
                <Meter on={master > 0} />
                <output>{master}%</output>
              </div>
              <Fader label={t.master} value={master} max={100} onChange={setMaster} />
            </div>
          )}
          {state === "peek" && (
            <div className="tn-body" key="peek">
              <div className="tn-wings">
                <span>
                  <span className="tn-eye" aria-hidden="true" /> {t.apps[0]}
                </span>
                <button type="button" onClick={() => go("expanded")}>
                  {t.open} ↓
                </button>
              </div>
              {row(0)}
            </div>
          )}
          {state === "expanded" && (
            <div className="tn-body" key="expanded">
              <div className="tn-wings">
                <span>
                  <span className="tn-eye" aria-hidden="true" /> {t.master}
                </span>
                <span>
                  {master}% <Meter on={sounding} />
                </span>
              </div>
              <div className="tn-master">
                <Fader label={t.master} value={master} max={100} onChange={setMaster} />
              </div>
              {[0, 1, 2].map(row)}
            </div>
          )}
        </div>
      </div>
      <figcaption>
        <div className="tn-states" role="group" aria-label={t.pick}>
          {(Object.keys(t.states) as State[]).map((s) => (
            <button key={s} type="button" aria-pressed={state === s} onClick={() => go(s)}>
              {t.states[s]}
            </button>
          ))}
        </div>
        <p>
          {t.hint} {t.note}
        </p>
      </figcaption>
    </figure>
  );
}
