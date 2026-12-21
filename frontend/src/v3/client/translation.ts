import { copyOverlay, snapshotCopy } from "./visible-copy";
import { scrambleFrame } from "@/lib/scramble";

// Only destination glyphs are drawn. A longer source ("trajetória" → "career")
// must not use up the last part of the animation on invisible letters.
function translationFrame(from: string, to: string, t: number) {
  const power = to.length <= 18 ? 1.5 : 3;
  return scrambleFrame(from.slice(0, to.length), to, 1 - (1 - t) ** power);
}

const key = "v1:translation";
const fields = () => Array.from(document.querySelectorAll<HTMLElement>("[data-translation]"));

// Finish the entrance on both sides of a language switch. Removing a temporary
// animation:none rule after decoding would replay the entrance from opacity zero.
function settleEntrance() {
  for (const el of document.querySelectorAll(".hero-text > *")) {
    for (const animation of el.getAnimations()) {
      if (animation instanceof CSSAnimation && animation.animationName === "enter") {
        animation.finish();
      }
    }
  }
}

// The locale layout can remount or reload, so React refs alone cannot carry the old copy.
export function rememberTranslation(path: string) {
  settleEntrance();
  try {
    sessionStorage.setItem(key, JSON.stringify({
      path, time: Date.now(), copy: snapshotCopy(), texts: fields().map(el => el.textContent),
    }));
  } catch { /* Storage is optional. */ }
}

export function animateTranslation(path: string) {
  let raw: string | null;
  let previous: { path: string; time: number; copy: Record<string, string>; texts: string[] };
  try {
    raw = sessionStorage.getItem(key);
    if (!raw) return;
    previous = JSON.parse(raw);
  } catch { return; }
  if (previous?.path !== path || Date.now() - previous.time > 15000 ||
      !Array.isArray(previous.texts) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  settleEntrance();
  const items = fields().flatMap((el, i) => {
    const to = el.textContent || "";
    const from = previous.texts[i];
    if (!from || from === to) return [];
    const words = Array.from(el.querySelectorAll<HTMLElement>(".decode-word"));
    const ranges = Array.from(to.matchAll(/\S+/g), m => [m.index, m.index + m[0].length]);
    return [{ el, from, to, words, ranges }];
  });
  const overlay = copyOverlay(previous.copy ?? {});
  const start = performance.now();
  let id: number;
  function clear() {
    cancelAnimationFrame(id);
    overlay?.clear();
    for (const { el, words } of items) {
      el.removeAttribute("data-decoding");
      for (const word of words) word.lastElementChild?.removeAttribute("data-frame");
    }
  }
  function draw(now: number) {
    const t = Math.max(0, (now - start) / 900);
    if (t >= 1) {
      try {
        if (sessionStorage.getItem(key) === raw) sessionStorage.removeItem(key);
      } catch { /* Storage is optional. */ }
      return clear();
    }
    for (const { el, from, to, words, ranges } of items) {
      const frame = translationFrame(from, to, t);
      el.setAttribute("data-decoding", "");
      words.forEach((word, i) => {
        const [start, end] = ranges[i];
        const visual = word.lastElementChild;
        const part = frame.slice(start, end);
        if (part === to.slice(start, end)) visual?.removeAttribute("data-frame");
        else visual?.setAttribute("data-frame", part);
      });
    }
    if (overlay) {
      for (const { from, to, words } of overlay.items) {
        const frame = translationFrame(from, to, t);
        for (const { start, end, visual, range } of words) {
          if (!visual.isConnected) continue;
          const part = frame.slice(start, end);
          if (part === to.slice(start, end)) {
            overlay.mask.delete(range);
            visual.remove();
          } else visual.textContent = part;
        }
      }
    }
    id = requestAnimationFrame(draw);
  }
  if (items.length || overlay) draw(start);
  return clear;
}
