"use client";

import dea from "@/data/pim-dea.json";
import { receipts, stops } from "@/components/lab/door-hangers";

export type ArtKind =
  | "atlantic"
  | "manaus"
  | "saep"
  | "rotas"
  | "acesso"
  | "nuvem"
  | "coleta"
  | "comments"
  | "pesquisas"
  | "relatorios"
  | "timbr"
  | "anuncios"
  | "panfletos"
  | "leads"
  | "trecho"
  | "rasc";

export type PrintState = {
  p: number;
  mx: number;
  my: number;
  t: number;
  px: number;
  py: number;
  scale: number;
  turn?: number;
  near?: { name: string } | null;
};

export type MountedPrint = {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  kind: ArtKind;
  paint: (c: CanvasRenderingContext2D, s: PrintState) => boolean;
  s: PrintState;
  tx: number;
  ty: number;
  born: number;
  dirty: boolean;
  more: boolean;
  on: boolean;
  off: () => void;
  set: (p: number) => void;
  touch: () => void;
  play: (ms?: number) => void;
};


const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const prints = new Set<MountedPrint>();
let looping = 0;
let tick = 0;
let visBound = false;

function isReduced() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function fontFamilies() {
  if (typeof document === "undefined") return { sans: "sans-serif", mono: "monospace" };
  const cs = getComputedStyle(document.documentElement);
  const sans = cs.getPropertyValue("--sans").trim() || "sans-serif";
  const mono = cs.getPropertyValue("--mono").trim() || "monospace";
  return { sans, mono };
}

function loop(now: number) {
  looping = 0;
  tick++;
  let alive = false;
  const reduced = isReduced();
  for (const a of prints) {
    if (!a.canvas.isConnected) {
      a.off();
      continue;
    }
    if (!a.on || (!a.dirty && !a.more)) continue;
    // Ambient motion runs at a third of the rate; direct manipulation gets every frame.
    if (!a.dirty && tick % 3) {
      alive = true;
      continue;
    }
    a.dirty = false;
    a.s.t = reduced ? 0 : (now - a.born) / 1000;
    a.s.mx += (a.tx - a.s.mx) * 0.12;
    a.s.my += (a.ty - a.s.my) * 0.12;
    const moving = Math.abs(a.tx - a.s.mx) + Math.abs(a.ty - a.s.my) > 0.002;
    a.more = (a.paint(a.ctx, a.s) && !reduced) || moving;
    if (moving) a.dirty = true;
    alive = alive || a.more;
  }
  if (alive) wake();
}

function wake() {
  if (typeof document === "undefined") return;
  if (!looping && !document.hidden) looping = requestAnimationFrame(loop);
}

// ——— Atlantic ———
// Same orthographic camera and Natural Earth sample as the published globe (orbit.ts),
// so both cities sit where they really are.
const rad = Math.PI / 180;
function sphere(lon: number, lat: number): [number, number, number] {
  const x = Math.cos(lat) * Math.cos(lon + 20 * rad);
  const y = Math.cos(lat) * Math.sin(lon + 20 * rad);
  const z = Math.sin(lat);
  const tilt = -14 * rad;
  const roll = -12 * rad;
  const north = z * Math.cos(tilt) + x * Math.sin(tilt);
  return [
    y * Math.cos(roll) - north * Math.sin(roll),
    -north * Math.cos(roll) - y * Math.sin(roll),
    x * Math.cos(tilt) - z * Math.sin(tilt),
  ];
}

const INK = "#19191b";
const PAPER = "#f1f0e8";
const R = 640;
const CX = 470;
const CY = 604;
function camera(yaw: number, pitch: number) {
  const a = Math.sin(yaw);
  const b = Math.cos(yaw);
  const c = Math.sin(pitch);
  const d = Math.cos(pitch);
  return ([x, y, z]: readonly [number, number, number]): [number, number, number] => {
    const q = z * b - x * a;
    return [CX + R * (x * b + z * a), CY + R * (y * d + q * c), q * d - y * c];
  };
}

const grid: [number, number, number][][] = [];
for (let lon = -180; lon < 180; lon += 15) {
  grid.push(Array.from({ length: 91 }, (_, i) => sphere(lon * rad, (i * 2 - 90) * rad)));
}
for (let lat = -75; lat <= 75; lat += 15) {
  grid.push(Array.from({ length: 181 }, (_, i) => sphere(i * 2 * rad, lat * rad)));
}
const cities = (
  [
    ["joão pessoa", -34.863, -7.115],
    ["alicante", -0.481, 38.345],
  ] as const
).map(([name, lon, lat]) => ({ name, at: sphere(lon * rad, lat * rad) }));

let shore = new Float32Array(0);
let landPromise: Promise<void> | null = null;
let restCanvas: HTMLCanvasElement | null = null;
let restKey = "";
let restView = "";

function ensureLand() {
  if (landPromise || typeof window === "undefined") return;
  landPromise = fetch("/atlantic-land.bin")
    .then((r) => (r.ok ? r.arrayBuffer() : null))
    .then((buf) => {
      if (!buf || !buf.byteLength || buf.byteLength % 2) return;
      const view = new DataView(buf);
      const count = buf.byteLength / 2;
      const next = new Float32Array(count * 3);
      for (let k = 0; k < count; k++) {
        const i = view.getUint16(k * 2, true);
        const [sx, sy, sz] = sphere(
          2 * Math.PI * ((i * 0.61803398875) % 1) - Math.PI,
          Math.asin(((i + 0.5) * 2) / 51000 - 1),
        );
        next[k * 3] = sx;
        next[k * 3 + 1] = sy;
        next[k * 3 + 2] = sz;
      }
      shore = next;
      restKey = "";
      for (const a of prints) {
        if (a.kind === "atlantic") a.touch();
      }
    })
    .catch(() => {
      landPromise = null;
    });
}

function globe(yaw: number, pitch: number, scale: number) {
  if (!restCanvas) restCanvas = document.createElement("canvas");
  const view = yaw.toFixed(3) + "/" + pitch.toFixed(3);
  const moving = view !== restView;
  const key = view + (moving ? "~" : "=") + scale + ":" + shore.length;
  restView = view;
  if (key === restKey) return;
  restKey = key;
  if (restCanvas.width !== Math.round(960 * scale) || restCanvas.height !== Math.round(1200 * scale)) {
    restCanvas.width = Math.round(960 * scale);
    restCanvas.height = Math.round(1200 * scale);
  }
  const c = restCanvas.getContext("2d");
  if (!c) return;
  const see = camera(yaw, pitch);
  c.setTransform(scale, 0, 0, scale, 0, 0);
  c.globalAlpha = 1;
  // Drawn like the project marks: ink line on paper, land as a fine stipple.
  c.fillStyle = PAPER;
  c.fillRect(0, 0, 960, 1200);
  c.strokeStyle = INK;
  c.lineWidth = 1.4;
  c.globalAlpha = 0.16;
  c.beginPath();
  for (const line of grid) {
    let down = false;
    for (let i = 0; i < line.length; i += moving ? 3 : 1) {
      const [x, y, z] = see(line[i]);
      if (z <= 0) {
        down = false;
        continue;
      }
      if (down) c.lineTo(x, y);
      else c.moveTo(x, y);
      down = true;
    }
  }
  c.stroke();
  const n = moving ? 4 : 7;
  const bins = Array.from({ length: n }, () => new Path2D());
  const sa = Math.sin(yaw);
  const ca = Math.cos(yaw);
  const sp = Math.sin(pitch);
  const cp = Math.cos(pitch);
  for (let i = 0; i < shore.length; i += 3) {
    const X = shore[i];
    const Y = shore[i + 1];
    const Z = shore[i + 2];
    const q = Z * ca - X * sa;
    const z = q * cp - Y * sp;
    if (z <= 0) continue;
    const x = CX + R * (X * ca + Z * sa);
    const y = CY + R * (Y * cp + q * sp);
    if (x < -6 || x > 966 || y < -6 || y > 1206) continue;
    const light = Math.max(0, 0.66 * z - (0.32 * (x - CX)) / R - (0.52 * (y - CY)) / R);
    const r = 0.5 + 2.1 * Math.pow(z, 0.42);
    const path = bins[Math.min(n - 1, Math.round(light * (n - 1)))];
    if (moving) path.rect(x - r * 0.88, y - r * 0.88, r * 1.76, r * 1.76);
    else {
      path.moveTo(x + r, y);
      path.arc(x, y, r, 0, 7);
    }
  }
  c.fillStyle = INK;
  bins.forEach((path, i) => {
    c.globalAlpha = Math.min(1, 0.5 + (0.45 * i) / (n - 1));
    c.fill(path);
  });
}

function atlantic(c: CanvasRenderingContext2D, s: PrintState) {
  ensureLand();
  const reduced = isReduced();
  const yaw = s.mx * 0.16 + (s.turn || 0);
  const pitch = s.my * 0.1;
  const see = camera(yaw, pitch);
  globe(yaw, pitch, s.scale);
  c.globalAlpha = 1;
  if (restCanvas) c.drawImage(restCanvas, 0, 0, 960, 1200);
  const [[ax, ay], [bx, by]] = cities.map((k) => see(k.at));
  const qx = ax + (bx - ax) * 0.07;
  const qy = ay - (ay - by) * 0.985;
  const at = (t: number): [number, number] => {
    const u = 1 - t;
    return [u * u * ax + 2 * t * u * qx + t * t * bx, u * u * ay + 2 * t * u * qy + t * t * by];
  };
  const drawn = reduced ? 1 : ease(clamp((s.t - 0.35) / 1.3));
  c.strokeStyle = INK;
  c.lineWidth = 3.6;
  c.lineCap = "round";
  c.beginPath();
  for (let i = 0; i <= 60 * drawn; i++) {
    const [x, y] = at(i / 60);
    c.lineTo(x, y);
  }
  c.stroke();
  const phase = (s.t % 12) - 3.2;
  if (!reduced && phase > 0 && phase < 2.4) {
    const t = phase / 2.4;
    for (let k = 0; k < 14; k++) {
      const [x, y] = at(clamp(t - k * 0.011));
      c.globalAlpha = Math.sin(Math.PI * t) * (1 - k / 14);
      c.fillStyle = INK;
      c.beginPath();
      c.arc(x, y, 8 - k * 0.45, 0, 7);
      c.fill();
    }
    c.globalAlpha = 1;
  }
  const { mono } = fontFamilies();
  c.font = `27px ${mono}`;
  c.textBaseline = "middle";
  c.lineJoin = "round";
  const lang = document.documentElement.lang;
  const countries = lang === "es" ? ["brasil", "españa"] : lang.startsWith("pt") ? ["brasil", "espanha"] : ["brazil", "spain"];
  cities.forEach((k, i) => {
    const [x, y] = i ? [bx, by] : [ax, ay];
    const show = i ? clamp((drawn - 0.9) * 10) : 1;
    c.globalAlpha = show;
    const beat = reduced ? 0 : (s.t * 0.42 + i * 0.5) % 1;
    c.strokeStyle = INK;
    c.lineWidth = 2.4;
    c.beginPath();
    c.arc(x, y, 20, 0, 7);
    c.stroke();
    c.globalAlpha = show * (1 - beat) * 0.75;
    c.beginPath();
    c.arc(x, y, 20 + beat * 30, 0, 7);
    c.stroke();
    c.globalAlpha = show;
    c.fillStyle = INK;
    c.beginPath();
    c.arc(x, y, 8, 0, 7);
    c.fill();
    c.textAlign = i ? "right" : "left";
    const label = `${k.name}, ${countries[i]}`;
    const edge = c.measureText(label).width + 20;
    const lx = i ? Math.max(edge, x - 34) : Math.min(960 - edge, x + 42);
    const ly = i ? y - 46 : y + 40;
    c.strokeStyle = PAPER;
    c.lineWidth = 13;
    c.strokeText(label, lx, ly);
    c.fillText(label, lx, ly);
  });
  c.globalAlpha = 1;
  return true;
}

// ——— Manaus ———
// Technical efficiency (VRS, 2018–2023 mean) of the 23 subsectors against the frontier at 100%.
type Subsector = { name: string; nameEs: string; nameEn: string; vrs: number; group: number };
const subsectors = [...(dea.subsectors as Subsector[])].sort((a, b) => b.vrs - a.vrs || a.nameEn.localeCompare(b.nameEn));
const meanVrs = subsectors.reduce((sum, r) => sum + r.vrs, 0) / subsectors.length;
const onFrontier = subsectors.filter(r => r.vrs >= 0.999).length;
const ROW0 = 372, PITCH = 33, BAR0 = 452, BARW = 446;

function manaus(c: CanvasRenderingContext2D, s: PrintState) {
  const lang = document.documentElement.lang;
  const es = lang === "es", pt = lang.startsWith("pt");
  const [metric, frontier, meanLabel, onLabel] = es ? ["eficiencia técnica · 23 subsectores", "frontera", "media", "en la frontera"]
    : pt ? ["eficiência técnica · 23 subsetores", "fronteira", "média", "na fronteira"]
    : ["technical efficiency · 23 subsectors", "frontier", "mean", "on the frontier"];
  const nameOf = (r: Subsector) => es ? r.nameEs : pt ? r.name : r.nameEn;
  const { sans, mono } = fontFamilies();
  const ink = "#fbfaf2", blue = "#96d3ff";
  const tones = ["#96d3ff", "#96d3ff", "#e9e4cf", "#9aa9b6"];
  const inspecting = s.p === 1 && s.px >= 0 && s.py > ROW0 - PITCH / 2 && s.py < ROW0 + PITCH * subsectors.length;
  const hit = inspecting ? Math.round(clamp((s.py - ROW0) / PITCH, 0, subsectors.length - 1)) : -1;
  s.near = hit >= 0 ? { name: nameOf(subsectors[hit]) } : null;
  c.fillStyle = "#101820";
  c.fillRect(0, 0, 960, 1200);
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  c.fillStyle = blue;
  c.font = `40px ${mono}`;
  c.fillText(hit >= 0 ? nameOf(subsectors[hit]) : meanLabel, 62, 90);
  c.font = `500 126px ${sans}`;
  const shown = hit >= 0 ? subsectors[hit].vrs : meanVrs;
  const value = (shown * 100).toFixed(1);
  c.fillText((lang === "en" ? value : value.replace(".", ",")) + "%", 55, 225);
  c.textAlign = "right";
  c.fillStyle = ink;
  if (hit < 0) {
    c.fillText(`${onFrontier}/${subsectors.length}`, 904, 225);
    c.font = `36px ${mono}`;
    c.fillStyle = blue;
    c.fillText(onLabel, 904, 90);
  }
  c.textAlign = "left";
  c.font = `36px ${mono}`;
  c.fillStyle = blue;
  c.fillText(metric, 62, 302);
  // frontier at 100%
  c.fillStyle = "#b7c8d6";
  c.fillRect(BAR0 + BARW, ROW0 - 22, 2, PITCH * subsectors.length);
  c.font = `28px ${mono}`;
  c.textAlign = "right";
  c.fillText(frontier, BAR0 + BARW + 2, ROW0 - 34);
  c.textAlign = "left";
  c.lineCap = "round";
  subsectors.forEach((r, i) => {
    const y = ROW0 + i * PITCH;
    const t = ease(clamp(s.p * 1.55 - i * 0.025));
    const on = i === hit;
    const dim = hit >= 0 && !on;
    c.globalAlpha = dim ? 0.38 : 1;
    c.fillStyle = on ? ink : "#9fb3c3";
    c.font = `${on ? 500 : 400} 26px ${mono}`;
    const name = nameOf(r);
    c.fillText(name.length > 24 ? name.slice(0, 23) + "…" : name, 62, y + 9);
    c.fillStyle = "#2b3d4b";
    c.fillRect(BAR0, y - 1, BARW, 2);
    const x = BAR0 + BARW * r.vrs * t;
    c.strokeStyle = on ? ink : tones[r.group] ?? blue;
    c.lineWidth = on ? 6 : 4;
    c.beginPath();
    c.moveTo(BAR0, y);
    c.lineTo(x, y);
    c.stroke();
    c.fillStyle = on ? ink : tones[r.group] ?? blue;
    c.beginPath();
    c.arc(x, y, on ? 12 : 9, 0, 7);
    c.fill();
    c.globalAlpha = 1;
  });
  // mean marker
  c.strokeStyle = ink;
  c.lineWidth = 2;
  c.setLineDash([6, 8]);
  const mx = BAR0 + BARW * meanVrs * ease(clamp(s.p * 3 - 1.6));
  c.globalAlpha = clamp(s.p * 3 - 1.6);
  c.beginPath();
  c.moveTo(mx, ROW0 - 22);
  c.lineTo(mx, ROW0 + PITCH * subsectors.length - 12);
  c.stroke();
  c.setLineDash([]);
  // Name the dashed line, otherwise it reads as a second frontier.
  c.font = `28px ${mono}`;
  c.fillStyle = "#b7c8d6";
  c.textAlign = "center";
  const meanText = (meanVrs * 100).toFixed(1);
  c.fillText(`${meanLabel} ${lang === "en" ? meanText : meanText.replace(".", ",")}%`, mx, ROW0 + PITCH * subsectors.length + 32);
  c.textAlign = "left";
  c.globalAlpha = 1;
  return false;
}

// ——— timbr ———
function timbr(c: CanvasRenderingContext2D, s: PrintState) {
  c.fillStyle = "#0a0a0a";
  c.fillRect(0, 0, 960, 1200);
  c.lineWidth = 2.1;
  const open = ease(s.p);
  const bands: [number, number, number][] = [
    [250, 0.34, 0],
    [606, mix(0.34, 2.35, open), 1],
    [962, 0.34, 2],
  ];
  for (const [cy, gain, b] of bands) {
    const n = b === 1 ? 76 : 34;
    for (let i = 0; i < n; i++) {
      const a = i / (n - 1);
      c.strokeStyle = `rgba(246,245,238,${(0.16 + 0.66 * Math.sin(a * Math.PI)) * (b === 1 ? 1 : mix(1, 0.5, open))})`;
      c.beginPath();
      for (let x = 0; x <= 960; x += 20) {
        const t = x / 960;
        const hush = Math.sin(t * Math.PI);
        c.lineTo(
          x,
          cy +
            Math.sin(t * (6.2 + b * 1.7) + a * 3.6 + s.t * (0.32 + b * 0.05) + b * 2 + s.mx * 1.6) *
              112 *
              gain *
              hush +
            (a - 0.5) * (b === 1 ? mix(84, 210, open) : 84),
        );
      }
      c.stroke();
    }
  }
  return true;
}

// ——— SIP ———
function comments(c: CanvasRenderingContext2D, s: PrintState) {
  c.fillStyle = "#171b24";
  c.fillRect(0, 0, 960, 1200);
  const read = clamp(s.p / 0.5) * 46;
  const lift = ease(clamp((s.p - 0.52) / 0.4));
  for (let i = 0; i < 1000; i++) {
    const col = i % 25;
    const row = Math.floor(i / 25);
    const chosen = (i * 313) % 1000 < 23;
    const x = 108 + col * 31;
    const y = 93 + row * 26;
    const seen = clamp(read - row - ((col * 7) % 5) * 0.5);
    let r = mix(2.2, 5, seen);
    let tone = mix(0.2, 0.62, seen);
    if (chosen) {
      r = mix(r, 12.5 + Math.sin(s.t * 1.6 + i) * 0.9 * lift, lift);
      tone = mix(tone, 1, lift);
    } else tone = mix(tone, 0.3, lift);
    if (s.px >= 0) {
      const d = Math.hypot(x - s.px, y - s.py);
      if (d < 110) {
        const k = (1 - d / 110) ** 2;
        r += k * 4;
        tone = Math.min(1, tone + k * 0.4);
      }
    }
    c.globalAlpha = tone;
    c.fillStyle = chosen && lift ? "#fff" : "#c3cfe2";
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
  c.globalAlpha = 1;
  return lift > 0;
}

// ——— peças comuns ———
const seeded = (k: number) => () => {
  k = (k + 0x6d2b79f5) | 0;
  let t = Math.imul(k ^ (k >>> 15), 1 | k);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const ground = (c: CanvasRenderingContext2D, ink: string) => {
  c.globalAlpha = 1;
  c.fillStyle = ink;
  c.fillRect(0, 0, 960, 1200);
};
const dot = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fill();
};
const ring = (c: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.stroke();
};
const bone = "#f4f3ea";

// ——— saep ———
const phrases = (() => {
  const r = seeded(7);
  const hubs: [number, number][] = [];
  while (hubs.length < 15) {
    const h: [number, number] = [110 + r() * 740, 120 + r() * 960];
    if (hubs.every((k) => Math.hypot(k[0] - h[0], k[1] - h[1]) > 185)) hubs.push(h);
  }
  const bell = () => (r() + r() + r() - 1.5) * 1.15;
  return Array.from({ length: 760 }, (_, i) => {
    const h = hubs[i % 15];
    const w = 58 + (i % 15) * 3;
    return {
      a: [50 + r() * 860, 50 + r() * 1100] as [number, number],
      b: [h[0] + bell() * w, h[1] + bell() * w] as [number, number],
      d: r() * 0.3,
      h: i % 15,
      hubs,
    };
  });
})();

function saep(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#131a15");
  const at = phrases.map((q) => {
    const k = ease(clamp((s.p - q.d) / 0.62));
    return [mix(q.a[0], q.b[0], k), mix(q.a[1], q.b[1], k)] as [number, number];
  });
  const hubs = phrases[0].hubs;
  const u = s.t * 0.16;
  const i = Math.floor(u) % 15;
  const k = ease(clamp(((u % 1) - 0.35) / 0.65));
  const qx = s.px >= 0 ? s.px : mix(hubs[i][0], hubs[(i + 1) % 15][0], k);
  const qy = s.px >= 0 ? s.py : mix(hubs[i][1], hubs[(i + 1) % 15][1], k);
  const show = clamp((s.p - 0.6) / 0.3);
  const near = at
    .map((q, n) => [Math.hypot(q[0] - qx, q[1] - qy), n] as [number, number])
    .sort((a, b) => a[0] - b[0])
    .slice(0, 11);
  const hit = new Set(near.map((n) => n[1]));
  c.fillStyle = "#c4d1c0";
  at.forEach(([x, y], n) => {
    if (show && hit.has(n)) return;
    c.globalAlpha = 0.42 + 0.42 * (((n * 7) % 10) / 10);
    dot(c, x, y, 3.2 + ((n * 3) % 7) * 0.42);
  });
  c.strokeStyle = bone;
  c.lineWidth = 1.8;
  near.forEach(([, n], j) => {
    const [x, y] = at[n];
    c.globalAlpha = show * (1 - j * 0.06);
    c.beginPath();
    c.moveTo(qx, qy);
    c.lineTo(x, y);
    c.stroke();
    c.fillStyle = bone;
    dot(c, x, y, 9.5 - j * 0.35);
  });
  c.globalAlpha = show;
  c.fillStyle = "#131a15";
  dot(c, qx, qy, 17);
  c.lineWidth = 3.4;
  ring(c, qx, qy, 17);
  c.globalAlpha = 1;
  return s.p > 0.6;
}

// ——— rotas ———
const field = (() => {
  const r = seeded(21);
  const edge = (a: number) => 1 + 0.13 * Math.sin(a * 2 + 0.6) + 0.09 * Math.sin(a * 3 + 2) + 0.05 * Math.sin(a * 5);
  const inside = (x: number, y: number, m = 0) => {
    const a = Math.atan2((y - 600) / 540, (x - 480) / 420);
    return Math.hypot((x - 480) / 420, (y - 600) / 540) < edge(a) * 0.86 - m;
  };
  const soil: [number, number][] = [];
  for (let y = 52, k = 0; y < 1160; y += 23, k++) {
    for (let x = 44 + (k % 2) * 11.5; x < 930; x += 23) if (inside(x, y)) soil.push([x, y]);
  }
  const stops: [number, number][] = [];
  let guard = 0;
  while (stops.length < 27 && guard++ < 9000) {
    const p: [number, number] = [60 + r() * 840, 60 + r() * 1080];
    if (inside(p[0], p[1], 0.1) && stops.every((q) => Math.hypot(q[0] - p[0], q[1] - p[1]) > 112)) stops.push(p);
  }
  const d = (a: [number, number], b: [number, number]) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  const left = [...stops].sort((a, b) => a[1] - b[1]);
  let tour: [number, number][] = [left.shift()!];
  while (left.length) {
    const l = tour[tour.length - 1];
    left.sort((a, b) => d(l, a) - d(l, b));
    tour.push(left.shift()!);
  }
  for (let better = true; better; ) {
    better = false;
    for (let i = 1; i < tour.length - 1; i++) {
      for (let j = i + 1; j < tour.length; j++) {
        const before = d(tour[i - 1], tour[i]) + (tour[j + 1] ? d(tour[j], tour[j + 1]) : 0);
        const after = d(tour[i - 1], tour[j]) + (tour[j + 1] ? d(tour[i], tour[j + 1]) : 0);
        if (after < before - 0.01) {
          tour = [...tour.slice(0, i), ...tour.slice(i, j + 1).reverse(), ...tour.slice(j + 1)];
          better = true;
        }
      }
    }
  }
  const run = [0];
  for (let i = 1; i < tour.length; i++) run.push(run[i - 1] + d(tour[i - 1], tour[i]));
  const reach = soil.map(([x, y]) => {
    let b = 1e9;
    let w = 0;
    tour.forEach((q, i) => {
      const e = Math.hypot(q[0] - x, q[1] - y);
      if (e < b) {
        b = e;
        w = i;
      }
    });
    return [b, run[w]] as [number, number];
  });
  return { soil, tour, run, reach, total: run[run.length - 1] };
})();

function rotas(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#131a15");
  const { soil, tour, run, reach, total } = field;
  const gone = total * clamp(s.p * 1.03);
  c.fillStyle = "#c4d1c0";
  soil.forEach(([x, y], i) => {
    const lit = reach[i][0] < 76 ? clamp((gone - reach[i][1]) / 90) : 0;
    let r = mix(1.9, 4.4, lit);
    let a = mix(0.22, 0.6, lit);
    if (s.px >= 0) {
      const d = Math.hypot(x - s.px, y - s.py);
      if (d < 120) {
        const k = (1 - d / 120) ** 2;
        r += k * 3.4;
        a = Math.min(1, a + k * 0.4);
      }
    }
    c.globalAlpha = a;
    dot(c, x, y, r);
  });
  const where = (m: number): [number, number, number] => {
    let i = 1;
    while (i < tour.length - 1 && run[i] < m) i++;
    const k = clamp((m - run[i - 1]) / (run[i] - run[i - 1]));
    return [mix(tour[i - 1][0], tour[i][0], k), mix(tour[i - 1][1], tour[i][1], k), i];
  };
  const [hx, hy, hi] = where(gone);
  c.globalAlpha = 1;
  c.strokeStyle = bone;
  c.lineWidth = 3.6;
  c.lineJoin = "round";
  c.lineCap = "round";
  c.beginPath();
  tour.slice(0, hi).forEach((q) => c.lineTo(q[0], q[1]));
  c.lineTo(hx, hy);
  c.stroke();
  tour.forEach((q, i) => {
    const on = gone >= run[i] - 1;
    c.globalAlpha = on ? 1 : 0.5;
    c.fillStyle = "#131a15";
    dot(c, q[0], q[1], 11);
    c.strokeStyle = bone;
    c.lineWidth = 2.6;
    ring(c, q[0], q[1], 11);
    if (on) {
      c.fillStyle = bone;
      dot(c, q[0], q[1], 6);
    }
  });
  if (s.p >= 1 && !isReduced()) {
    const [x, y] = where((s.t * 88) % total);
    c.globalAlpha = 1;
    c.fillStyle = "#fff";
    dot(c, x, y, 10);
    c.globalAlpha = 0.4;
    c.lineWidth = 2;
    ring(c, x, y, 22);
  }
  c.globalAlpha = 1;
  return s.p >= 1;
}

// ——— acesso ———
const roles = (() => {
  const r = seeded(5);
  const kinds = Array.from({ length: 6 }, (_, k) =>
    Array.from({ length: 15 }, () => r() < [0.16, 0.3, 0.46, 0.24, 0.7, 0.36][k]),
  );
  const order = [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 4, 4, 5, 5, 5];
  return order.map((k) => kinds[k].map((v) => (r() < 0.035 ? !v : v)));
})();

function acesso(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#131a15");
  const step = 54;
  const x0 = 102;
  const y0 = 87;
  const beat = Math.floor(s.t / 1.5);
  const turn = s.p >= 1 && !isReduced() ? beat : 0;
  const col = s.px >= 0 ? Math.round((s.px - x0) / step) : -1;
  const row = s.px >= 0 ? Math.round((s.py - y0) / step) : -1;
  const over = col >= 0 && col < 15 && row >= 0 && row < 20;
  const flip = new Map<number, number>();
  for (let b = Math.max(1, turn - 40); b <= turn; b++) flip.set((b * 131) % 300, b);
  for (let r = 0; r < 20; r++) {
    for (let k = 0; k < 15; k++) {
      const born = ease(clamp((s.p * 1.5 - (r + k * 0.45) / 27) * 4));
      const id = r * 15 + k;
      const cut = flip.get(id);
      let on = roles[r][k];
      if (cut) on = !on;
      const x = x0 + k * step;
      const y = y0 + r * step;
      const cross = over && (r === row || k === col);
      const dim = over && !cross ? 0.3 : 1;
      if (on) {
        c.fillStyle = cross ? "#fff" : "#dfe6d9";
        c.globalAlpha = born * dim * (cross ? 1 : 0.86);
        dot(c, x, y, 17.5 * born);
      } else {
        c.strokeStyle = "#c4d1c0";
        c.lineWidth = 1.6;
        c.globalAlpha = born * dim * (cross ? 0.95 : 0.34);
        ring(c, x, y, cross ? 17 : 4);
      }
      if (cut === turn && turn) {
        const k2 = (s.t / 1.5) % 1;
        c.strokeStyle = bone;
        c.lineWidth = 2.4;
        c.globalAlpha = (1 - k2) * 0.9;
        ring(c, x, y, 18 + k2 * 30);
      }
    }
  }
  c.globalAlpha = 1;
  return s.p >= 1;
}

// ——— nuvem ———
const crowd = (() => {
  const r = seeded(33);
  return Array.from({ length: 820 }, () => [r() * 960, r() * 1200, r(), r() * 6.28] as const);
})();
const walls: readonly [number, number, number, number, number][] = [
  [110, 212, 740, 776, 0.5],
  [206, 330, 548, 540, 0.18],
  [302, 438, 356, 324, 0.82],
  [398, 536, 164, 128, 0.5],
];

function nuvem(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#131a15");
  const slide = (i: number): [number, number] => [s.mx * (i + 1) * -13, s.my * (i + 1) * -13];
  const gate = (i: number): [number, number] => {
    const [x, y, w, , g] = walls[i];
    const [dx, dy] = slide(i);
    return [x + w * g + dx, y + dy];
  };
  c.fillStyle = "#c4d1c0";
  for (const [x, y, k, a] of crowd) {
    const px = x + Math.cos(a + s.t * 0.22) * 13;
    const py = y + Math.sin(a + s.t * 0.27) * 13;
    const [wx, wy, ww, wh] = walls[0];
    if (px > wx - 20 && px < wx + ww + 20 && py > wy - 20 && py < wy + wh + 20) continue;
    const d = s.px >= 0 ? Math.hypot(px - s.px, py - s.py) : 999;
    c.globalAlpha = 0.2 + k * 0.5 + (d < 110 ? 0.3 : 0);
    dot(c, px, py, 2 + k * 3 + (d < 110 ? 2 : 0));
  }
  c.lineCap = "butt";
  walls.forEach(([x, y, w, h, g], i) => {
    const grow = ease(clamp(s.p * 2.1 - i * 0.3));
    const [dx, dy] = slide(i);
    if (!grow) return;
    const a = x + dx;
    const b = y + dy;
    const gx = a + w * g;
    const open = 26;
    c.strokeStyle = bone;
    c.globalAlpha = 0.42 + i * 0.17;
    c.lineWidth = 2.4 + i * 0.5;
    const run = (2 * w * Math.max(g, 1 - g) + h) * grow;
    for (const way of [1, -1]) {
      let left = run;
      const corner = way > 0 ? a + w : a;
      const first = Math.abs(corner - gx) - open;
      c.beginPath();
      c.moveTo(gx + way * open, b);
      c.lineTo(gx + way * (open + Math.min(first, left)), b);
      left -= first;
      if (left > 0) {
        c.lineTo(corner, b + Math.min(h, left));
        left -= h;
      }
      if (left > 0) c.lineTo(corner - way * Math.min(left, Math.abs(gx - corner) + 1), b + h);
      c.stroke();
    }
  });
  const [cx, cy] = [480 + s.mx * -60, 600 + s.my * -60];
  const seat = clamp((s.p - 0.7) / 0.3);
  const g0 = gate(0);
  const g1 = gate(1);
  const g2 = gate(2);
  const g3 = gate(3);
  const way: [number, number][] = [
    [480, 0],
    [480, 130],
    g0,
    [g0[0], 270],
    [g1[0], 270],
    g1,
    [g1[0], 385],
    [g2[0], 385],
    g2,
    [g2[0], 488],
    [g3[0], 488],
    g3,
    [cx, cy],
  ];
  const run = [0];
  for (let i = 1; i < way.length; i++) run.push(run[i - 1] + Math.hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
  const total = run[run.length - 1];
  const where = (m: number): [number, number] => {
    let i = 1;
    while (i < way.length - 1 && run[i] < m) i++;
    const k = clamp((m - run[i - 1]) / (run[i] - run[i - 1] || 1));
    return [mix(way[i - 1][0], way[i][0], k), mix(way[i - 1][1], way[i][1], k)];
  };
  c.fillStyle = bone;
  for (let k = 0; k < 26; k++) {
    const m = ((k / 26) * total + s.t * 70) % total;
    c.globalAlpha = seat * clamp(m / 90) * 0.95;
    const [wx, wy] = where(m);
    dot(c, wx, wy, 5);
  }
  c.globalAlpha = seat;
  dot(c, cx, cy, 24);
  c.strokeStyle = bone;
  c.lineWidth = 2;
  c.globalAlpha = seat * 0.5;
  ring(c, cx, cy, 36);
  c.globalAlpha = 1;
  return s.p > 0.3;
}

// ——— coleta ———
const sources = (() => {
  const r = seeded(12);
  const n = 46;
  const xs = Array.from({ length: n }, () => 70 + r() * 820).sort((a, b) => a - b);
  return xs.map((x, i) => ({ x, y: 60 + r() * 250, to: 75 + i * (810 / (n - 1)), k: r(), retry: [8, 19, 37, 20].indexOf(i) }));
})();

function coleta(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#171b24");
  const fall = ease(clamp(s.p / 0.42));
  const rows = ease(clamp((s.p - 0.36) / 0.28));
  const path = (q: (typeof sources)[number], t: number): [number, number] => {
    const y = mix(q.y, 790, t);
    const k = ease(clamp((t - 0.12) / 0.76));
    return [mix(q.x, q.to, k), y];
  };
  let near: (typeof sources)[number] | null = null;
  let best = 46;
  if (s.px >= 0) {
    for (const q of sources) {
      const t = clamp((s.py - q.y) / (790 - q.y));
      const [x] = path(q, t);
      const d = s.py > 790 ? Math.abs(q.to - s.px) : Math.abs(x - s.px);
      if (d < best && s.py > q.y - 40) {
        best = d;
        near = q;
      }
    }
  }
  const reduced = isReduced();
  for (const q of sources) {
    const hot = q === near;
    // Three delayed streams catch up independently. One gap stays open.
    const delayed = q.retry >= 0;
    const recovery = delayed && q.retry < 3 ? clamp((s.p - 0.61 - q.retry * 0.09) / 0.2) : 0;
    const end = delayed ? 0.52 + 0.48 * ease(clamp(recovery * 2)) : 1;
    const to = Math.min(fall, end);
    const recovering = recovery > 0 && recovery < 1;
    c.strokeStyle = hot || recovering ? "#fff" : "#b4c1d6";
    c.globalAlpha = near && !hot ? 0.2 : hot || recovering ? 1 : end < 1 ? 0.36 : 0.56;
    c.lineWidth = hot || recovering ? 3.4 : 1.9;
    c.beginPath();
    for (let i = 0; i <= 34; i++) {
      const [px, py] = path(q, (to * i) / 34);
      c.lineTo(px, py);
    }
    c.stroke();
    c.fillStyle = "#e9edf5";
    c.globalAlpha = near && !hot ? 0.3 : 1;
    dot(c, q.x, q.y, 5 + q.k * 5);
    if (end < 1 && fall >= end) {
      const [x, y] = path(q, end);
      c.lineWidth = 2;
      c.strokeStyle = "#e9edf5";
      ring(c, x, y, 7);
    }
    if (fall >= 1 && end === 1 && !reduced) {
      const t = (s.t * 0.13 + q.k) % 1.25;
      if (t < 1) {
        c.globalAlpha = near && !hot ? 0.25 : Math.sin(Math.PI * t);
        const [px, py] = path(q, t);
        dot(c, px, py, 4.6);
      }
    }
    for (let r = 0; r < 16; r++) {
      const born = clamp(rows * 17 - r);
      const y = 812 + r * 21.5;
      if (!born) continue;
      const missing = delayed && (recovery - 0.5) * 32 <= r;
      c.globalAlpha = born * (near && !hot ? 0.28 : 1) * (missing ? 0.8 : mix(0.95, 0.42, r / 16));
      if (missing) {
        c.strokeStyle = "#b4c1d6";
        c.lineWidth = 1.5;
        ring(c, q.to, y, 4.2);
      } else {
        c.fillStyle = hot ? "#fff" : "#d4ddeb";
        dot(c, q.to, y, 5.6);
      }
    }
  }
  c.globalAlpha = 1;
  return fall >= 1;
}

// ——— pesquisas ———
const polls = (() => {
  const r = seeded(44);
  const bell = () => r() + r() + r() + r() - 2;
  const now = 520;
  const trend = (x: number) => 800 - 150 * Math.sin(x / 118) - x * 0.42;
  const seen = Array.from({ length: 170 }, (_, i) => {
    const x = 40 + i * 2.82;
    return [x, trend(x) + bell() * 118, 3 + r() * 5.5] as const;
  });
  const paths = Array.from({ length: 74 }, () => {
    let y = trend(now);
    let v = 0;
    const p: [number, number][] = [[now, y]];
    for (let x = now + 16; x <= 912; x += 16) {
      v = v * 0.8 + bell() * 17;
      y += v - 1.6;
      p.push([x, y]);
    }
    return p;
  });
  const cut = paths[0].map((_, i) => {
    const ys = paths.map((p) => p[i][1]).sort((a, b) => a - b);
    const q = (k: number) => ys[Math.round(k * 73)];
    return [paths[0][i][0], q(0.025), q(0.1), q(0.5), q(0.9), q(0.975)] as const;
  });
  return { now, trend, seen, paths, cut };
})();

function pesquisas(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#171b24");
  const { now, trend, seen, paths, cut } = polls;
  const past = clamp(s.p / 0.5);
  const ahead = ease(clamp((s.p - 0.48) / 0.52));
  c.strokeStyle = "#b4c1d6";
  c.globalAlpha = 0.55;
  c.lineWidth = 1.6;
  c.setLineDash([3, 11]);
  c.beginPath();
  c.moveTo(now, 90);
  c.lineTo(now, 1110);
  c.stroke();
  c.setLineDash([]);
  c.fillStyle = "#b4c1d6";
  seen.forEach(([x, y, r]) => {
    const k = clamp((past * 500 - x + 40) / 40);
    if (!k) return;
    let a = 0.5;
    if (s.px >= 0 && Math.abs(x - s.px) < 34) a = 1;
    c.globalAlpha = k * a;
    dot(c, x, y, r * k);
  });
  c.strokeStyle = bone;
  c.lineWidth = 4.6;
  c.globalAlpha = 1;
  c.beginPath();
  for (let x = 40; x <= mix(40, now, past); x += 8) c.lineTo(x, trend(x));
  c.stroke();
  if (ahead) {
    const upto = 1 + Math.round(ahead * (cut.length - 1));
    const end = cut[upto - 1];
    let pick = paths[Math.floor(s.t / 1.1) % 74];
    if (s.px > now) {
      let bestDist = 1e9;
      for (const p of paths) {
        const idx = clamp(Math.round((s.px - now) / 16), 0, p.length - 1);
        const d = Math.abs(p[idx][1] - s.py);
        if (d < bestDist) {
          bestDist = d;
          pick = p;
        }
      }
    }
    paths.forEach((p) => {
      c.strokeStyle = "#aab8cf";
      c.globalAlpha = 0.2;
      c.lineWidth = 1.5;
      c.beginPath();
      for (const q of p.slice(0, upto)) c.lineTo(q[0], q[1]);
      c.stroke();
    });
    if (s.p >= 1) {
      c.strokeStyle = "#fff";
      c.globalAlpha = 0.85;
      c.lineWidth = 2.4;
      c.beginPath();
      for (const q of pick) c.lineTo(q[0], q[1]);
      c.stroke();
    }
    c.strokeStyle = bone;
    c.globalAlpha = 1;
    c.lineWidth = 4.6;
    c.beginPath();
    for (const q of cut.slice(0, upto)) c.lineTo(q[0], q[3]);
    c.stroke();
    const x = end[0] + 14;
    c.globalAlpha = ahead;
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(x, end[1]);
    c.lineTo(x, end[5]);
    c.stroke();
    c.lineWidth = 9;
    c.beginPath();
    c.moveTo(x, end[2]);
    c.lineTo(x, end[4]);
    c.stroke();
    c.fillStyle = "#171b24";
    dot(c, x, end[3], 13);
    c.lineWidth = 3.4;
    ring(c, x, end[3], 13);
  }
  c.globalAlpha = 1;
  return s.p >= 1;
}

// ——— relatórios ———
function relatorios(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#171b24");
  const cols = 22;
  const w = 37;
  const h = 29;
  const x0 = 91;
  const y0 = 270;
  const done = s.p * 760;
  const wave = s.t * 0.5;
  const reduced = isReduced();
  for (let i = 0; i < 679; i++) {
    const born = clamp((done - i) / 60);
    if (!born) continue;
    const col = i % cols;
    const row = Math.floor(i / cols);
    let x = x0 + col * w;
    let y = y0 + row * h;
    let k = 0;
    if (s.px >= 0) {
      const dx = x - s.px;
      const dy = y - s.py;
      const d = Math.hypot(dx, dy);
      if (d < 190) {
        k = (1 - d / 190) ** 2;
        x += dx * k * 0.62;
        y += dy * k * 0.62;
      }
    }
    const breath = reduced ? 0 : Math.max(0, Math.sin(col * 0.28 + row * 0.2 - wave * 2) - 0.82) * 3;
    const z = (1 + k * 1.15) * born;
    const sw = 19 * z;
    const sh = 22 * z;
    c.globalAlpha = born * Math.min(1, 0.5 + breath * 0.8 + k * 0.6);
    c.fillStyle = "#dfe5ef";
    c.fillRect(x - sw / 2, y - sh / 2, sw, sh);
    c.fillStyle = "#171b24";
    c.globalAlpha = born * (0.5 + k * 0.4);
    const lines = k > 0.2 ? 4 : 2;
    for (let l = 0; l < lines; l++) {
      c.fillRect(
        x - sw * 0.3,
        y - sh * 0.28 + l * sh * (lines === 4 ? 0.17 : 0.26),
        sw * (0.6 - (((i * 7 + l * 5) % 4) * 0.1)),
        Math.max(1.6, z * 1.3),
      );
    }
  }
  c.globalAlpha = 1;
  return true;
}

// ——— anúncios ———
const street = (() => {
  const r = seeded(9);
  const list: { x: number; w: number; base: number; h: number; roof: number; flat: boolean; wait: boolean; k: number; n: number; m: number }[] = [];
  for (let row = 0; row < 6; row++) {
    let x = 52;
    while (x < 860) {
      const w = [88, 112, 138][Math.floor(r() * 3)];
      const g = x + w > 908 ? 908 - x : w;
      if (g < 70) break;
      const h = 62 + r() * 52;
      list.push({ x, w: g, base: 212 + row * 184, h, roof: 30 + r() * 30, flat: r() < 0.2, wait: false, k: r(), n: g > 110 ? 3 : 2, m: h > 88 ? 2 : 1 });
      x += g + 20;
    }
  }
  for (const i of [4, 17, 27]) if (list[i]) list[i].wait = true;
  return list.map((q, i) => ({ ...q, at: ((i * 17) % list.length) / list.length }));
})();

function anuncios(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#0a0a0a");
  c.lineJoin = "round";
  const reduced = isReduced();
  for (const q of street) {
    const on = ease(clamp((s.p * 1.25 - q.at) / 0.2));
    const top = q.base - q.h;
    const hot = s.px >= 0 && s.px > q.x - 10 && s.px < q.x + q.w + 10 && s.py > top - q.roof - 12 && s.py < q.base + 12;
    c.strokeStyle = bone;
    c.lineWidth = hot ? 3.2 : 2;
    c.globalAlpha = hot ? 1 : q.wait ? 0.6 : 0.5;
    c.setLineDash(q.wait ? [3, 8] : []);
    c.beginPath();
    c.moveTo(q.x, q.base);
    c.lineTo(q.x, top);
    if (q.flat) {
      c.lineTo(q.x, top - 14);
      c.lineTo(q.x + q.w, top - 14);
    } else c.lineTo(q.x + q.w / 2, top - q.roof);
    c.lineTo(q.x + q.w, top);
    c.lineTo(q.x + q.w, q.base);
    c.stroke();
    c.setLineDash([]);
    const gap = q.w / q.n;
    for (let i = 0; i < q.n; i++) {
      for (let j = 0; j < q.m; j++) {
        const wx = q.x + gap * (i + 0.5);
        const wy = top + 20 + j * 38;
        const flick = reduced ? 1 : 0.86 + 0.14 * Math.sin(s.t * (0.5 + q.k) + i * 2.1 + j + q.k * 20);
        const lit = q.wait ? 0 : on * ((i + j * 2 + Math.floor(q.k * 9)) % 4 || hot ? 1 : 0.14);
        c.globalAlpha = 0.4;
        c.lineWidth = 1.4;
        c.strokeRect(wx - 9, wy - 11, 18, 23);
        if (lit) {
          c.globalAlpha = lit * flick * (hot ? 1 : 0.92);
          c.fillStyle = "#fbf6df";
          c.fillRect(wx - 9, wy - 11, 18, 23);
        }
      }
    }
  }
  for (let row = 0; row < 6; row++) {
    c.globalAlpha = 0.3;
    c.lineWidth = 1.4;
    c.beginPath();
    c.moveTo(0, 212 + row * 184);
    c.lineTo(960, 212 + row * 184);
    c.stroke();
  }
  c.globalAlpha = 1;
  return s.p >= 1;
}

const hangerPins = stops(receipts);

// The same nine locations as the exercise, turned to fit a die-cut flyer.
function panfletos(c: CanvasRenderingContext2D, s: PrintState) {
  const ink = "#161615";
  const brass = "#d1bb8f";
  const random = seeded(73);
  ground(c, "#101011");
  c.save();
  c.strokeStyle = "#5f605d";
  for (const x of [-235, 727]) {
    for (const y of [-640, 731]) {
      for (const inset of [0, 20, 28, 52]) {
        c.lineWidth = inset === 20 ? 4 : 1.8;
        c.strokeRect(x + inset, y + inset, 517 - inset * 2, 1280 - inset * 2);
      }
    }
  }
  // Fine cuts around the escutcheon and the rim of the knob.
  c.translate(532, 286);
  c.fillStyle = ink;
  dot(c, 0, 0, 136);
  c.strokeStyle = brass;
  for (const r of [132, 123, 108]) ring(c, 0, 0, r);
  c.save();
  c.rotate(.134 + s.mx * .15 - .18 * (1 - s.p) * Math.cos(s.p * 8));
  c.beginPath();
  c.roundRect(-201, -174, 402, 949, 19);
  c.moveTo(94, 0);
  c.arc(0, 0, 94, 0, 2 * Math.PI);
  c.fillStyle = "#e8e4d7";
  c.fill("evenodd");
  c.strokeStyle = ink;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(78, -51);
  c.lineTo(202, -123);
  c.stroke();

  c.save();
  c.beginPath();
  c.rect(-171, 146, 342, 508);
  c.clip();
  c.rotate(-.27);
  c.strokeStyle = "#918f84";
  c.lineWidth = 1.5;
  for (let x = -354; x < 190; x += 87) {
    for (let y = 10; y < 720; y += 132) {
      c.strokeRect(x, y, 72, 117);
      for (let j = 1; j < 5; j++) c.strokeRect(x, y + 23 * j, 36, 23);
      for (let j = 0; j < 4; j++) c.strokeRect(x + 36, y + 29 * j, 36, 29);
    }
  }
  c.restore();
  for (const [i, group] of hangerPins.entries()) {
    const reveal = ease(clamp(s.p * 2 - i / hangerPins.length));
    const x = group[0].y - 155;
    const y = group[0].x + 150;
    c.fillStyle = "#e8e4d7";
    dot(c, x, y, (group.length > 1 ? 36 : 20) * reveal);
    c.fillStyle = ink;
    dot(c, x, y, 13 * reveal);
    if (group.length > 1) {
      c.lineWidth = 3;
      for (const r of [22, 32]) ring(c, x, y, r * reveal);
    }
  }
  c.setLineDash([6, 8]);
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(-201, 686);
  c.lineTo(201, 686);
  c.stroke();
  c.setLineDash([]);
  c.font = "36px " + fontFamilies().mono;
  c.fillText("03", -171, 745);
  c.fillText("07", 123, 745);
  for (let x = -92; x < 94; x += 7) c.fillRect(x, 717, 1 + random() * 4, 30);
  c.restore();

  c.fillStyle = ink;
  dot(c, 0, 0, 111);
  c.lineWidth = 2;
  for (const r of [78, 99, 108]) ring(c, 0, 0, r);
  c.fillStyle = brass;
  for (let i = 0; i < 80; i++) {
    c.rotate(Math.PI / 40);
    c.fillRect(-1, 84, 2, 10);
  }
  for (let y = -75; y <= 75; y += 5) {
    for (let x = -75; x <= 75; x += 5) {
      if (x * x + y * y > 73 * 73) continue;
      const shade = clamp(1 - Math.hypot(x + 31, y + 29) / 108);
      dot(c, x, y, .45 + shade * 3);
    }
  }
  c.restore();
  return false;
}

// ——— leads ———
// Each dot is a new listing. Rings search the parcels around a few pins:
// where one parcel matches it lights up and becomes a row on the sheet; where none does, the ring fades.
const market = (() => {
  const r = seeded(31);
  const dots: { x: number; y: number; at: number }[] = [];
  for (let i = 0; i < 150; i++) dots.push({ x: 60 + r() * 840, y: 70 + r() * 660, at: r() });
  const spots: [number, number, boolean][] = [
    [190, 170, true], [520, 120, false], [780, 230, true], [330, 360, true], [640, 420, false],
    [150, 560, true], [470, 610, true], [800, 600, false], [330, 690, true],
  ];
  let row = 0;
  const targets = spots.map(([x, y, ok], i) => {
    const parcels = Array.from({ length: 5 }, (_, j) => {
      const a = (j / 5) * Math.PI * 2 + r() * 0.8;
      return { a, d: 34 + r() * 26 };
    });
    return { x, y, ok, parcels, hit: Math.floor(r() * 5), start: 0.2 + i * 0.05, row: ok ? row++ : -1, w: 280 + r() * 420 };
  });
  return { dots, targets, rows: row };
})();

function leads(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#0c0c0d");
  const reduced = isReduced();
  c.lineJoin = "round";
  c.fillStyle = bone;
  for (const d of market.dots) {
    const born = ease(clamp((s.p * 1.6 - d.at * 0.6) / 0.25));
    if (!born) continue;
    c.globalAlpha = 0.34 * born;
    dot(c, d.x, d.y, 2.6);
  }
  const sheetTop = 830;
  c.strokeStyle = bone;
  c.globalAlpha = 0.3;
  c.lineWidth = 1.4;
  c.beginPath();
  c.moveTo(60, sheetTop);
  c.lineTo(900, sheetTop);
  c.stroke();
  for (let i = 0; i < market.rows; i++) {
    const y = sheetTop + 52 + i * 52;
    c.globalAlpha = 0.16;
    c.beginPath();
    c.moveTo(60, y + 18);
    c.lineTo(900, y + 18);
    c.stroke();
  }
  for (const q of market.targets) {
    const grow = ease(clamp((s.p - q.start) / 0.12));
    if (!grow) continue;
    const decide = ease(clamp((s.p - q.start - 0.12) / 0.08));
    const hot = s.px >= 0 && Math.hypot(s.px - q.x, s.py - q.y) < 80;
    const spin = reduced ? 0 : s.t * 0.12 * (q.ok ? 1 : -1);
    const fade = q.ok ? 1 : 1 - decide * 0.65;
    c.strokeStyle = bone;
    c.lineWidth = hot ? 2.6 : 1.6;
    c.globalAlpha = (hot ? 1 : 0.7) * fade;
    c.setLineDash(q.ok ? [] : [4, 7]);
    ring(c, q.x, q.y, 70 * grow);
    c.setLineDash([]);
    c.globalAlpha = 0.9 * fade;
    c.fillStyle = bone;
    dot(c, q.x, q.y, 4);
    q.parcels.forEach((pc, j) => {
      const a = pc.a + spin;
      const px = q.x + Math.cos(a) * pc.d * grow;
      const py = q.y + Math.sin(a) * pc.d * grow;
      const match = q.ok && j === q.hit;
      c.globalAlpha = (match ? 0.55 + 0.45 * decide : 0.55 * (1 - decide * 0.6)) * fade;
      c.lineWidth = 1.4;
      c.strokeRect(px - 7, py - 7, 14, 14);
      if (match && decide) {
        c.globalAlpha = decide;
        c.fillStyle = "#fbf6df";
        c.fillRect(px - 7, py - 7, 14, 14);
        const y = sheetTop + 52 + q.row * 52;
        const fill = ease(clamp((s.p - q.start - 0.2) / 0.14));
        if (fill) {
          c.globalAlpha = (hot ? 0.7 : 0.22) * fill;
          c.setLineDash([2, 6]);
          c.beginPath();
          c.moveTo(px, py + 7);
          c.lineTo(px, mix(py + 7, y, fill));
          c.stroke();
          c.setLineDash([]);
          c.globalAlpha = (hot ? 1 : 0.85) * fill;
          c.fillRect(60, y - 4, 16, 16);
          c.globalAlpha = (hot ? 0.9 : 0.5) * fill;
          c.fillRect(96, y + 2, q.w * fill, 5);
        }
      }
    });
  }
  c.globalAlpha = 1;
  return s.p >= 1;
}

// ——— trecho ———
const posts5 = (() => {
  const r = seeded(61);
  return Array.from({ length: 40 }, () => ({ w: [0.42 + r() * 0.4, 0.3 + r() * 0.5] as [number, number], net: Math.floor(r() * 5) }));
})();

function trecho(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#191815");
  const reduced = isReduced();
  const X = 100;
  const Y = 86;
  const W = 760;
  const H = 600;
  const rowH = 100;
  const pageY = s.p < 1 || reduced ? 0 : s.t * 26;
  const scan = Y + 78 + (H - 110) * ease(clamp(s.p / 0.82));
  c.strokeStyle = bone;
  c.globalAlpha = 0.75;
  c.lineWidth = 2.4;
  c.beginPath();
  c.roundRect(X, Y, W, H, 16);
  c.stroke();
  c.globalAlpha = 0.4;
  c.beginPath();
  c.moveTo(X, Y + 52);
  c.lineTo(X + W, Y + 52);
  c.stroke();
  c.fillStyle = bone;
  for (let i = 0; i < 3; i++) {
    c.globalAlpha = 0.6;
    dot(c, X + 30 + i * 23, Y + 26, 5.4);
  }
  c.globalAlpha = 0.24;
  c.beginPath();
  c.roundRect(X + 150, Y + 16, W - 300, 20, 10);
  c.fill();
  c.save();
  c.beginPath();
  c.rect(X + 2, Y + 54, W - 4, H - 57);
  c.clip();
  const first = Math.floor(pageY / rowH);
  for (let k = first; k < first + 7; k++) {
    const q = posts5[k % 40];
    const y = Y + 112 + k * rowH - pageY;
    const seen = y < scan;
    const hot = s.px > X && s.px < X + W && Math.abs(s.py - y) < rowH / 2;
    c.globalAlpha = hot ? 1 : seen ? 0.92 : 0.3;
    c.fillStyle = bone;
    dot(c, X + 62, y, 22);
    c.fillRect(X + 110, y - 15, (W - 170) * q.w[0], 9);
    c.globalAlpha *= 0.6;
    c.fillRect(X + 110, y + 6, (W - 170) * q.w[1], 9);
  }
  c.restore();
  c.globalAlpha = s.p < 1 ? 1 : 0.8;
  c.fillStyle = "#fff";
  c.fillRect(X - 26, (s.p < 1 ? scan : Y + H - 32) - 1.5, W + 52, 3);
  const total = Math.min(105, Math.floor(ease(s.p) * 70 + (s.p >= 1 && !reduced ? (pageY / rowH) * 2 : 0)));
  const stack = [0, 0, 0, 0, 0];
  for (let i = 0; i < total; i++) {
    const col = posts5[i % 40].net;
    const n = stack[col]++;
    if (n > 20) continue;
    const x = X + 44 + col * 168 + ((n % 3) - 1) * 34;
    const y = 1112 - Math.floor(n / 3) * 34;
    const fall = i === total - 1 && s.p >= 1 ? ease(clamp((((pageY / rowH) * 2) % 1) * 1.6)) : 1;
    c.globalAlpha = 0.95 - (col % 2) * 0.12;
    c.fillStyle = bone;
    dot(c, x, mix(Y + H, y, fall), 13);
  }
  c.strokeStyle = bone;
  c.globalAlpha = 0.45;
  c.lineWidth = 2;
  for (let col = 0; col < 5; col++) {
    const x = X + 44 + col * 168;
    c.beginPath();
    c.moveTo(x - 62, 866);
    c.lineTo(x - 62, 1136);
    c.lineTo(x + 62, 1136);
    c.lineTo(x + 62, 866);
    c.stroke();
  }
  c.globalAlpha = 1;
  return s.p >= 1;
}

// ——— rasc ———
const pad = (() => {
  const r = seeded(70);
  return Array.from({ length: 15 }, (_, i) => {
    const end = i % 5 === 4 ? 0.45 : i === 14 ? 0.3 : 0.78 + r() * 0.2;
    const words: [number, number][] = [];
    let x = 0;
    while (x < end) {
      const w = 0.03 + r() * 0.1;
      words.push([x, Math.min(end, x + w)]);
      x += w + 0.022;
    }
    return { words, end, k: r() * 9 };
  });
})();

function rasc(c: CanvasRenderingContext2D, s: PrintState) {
  ground(c, "#191815");
  const X = 124;
  const W = 712;
  const top = 150;
  const gap = 66;
  c.strokeStyle = bone;
  c.lineCap = "round";
  c.lineJoin = "round";
  const head = s.p * 15.2;
  let cx = X;
  let cy = top;
  pad.forEach((q, i) => {
    const heard = clamp(head - i);
    if (!heard) return;
    const set = ease(clamp((head - i - 1) / 3.6));
    const y = top + i * gap;
    const hot = s.px >= 0 && Math.abs(s.py - y) < gap / 2;
    const loose = hot ? Math.max(1 - set, 0.75) : 1 - set;
    const amp = mix(0, 30, loose);
    q.words.forEach(([a, b], j) => {
      const next = q.words[j + 1]?.[0] ?? b;
      for (const [from, to, alpha] of [
        [a, b, 1],
        [b, next, loose],
      ] as const) {
        const z = Math.min(to, heard * q.end);
        if (z <= from || alpha < 0.02) continue;
        c.globalAlpha = alpha * mix(0.95, 0.78, set);
        c.lineWidth = mix(8.5, 3, loose);
        c.beginPath();
        for (let x = from; x <= z + 0.0001; x += 0.0045) {
          const n = x * W;
          c.lineTo(
            X + n,
            y +
              amp *
                Math.sin(n * 0.17 + q.k + s.t * 5 * loose) *
                Math.sin(n * 0.023 + q.k * 2 + s.t * 0.8) *
                (0.55 + 0.45 * Math.sin(n * 0.061 + q.k)),
          );
        }
        c.stroke();
      }
    });
    cx = X + W * q.end * heard + 20;
    cy = y;
  });
  c.globalAlpha = isReduced() || s.p < 1 || s.t % 1.1 < 0.62 ? 1 : 0;
  c.fillStyle = "#fff";
  c.fillRect(cx, cy - 24, 5, 48);
  c.globalAlpha = 1;
  return true;
}

const painters: Record<ArtKind, (c: CanvasRenderingContext2D, s: PrintState) => boolean> = {
  atlantic,
  manaus,
  saep,
  rotas,
  acesso,
  nuvem,
  coleta,
  comments,
  pesquisas,
  relatorios,
  timbr,
  anuncios,
  panfletos,
  leads,
  trecho,
  rasc,
};

export function mountPrint(canvas: HTMLCanvasElement, kind: ArtKind): MountedPrint | null {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  if (!visBound && typeof document !== "undefined") {
    visBound = true;
    document.addEventListener("visibilitychange", wake);
  }
  const box = canvas.closest(".print") || canvas;
  const reduced = isReduced();
  const a: MountedPrint = {
    canvas,
    ctx,
    kind,
    paint: painters[kind],
    s: { p: reduced ? 1 : 0, mx: 0, my: 0, t: 0, px: -1, py: -1, scale: 1 },
    tx: 0,
    ty: 0,
    born: performance.now(),
    dirty: true,
    more: false,
    on: false,
    off: () => {},
    set: (p: number) => {
      if (Math.abs(p - a.s.p) > 0.0005 || (p === 1 && a.s.p < 1)) {
        a.s.p = p;
        a.dirty = true;
        wake();
      }
    },
    touch: () => {
      a.dirty = true;
      wake();
    },
    play: (ms = 1900) => {
      if (isReduced()) {
        a.set(1);
        return;
      }
      const from = performance.now();
      const step = (now: number) => {
        if (!canvas.isConnected) return;
        const t = clamp((now - from) / ms);
        a.set(kind === "manaus" || kind === "coleta" ? t : ease(t));
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    },
  };

  const fit = () => {
    const want = Math.min(1, Math.max(0.4, (Math.ceil((canvas.clientWidth * Math.min(devicePixelRatio, 2)) / 48) * 48) / 960));
    if (want !== a.s.scale) {
      a.s.scale = want;
      canvas.width = Math.round(960 * want);
      canvas.height = Math.round(1200 * want);
      a.ctx.setTransform(want, 0, 0, want, 0, 0);
      a.dirty = true;
    }
  };
  const size = new ResizeObserver(() => {
    fit();
    wake();
  });
  fit();
  size.observe(canvas);

  const eye = new IntersectionObserver(([e]) => {
    a.on = e.isIntersecting;
    a.dirty = true;
    wake();
  });
  eye.observe(canvas);

  const onMove = (e: Event) => {
    const pe = e as PointerEvent;
    if (pe.pointerType === "touch") return;
    const r = canvas.getBoundingClientRect();
    a.s.px = ((pe.clientX - r.left) / r.width) * 960;
    a.s.py = ((pe.clientY - r.top) / r.height) * 1200;
    if (!isReduced()) {
      a.tx = a.s.px / 960 - 0.5;
      a.ty = a.s.py / 1200 - 0.5;
    }
    a.touch();
  };
  const onLeave = () => {
    a.tx = a.ty = 0;
    a.s.px = a.s.py = -1;
    a.touch();
  };
  const onDown = (e: Event) => {
    const pe = e as PointerEvent;
    if (pe.pointerType !== "touch") return;
    const r = canvas.getBoundingClientRect();
    a.s.px = ((pe.clientX - r.left) / r.width) * 960;
    a.s.py = ((pe.clientY - r.top) / r.height) * 1200;
    a.touch();
  };

  box.addEventListener("pointermove", onMove);
  box.addEventListener("pointerleave", onLeave);
  box.addEventListener("pointerdown", onDown);

  a.off = () => {
    eye.disconnect();
    size.disconnect();
    box.removeEventListener("pointermove", onMove);
    box.removeEventListener("pointerleave", onLeave);
    box.removeEventListener("pointerdown", onDown);
    prints.delete(a);
  };

  a.paint(a.ctx, a.s);
  prints.add(a);
  return a;
}

export function findPrint(canvas: HTMLCanvasElement): MountedPrint | undefined {
  for (const a of prints) {
    if (a.canvas === canvas) return a;
  }
  return undefined;
}

export function touchAllPrints() {
  for (const a of prints) a.touch();
}
