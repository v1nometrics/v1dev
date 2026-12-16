"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";

import { sphere, startOrbit } from "./orbit";

const clock = (timeZone: string) =>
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

export function Atlantic() {
  const { locale } = useLocale();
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

  return (
    <figure
      ref={root}
      className="atlas"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          select(null);
        }
      }}
      aria-label={locale === "es" ? "Hora local en ambas ciudades" : locale === "en" ? "Local time in both cities" : "Hora local nas duas cidades"}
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
        <path className="atlas-callout" d="M212.65 251.9l-78 78H1 M331.28 136.03l65-65H539" />
        <path
          className="atlas-route"
          pathLength="1"
          d="M212.65 251.9 Q221 138 331.28 136.03"
          stroke="currentColor"
          strokeWidth="1.55"
        />
        <circle
          className="atlas-signal"
          r="3"
          opacity="0"
          fill="currentColor"
          stroke="var(--bg-primary)"
          strokeWidth="1.2"
        />
        {places.map(({ name, x, y }) => (
          <g data-pin="" key={name} transform={`translate(${x} ${y})`}>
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
        {places.map(({ name, time, lat, lon }, i) => {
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
              </label>
              <time>{now ? time.format(now) : "––:––"}</time>
              <span id={"coords-" + i} className="city-coords">
                {coords}
              </span>
            </div>
          );
        })}
      </figcaption>
    </figure>
  );
}
