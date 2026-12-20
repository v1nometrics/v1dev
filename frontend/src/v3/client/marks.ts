"use client";

// Miniaturas sob o ponteiro. Uma mola leva --h de 0 a 1 e volta: a reação começa no
// primeiro quadro, segue o mouse na entrada e na saída e pode ser interrompida no meio.
type SpringState = {
  h: number;
  v: number;
  on: number;
  x: number;
  y: number;
  tx: number;
  ty: number;
};

const pace: Record<string, number> = {
  "mark-pulse": 2.4,
  "mark-breathe": 2.4,
  "mark-drift": 2.6,
  "mark-eq": 2.2,
  "mark-comet": 4,
};

export function initMarkPhysics(): () => void {
  const springs = new Map<HTMLElement, SpringState>();
  const cooling = new WeakMap<Element, ReturnType<typeof setTimeout>>();
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  let springing = 0;
  let springLast = 0;
  let pressed = 0;

  const spring = (m: HTMLElement): SpringState => {
    let s = springs.get(m);
    if (!s) {
      s = { h: 0, v: 0, on: 0, x: 0, y: 0, tx: 0, ty: 0 };
      springs.set(m, s);
    }
    return s;
  };

  const step = (now: number) => {
    const dt = Math.min(0.032, Math.max(0, (now - springLast) / 1000));
    springLast = now;
    let busy = false;
    for (const [m, s] of springs) {
      if (!m.isConnected) {
        springs.delete(m);
        continue;
      }
      // Entra com um leve ricochete; sai mais seco, sem balançar.
      const k = s.on ? 420 : 340;
      const c = s.on ? 27 : 36;
      for (let n = 0; n < 4; n++) {
        s.v += (((s.on - s.h) * k - s.v * c) * dt) / 4;
        s.h += (s.v * dt) / 4;
      }
      const ease = 1 - Math.exp(-dt * 28);
      s.x += (s.tx - s.x) * ease;
      s.y += (s.ty - s.y) * ease;
      const still =
        Math.abs(s.on - s.h) < 0.002 &&
        Math.abs(s.v) < 0.02 &&
        Math.abs(s.tx - s.x) < 0.02 &&
        Math.abs(s.ty - s.y) < 0.02;
      if (still) {
        s.h = s.on;
        s.v = 0;
        s.x = s.tx;
        s.y = s.ty;
      } else busy = true;
      m.style.setProperty("--h", s.h.toFixed(3));
      m.style.setProperty("--mx", s.x.toFixed(2));
      m.style.setProperty("--my", s.y.toFixed(2));
      if (still && !s.on) springs.delete(m);
    }
    springing = busy ? requestAnimationFrame(step) : 0;
  };

  const pulse = () => {
    if (!springing) {
      springLast = performance.now();
      springing = requestAnimationFrame(step);
    }
  };

  const heat = (m: HTMLElement, on: boolean) => {
    if (m.hasAttribute("data-on") === on) return;
    m.toggleAttribute("data-on", on);
    if (m.dataset.mark === "timbr") m.toggleAttribute("data-hot", on);
    if (calm.matches) {
      // Reduced motion: same end state for every mark, reached at once instead of sprung.
      m.style.setProperty("--h", on ? "1" : "0");
      return;
    }
    m.setAttribute("data-settled", "");
    for (const a of m.getAnimations?.({ subtree: true }) || []) {
      const name = (a as CSSAnimation).animationName;
      const rate = pace[name];
      if (!rate) continue;
      a.updatePlaybackRate(on ? rate : 1);
      if (on && name === "mark-comet") a.currentTime = 0;
    }
    const s = spring(m);
    s.on = on ? 1 : 0;
    if (!on) s.tx = s.ty = 0;
    pulse();
  };

  const host = (el: EventTarget | null) =>
    el instanceof Element ? el.closest("a,button,.print") || el.closest(".project-mark") : null;
  const marksIn = (box: Element): HTMLElement[] =>
    box.matches(".project-mark")
      ? [box as HTMLElement]
      : Array.from(box.querySelectorAll<HTMLElement>(".project-mark"));

  const warm = (box: Element, on: boolean, linger = 0) => {
    const prev = cooling.get(box);
    if (prev) clearTimeout(prev);
    const run = () => {
      for (const m of marksIn(box)) heat(m, on);
    };
    if (linger) cooling.set(box, setTimeout(run, linger));
    else run();
  };

  const onOver = (e: PointerEvent) => {
    const box = host(e.target);
    if (box && !box.contains(e.relatedTarget as Node | null)) {
      if (e.pointerType === "touch") pressed = performance.now();
      warm(box, true);
    }
  };
  const onOut = (e: PointerEvent) => {
    const box = host(e.target);
    if (box && !box.contains(e.relatedTarget as Node | null)) {
      warm(box, false, e.pointerType === "touch" ? Math.max(0, 450 - (performance.now() - pressed)) : 0);
    }
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch" || calm.matches) return;
    const box = host(e.target);
    if (!box) return;
    const marks = marksIn(box);
    if (!marks.length) return;
    const r = box.getBoundingClientRect();
    const x = 8 * ((e.clientX - r.left) / r.width - 0.5);
    const y = 8 * ((e.clientY - r.top) / r.height - 0.5);
    for (const m of marks) {
      const s = spring(m);
      s.tx = x;
      s.ty = y;
    }
    pulse();
  };
  const onFocusIn = (e: FocusEvent) => {
    const box = host(e.target);
    if (box && e.target instanceof Element && e.target.matches(":focus-visible")) warm(box, true);
  };
  const onFocusOut = (e: FocusEvent) => {
    const box = host(e.target);
    if (box && !box.contains(e.relatedTarget as Node | null) && !box.matches(":hover")) warm(box, false);
  };

  document.addEventListener("pointerover", onOver);
  document.addEventListener("pointerout", onOut);
  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("focusin", onFocusIn);
  document.addEventListener("focusout", onFocusOut);

  return () => {
    cancelAnimationFrame(springing);
    document.removeEventListener("pointerover", onOver);
    document.removeEventListener("pointerout", onOut);
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("focusin", onFocusIn);
    document.removeEventListener("focusout", onFocusOut);
  };
}
