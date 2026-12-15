"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";

const clock = (timeZone: string) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone,
    hourCycle: "h23",
  });
const places = [
  { name: "joão pessoa", time: clock("America/Fortaleza"), x: 212.65, y: 251.9 },
  { name: "alicante", time: clock("Europe/Madrid"), x: 331.28, y: 136.03 },
];

export function Atlantic() {
  const { locale } = useLocale();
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
      className="atlas"
      aria-label={locale === "en" ? "Local time in both cities" : "Hora local nas duas cidades"}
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
      <svg viewBox="0 0 540 400" fill="none" aria-hidden="true">
        <path className="atlas-callout" d="M212.65 251.9l-78 78H1 M331.28 136.03l65-65H539" />
        <path
          className="atlas-route"
          pathLength="1"
          d="M212.65 251.9 Q221 138 331.28 136.03"
          stroke="currentColor"
          strokeWidth="1.55"
        />
        {places.map(({ name, x, y }) => (
          <g key={name}>
            <circle
              cx={x}
              cy={y}
              r="9"
              stroke="currentColor"
              strokeWidth=".9"
              fill="var(--bg-primary)"
              fillOpacity=".75"
            />
            <circle cx={x} cy={y} r="4" fill="currentColor" />
          </g>
        ))}
      </svg>
      <figcaption>
        {places.map(({ name, time }) => (
          <span className="atlas-place" key={name}>
            <span>{name}</span>
            <time>{now ? time.format(now) : "––:––"}</time>
          </span>
        ))}
      </figcaption>
    </figure>
  );
}
