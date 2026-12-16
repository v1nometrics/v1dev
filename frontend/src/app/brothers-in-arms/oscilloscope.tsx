"use client";

import { useEffect, useRef } from "react";

const accents = [
  [0.31, 1.84, 4.22, 8.18, 11.72, 13.58, 16.15, 18.14, 20.42, 24.27, 27.81, 28.78],
  [0.4, 2.6, 5.14, 7.7, 10.4, 12.47, 16.2, 16.45, 18.8, 22.57, 25.2, 28.6],
  [0.28, 3.8, 6.1, 8.48, 9.05, 12.51, 16.34, 20.3, 21.64, 24.17, 27.32, 28.69],
];

type Props = {
  selected: number;
  playing: boolean;
  score: React.RefObject<HTMLAudioElement | null>;
};

export function Oscilloscope({ selected, playing, score }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    const start = performance.now();

    function draw(now: number) {
      frame = 0;
      const elapsed = motion.matches ? 2.4 : (now - start) / 1000;
      const audioTime = playing ? (score.current?.currentTime ?? 0) : 0;
      const energy = playing
        ? 0.52 +
          accents[selected].reduce((a, beat) => {
            const d = (audioTime - beat + 32) % 32;
            return a + Math.exp(-d * 1.8) * (1 - Math.exp(-d * 14));
          }, 0)
        : 0.36;

      ctx!.clearRect(0, 0, width, height);

      // Architectural center hairline & tick grid
      ctx!.strokeStyle = "rgba(243, 239, 230, 0.11)";
      ctx!.lineWidth = 1;
      ctx!.beginPath();
      ctx!.moveTo(0, height * 0.5);
      ctx!.lineTo(width, height * 0.5);
      for (let i = 1; i < 8; i++) {
        const x = (width / 8) * i;
        ctx!.moveTo(x, height * 0.5 - 6);
        ctx!.lineTo(x, height * 0.5 + 6);
      }
      ctx!.stroke();

      // Three harmonic strings — one per founder / voice
      const strings = [
        { color: "rgba(116, 198, 214, 0.72)", freq: 2.1 + selected * 0.35, speed: 1.35, amp: 0.28 },
        { color: "rgba(243, 239, 230, 0.56)", freq: 3.2 + selected * 0.25, speed: -0.95, amp: 0.22 },
        { color: "rgba(235, 174, 122, 0.96)", freq: 1.55 + selected * 0.45, speed: 1.8, amp: 0.36 },
      ];

      strings.forEach(({ color, freq, speed, amp }, idx) => {
        ctx!.strokeStyle = color;
        ctx!.lineWidth = idx === 2 ? 1.65 : 1.15;
        ctx!.beginPath();
        const samples = Math.max(80, Math.min(220, Math.floor(width / 4)));
        for (let i = 0; i <= samples; i++) {
          const u = i / samples;
          const envelope = Math.sin(u * Math.PI) ** 1.45;
          const harmonic =
            Math.sin(u * Math.PI * 2 * freq + elapsed * speed + idx * 1.1) +
            0.35 * Math.sin(u * Math.PI * 4.3 * freq - elapsed * speed * 0.7);
          const y = height * 0.5 + harmonic * envelope * height * amp * Math.min(1.15, energy);
          const x = u * width;
          if (i === 0) ctx!.moveTo(x, y);
          else ctx!.lineTo(x, y);
        }
        ctx!.stroke();
      });

      if (!motion.matches && visible && !document.hidden) {
        frame = requestAnimationFrame(draw);
      }
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) frame = requestAnimationFrame(draw);
    }

    const resize = new ResizeObserver(() => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(devicePixelRatio, 2);
      canvas.width = Math.max(1, Math.round(width * ratio));
      canvas.height = Math.max(1, Math.round(height * ratio));
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      sync();
    });

    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });

    resize.observe(canvas);
    inView.observe(canvas);
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      inView.disconnect();
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [selected, playing, score]);

  return <canvas ref={ref} className="bia-scope" aria-hidden="true" />;
}
