"use client";

import { useEffect, useRef } from "react";

// A separate field of specks drifts through the light. The photographic plate
// never stretches. Time follows the score when enabled, or settles after 4 s.
const accents = [
  [0.31, 1.84, 4.22, 8.18, 11.72, 13.58, 16.15, 18.14, 20.42, 24.27, 27.81, 28.78],
  [0.4, 2.6, 5.14, 7.7, 10.4, 12.47, 16.2, 16.45, 18.8, 22.57, 25.2, 28.6],
  [0.28, 3.8, 6.1, 8.48, 9.05, 12.51, 16.34, 20.3, 21.64, 24.17, 27.32, 28.69],
];

type Props = {
  index: number;
  score: React.RefObject<HTMLAudioElement | null>;
  playing: boolean;
};

export function Pigment({ index, score, playing }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const dust = Array.from({ length: 270 }, () => ({
      u: Math.random(),
      v: Math.random(),
      phase: Math.random() * Math.PI * 2,
      depth: Math.random() ** 3,
      size: 0.35 + Math.random() * 0.9,
    }));
    let width = 0,
      height = 0,
      frame = 0,
      last = 0,
      visible = false;
    let pointerX = 0,
      pointerY = 0;
    const start = performance.now();

    function draw(now: number) {
      frame = 0;
      if (!visible || motion.matches || document.hidden) return;
      const elapsed = (now - start) / 1000;
      const time = playing ? (score.current?.currentTime ?? 0) : elapsed;
      if (!playing && elapsed > 4.5) {
        context!.clearRect(0, 0, width, height);
        return;
      }
      frame = requestAnimationFrame(draw);
      if (now - last < 32) return;
      last = now;
      const pulse = playing
        ? accents[index].reduce((a, beat) => {
            const d = (time - beat + 32) % 32;
            return a + Math.exp(-d * 1.7) * (1 - Math.exp(-d * 11));
          }, 0)
        : 0;
      const fade = Math.min(1, elapsed * 1.8, playing ? 1 : (4.5 - elapsed) * 0.65);
      const ctx = context!;
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = ["#ffcf99", "#bcf4ff", "#ffb56f"][index];
      const mobile = width <= 700;
      for (const { u, v, phase, depth, size } of dust) {
        const angle = phase + elapsed * (0.24 + depth * 0.49);
        const x =
          width * ((mobile ? 0.08 : 0.41) + u * (mobile ? 0.94 : 0.62)) +
          Math.sin(angle) * (11 + depth * 32) +
          depth * pointerX;
        const y =
          height * (v * 0.88 + 0.08 + 0.095 * Math.sin(u * 7 + index)) +
          Math.cos(angle) * (9 + depth * 31) +
          depth * pointerY;
        const glow = 0.5 + 0.5 * Math.sin(phase * 2 + elapsed * (1 + depth));
        ctx.globalAlpha = Math.min(1, fade * (0.08 + glow * glow * 0.51 + pulse * 0.32));
        ctx.beginPath();
        ctx.arc(x, y, size * (0.64 + depth * 1.16 + pulse * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (motion.matches) context!.clearRect(0, 0, width, height);
      else if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    }
    const size = new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.5);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.scale(ratio, ratio);
      sync();
    });
    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    const move = (e: PointerEvent) => {
      pointerX = 33 * (e.clientX / window.innerWidth - 0.5);
      pointerY = 24 * (e.clientY / window.innerHeight - 0.5);
    };
    size.observe(canvas);
    inView.observe(canvas);
    window.addEventListener("pointermove", move, { passive: true });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      size.disconnect();
      inView.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [index, playing, score]);

  return <canvas ref={ref} aria-hidden="true" />;
}
