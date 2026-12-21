"use client";

import { useEffect, useRef, useState } from "react";
import type { Locale } from "@/i18n";

const copy = {
  es: {
    form: "formar grupos", scatter: "dispersar",
    note: "simulación con 640 puntos sintéticos. los puntos forman grupos densos y los que quedan fuera representan ruido. mueve el cursor o toca la figura para separarlos.",
    label: "puntos que forman cuatro grupos densos con ruido alrededor",
  },
  "pt-BR": {
    form: "formar os grupos",
    scatter: "espalhar",
    note: "ilustração com 640 pontos sintéticos, não são comentários. Os grupos densos se formam; o que não pertence a nenhum fica solto. Passe o cursor ou toque para perturbar.",
    label: "Pontos espalhados que se juntam em quatro grupos densos, com ruído fora deles",
  },
  en: {
    form: "form the groups",
    scatter: "scatter",
    note: "illustration with 640 synthetic points, not comments. Dense groups form; whatever belongs to none stays loose. Move the cursor or tap to disturb it.",
    label: "Scattered points gathering into four dense groups, with noise left outside",
  },
} as const;

const noise = (i: number, salt: number) => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

// x, y, radius x, radius y (fractions of the frame) and share of the points.
const groups = [
  [0.2, 0.34, 0.13, 0.22, 0.3],
  [0.47, 0.7, 0.15, 0.2, 0.26],
  [0.66, 0.28, 0.1, 0.18, 0.18],
  [0.84, 0.66, 0.1, 0.2, 0.14],
];

const points = Array.from({ length: 640 }, (_, i) => {
  let pick = noise(i, 1);
  const group = groups.findIndex((g) => (pick -= g[4]) < 0);
  const free: [number, number] = [0.02 + noise(i, 2) * 0.96, 0.03 + noise(i, 3) * 0.94];
  if (group < 0) return { free, home: free, group, i };
  // Gaussian-like radius keeps the core thick and the rim sparse.
  const radius = Math.sqrt(-2 * Math.log(1 - noise(i, 4) * 0.98)) * 0.42;
  const angle = noise(i, 5) * Math.PI * 2;
  const [x, y, rx, ry] = groups[group];
  const home: [number, number] = [x + Math.cos(angle) * radius * rx, y + Math.sin(angle) * radius * ry];
  return { free, home, group, i };
});

/** Points forming and dissolving groups on a canvas; loops only while visible. */
export function ClusterStudy({ locale = "pt-BR" }: { locale?: Locale }) {
  const t = copy[locale];
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef(0);
  const touched = useRef(false);
  const [formed, setFormed] = useState(false);

  const set = (value: boolean) => {
    target.current = value ? 1 : 0;
    setFormed(value);
  };

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let last = 0;
    let since = 0;
    let mix = target.current;
    let settled = false;
    const pointer = { x: -999, y: -999 };
    const push = points.map(() => [0, 0]);

    const draw = (now: number) => {
      const dt = Math.min(48, now - (last || now));
      last = now;
      since += dt;
      // Reduced motion: show the formed groups, still.
      if (calm.matches && !settled) {
        settled = true;
        target.current = 1;
        setFormed(true);
      }
      // Left alone, it keeps forming and dissolving.
      if (!calm.matches && !touched.current && since > (target.current ? 4200 : 2400)) {
        target.current = target.current ? 0 : 1;
        setFormed(target.current === 1);
        since = 0;
      }
      mix = calm.matches ? target.current : mix + (target.current - mix) * (1 - Math.exp(-dt / 420));
      const ink = getComputedStyle(el).color;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = ink;
      for (const p of points) {
        // Each point leaves a little earlier or later than its neighbours.
        const lag = noise(p.i, 6) * 0.35;
        const k = Math.max(0, Math.min(1, (mix - lag) / (1 - 0.35)));
        const e = k * k * (3 - 2 * k);
        const drift = calm.matches ? 0 : (1 - e * 0.75) * 3;
        const x = (p.free[0] + (p.home[0] - p.free[0]) * e) * width + Math.sin(now / 900 + p.i) * drift;
        const y = (p.free[1] + (p.home[1] - p.free[1]) * e) * height + Math.cos(now / 1100 + p.i * 1.7) * drift;
        const dx = x - pointer.x;
        const dy = y - pointer.y;
        const d = Math.hypot(dx, dy) || 1;
        const force = d < 70 ? (1 - d / 70) * 30 : 0;
        const off = push[p.i];
        off[0] += ((dx / d) * force - off[0]) * 0.14;
        off[1] += ((dy / d) * force - off[1]) * 0.14;
        ctx.globalAlpha = p.group < 0 ? 0.3 : 0.45 + noise(p.i, 7) * 0.5;
        ctx.beginPath();
        ctx.arc(x + off[0], y + off[1], p.i % 11 === 0 ? 2.6 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const wake = () => {
      cancelAnimationFrame(frame);
      last = 0;
      frame = requestAnimationFrame(draw);
    };

    const size = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      const ratio = window.devicePixelRatio || 1;
      el.width = width * ratio;
      el.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      wake();
    });
    size.observe(el);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) wake();
    });
    seen.observe(el);
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
    };
    const leave = () => {
      pointer.x = pointer.y = -999;
    };
    // Arriving replays it: the points come loose, then regroup.
    let replay = 0;
    const enter = () => {
      if (calm.matches) return;
      target.current = 0;
      setFormed(false);
      since = 0;
      window.clearTimeout(replay);
      replay = window.setTimeout(() => {
        target.current = 1;
        setFormed(true);
        since = 0;
      }, 800);
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);
    el.addEventListener("pointerup", leave);
    document.addEventListener("visibilitychange", wake);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(replay);
      size.disconnect();
      el.removeEventListener("pointerenter", enter);
      seen.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
      el.removeEventListener("pointerup", leave);
      document.removeEventListener("visibilitychange", wake);
    };
  }, []);

  return (
    <figure className="mdx-diagram mdx-chart">
      <div className="border border-dotted border-border-default p-4 sm:p-5">
        <button
          type="button"
          onClick={() => {
            touched.current = true;
            set(!formed);
          }}
          className="mb-2 min-h-9 cursor-pointer border border-dotted border-border-strong px-3 py-1 text-[12px] text-fg-primary hover:border-solid"
        >
          {formed ? t.scatter : t.form}
        </button>
        <canvas ref={canvas} role="img" aria-label={t.label} className="block h-64 w-full touch-pan-y text-fg-primary sm:h-80" />
      </div>
      <figcaption className="mdx-diagram-caption">
        <span className="mdx-diagram-caption-mark">›</span>
        {t.note}
      </figcaption>
    </figure>
  );
}
