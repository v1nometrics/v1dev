"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";

import { sphere, startOrbit } from "./orbit";

const clock = (timeZone?: string) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
    hourCycle: "h23",
  });
const places = [
  {
    name: "joão pessoa",
    time: clock("America/Fortaleza"),
    lon: -34.863,
    lat: -7.115,
    x: 212.65,
    y: 251.9,
  },
  { name: "alicante", time: clock("Europe/Madrid"), lon: -0.481, lat: 38.345, x: 331.28, y: 136.03 },
];

const labels = {
  en: { you: "you", yours: "your time", caption: "Your local time, João Pessoa and Alicante", same: "Same time as" },
  es: { you: "tú", yours: "tu hora", caption: "Tu hora local, João Pessoa y Alicante", same: "Misma hora que en" },
  "pt-BR": { you: "você", yours: "seu horário", caption: "Seu horário, João Pessoa e Alicante", same: "Mesmo horário de" },
};

function Clock({ value, match }: { value: string; match: boolean }) {
  return (
    <time dateTime={value || undefined} data-match={match}>
      {value.slice(0, 2) || "––"}<span className="clock-colon">:</span>{value.slice(3) || "––"}
    </time>
  );
}

export function Atlantic() {
  const { locale } = useLocale();
  const copy = labels[locale];
  const root = useRef<HTMLElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const [selected, select] = useState<number | null>(null);
  useEffect(() => {
    if (root.current && surface.current)
      return startOrbit(
        root.current,
        surface.current,
        places.map(({ lon, lat }) => sphere((lon * Math.PI) / 180, (lat * Math.PI) / 180)),
      );
  }, []);
  useEffect(() => {
    if (selected === null) return;
    function dismiss(event: PointerEvent) {
      if (!(event.target instanceof Element && event.target.closest(".atlas-place"))) select(null);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [selected]);
  // The header can already be blinking when client navigation mounts the globe.
  useEffect(() => {
    const cursor = document.querySelector(".wordmark .cursor")?.getAnimations()[0];
    const figure = root.current;
    if (!cursor || !figure) return;
    void cursor.ready.then(() => {
      if (cursor.startTime === null || !figure.isConnected) return;
      figure.querySelectorAll(".clock-colon, .pin-you").forEach((colon) => {
        const blink = colon.getAnimations()[0];
        if (blink) blink.startTime = cursor.startTime;
      });
    }).catch(() => {}); // Reduced motion can cancel a pending animation.
  }, []);

  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    function update() {
      clearTimeout(timer);
      if (document.hidden) return;
      setNow(new Date());
      timer = setTimeout(update, 60000 - (Date.now() % 60000));
    }
    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  const local = now ? clock().format(now) : "";
  const times = places.map(({ time }) => now ? time.format(now) : "");
  const match = local ? times.indexOf(local) : -1;
  return (
    <figure
      ref={root}
      className="atlas"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          select(null);
        }
      }}
      aria-label={copy.caption}
    >
      <picture>
        <source
          srcSet="/atlantic-768.avif 768w, /atlantic.avif 1350w"
          sizes="(max-width: 500px) 90vw, (max-width: 740px) 450px, (max-width: 1244px) 42vw, 525px"
        />
        <Image
          className="atlas-plate"
          src="/atlantic.avif"
          alt=""
          width={1350}
          height={1000}
          unoptimized
          loading="eager"
          fetchPriority="high"
        />
      </picture>
      <canvas ref={surface} width={1080} height={800} aria-hidden="true" />
      <svg viewBox="0 0 540 400" fill="none" aria-hidden="true">
        <g className="atlas-sweep" stroke="currentColor" strokeWidth=".65">
          {[0.08, 0.16, 0.26, 0.4, 0.58, 0.8, 1].map((opacity, i) => (
            <path key={i} d="M270 16v-1.6" opacity={opacity} transform={`rotate(${i * 3} 270 200)`} />
          ))}
        </g>
        {match < 0 && <path className="viewer-rule" d="M431 329.9H539" strokeDasharray="2 3" />}
        <path className="atlas-callout" d="M212.65 251.9l-78 78H1 M331.28 136.03l65-65H539" />
        <path
          className="atlas-route"
          pathLength="1"
          d="M212.65 251.9 Q221 138 331.28 136.03"
          stroke="currentColor"
          strokeWidth="1.55"
        />
        <path
          className="atlas-signal"
          d="M6 0L-5 -4L-2 0L-5 4Z"
          paintOrder="stroke"
          strokeLinejoin="round"
          opacity="0"
          fill="currentColor"
          stroke="var(--bg-primary)"
          strokeWidth="1.2"
        />
        {places.map(({ name, x, y }, i) => (
          <g data-pin="" data-you={match === i} key={name} transform={`translate(${x} ${y})`}>
            <circle className="pin-you" r="14" stroke="currentColor" strokeWidth=".9" />
            <circle
              r="9"
              stroke="currentColor"
              strokeWidth=".9"
              fill="var(--bg-primary)"
              fillOpacity=".75"
            />
            <circle r="4" fill="currentColor" />
          </g>
        ))}
      </svg>
      <figcaption>
        {places.map(({ name, lat, lon }, i) => {
          const coords =
            Math.abs(lat).toFixed(3) +
            "°" +
            (lat < 0 ? "S" : "N") +
            " · " +
            Math.abs(lon).toFixed(3) +
            "°" +
            (locale === "en" ? "W" : "O");
          return (
            <div key={name} className="atlas-place" data-active={selected === i}>
              <button
                type="button"
                id={"city-" + i}
                className="pin-hit"
                aria-controls={"coords-" + i}
                aria-expanded={selected === i}
                aria-label={name}
                onBlur={() => select(null)}
                onClick={() => select(selected === i ? null : i)}
              ></button>
              <label htmlFor={"city-" + i} className="city-name">
                {name}
                {match === i && <span className="you-tag"> · {copy.yours}</span>}
              </label>
              <Clock value={times[i]} match={match === i} />
              <span id={"coords-" + i} className="city-coords">
                {coords}
              </span>
            </div>
          );
        })}
        {match < 0 && (
          <div className="atlas-viewer">
            <span className="viewer-name">{copy.you}</span>
            <Clock value={local} match={false} />
          </div>
        )}
        {match >= 0 && (
          <span className="sr-only">
            {copy.same} {places[match].name}
          </span>
        )}
      </figcaption>
    </figure>
  );
}
