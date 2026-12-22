"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n";
import { ProjectMark } from "@/components/identity/project-mark";
import { copyFor } from "../copy";
import { mountPrint, type ArtKind, type MountedPrint } from "../client/painters";

const reportLegend = {
  "pt-BR": ["relatórios enviados", "1 folha = 1 relatório", "todos os dias, sem pausa"],
  en: ["reports sent", "1 sheet = 1 report", "every day, without a break"],
  es: ["informes enviados", "1 hoja = 1 informe", "cada día, sin interrupción"],
};

type LivingPrintProps = {
  id?: string;
  art: ArtKind;
  alt: string;
  locale: Locale;
  backSlug?: string;
  backPhoto?: string;
  backAlt?: string;
  caption?: ReactNode;
  front?: ReactNode;
  captionRest?: string;
  clocks?: boolean;
  href?: string;
  autoPlay?: boolean;
  flippable?: boolean;
};

export function LivingPrint({
  id,
  art,
  alt,
  locale,
  backSlug,
  backPhoto,
  backAlt,
  caption,
  front,
  captionRest,
  clocks,
  href,
  autoPlay = false,
  flippable = true,
}: LivingPrintProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const printRef = useRef<MountedPrint | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [hoverNote, setHoverNote] = useState<string | null>(null);
  const c = copyFor(locale);
  const note = hoverNote ?? captionRest ?? "";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const mounted = mountPrint(canvas, art);
    printRef.current = mounted;
    if (mounted && autoPlay) mounted.play(art === "manaus" ? 6000 : art === "coleta" ? 4600 : undefined);
    return () => {
      mounted?.off();
      printRef.current = null;
    };
  }, [art, autoPlay]);

  function toggleFlip() {
    if (!flippable || href) return;
    setFlipped((prev) => {
      const next = !prev;
      const say = document.getElementById("say");
      if (say) {
        say.textContent =
          id === "atlas"
            ? next
              ? c.ui.portraitWord
              : c.ui.globeWord
            : next
              ? c.ui.miniature
              : c.ui.picture;
      }
      return next;
    });
  }

  function onPointerMove() {
    if (art !== "manaus" || !captionRest) return;
    requestAnimationFrame(() => {
      const name = printRef.current?.s.near?.name?.toLowerCase();
      setHoverNote(name || null);
    });
  }

  function onPointerLeave() {
    if (art !== "manaus" || !captionRest) return;
    setHoverNote(null);
  }

  const cardInner = (
    <div
      className="card"
      data-morph=""
      onClick={flippable && !href && !front ? toggleFlip : undefined}
    >
      <div className="face" inert={flipped} aria-hidden={flipped ? "true" : "false"}>
        {art === "relatorios" && (
          <div className="report-key" aria-hidden="true">
            <div><b>679</b> {reportLegend[locale][0]}</div>
            <div><i />{reportLegend[locale][1]}</div>
          </div>
        )}
        {front ?? <canvas ref={canvasRef} width={960} height={1200} data-art={art} role="img" aria-label={alt} />}
      </div>
      {(backSlug || backPhoto) && (
        <div className="face back" aria-hidden={flipped ? "false" : "true"}>
          {backPhoto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={backPhoto} alt={backAlt ?? c.ui.portrait} width={640} height={800} />
          ) : backSlug ? (
            <div className="plate">
              <ProjectMark slug={backSlug} />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );

  return (
    <figure
      className="print"
      id={id}
      data-flipped={flipped ? "" : undefined}
      onPointerMove={art === "manaus" && !front ? onPointerMove : undefined}
      onPointerLeave={art === "manaus" && !front ? onPointerLeave : undefined}
    >
      {href ? (
        <Link href={href} tabIndex={-1} aria-hidden="true">
          {cardInner}
        </Link>
      ) : (
        cardInner
      )}
      {flippable && !href && (
        <figcaption>
          {art === "relatorios" ? (
            <span className="report-period">{reportLegend[locale][2]}<br />237 {locale === "en" ? "days" : locale === "es" ? "días" : "dias"} · 03.03–25.10.2026</span>
          ) : clocks ? (
            <span data-clocks="" />
          ) : captionRest !== undefined ? (
            <span data-note="" data-rest={captionRest}>
              {note}
            </span>
          ) : (
            <span>{caption}</span>
          )}
          <button type="button" className="turn" onClick={toggleFlip}>
            {c.ui.turn} ↻
          </button>
        </figcaption>
      )}
    </figure>
  );
}
