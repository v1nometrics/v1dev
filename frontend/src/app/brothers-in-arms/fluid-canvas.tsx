"use client";

import { useEffect, useRef } from "react";

const accents = [
  [0.31, 1.84, 4.22, 8.18, 11.72, 13.58, 16.15, 18.14, 20.42, 24.27, 27.81, 28.78],
  [0.4, 2.6, 5.14, 7.7, 10.4, 12.47, 16.2, 16.45, 18.8, 22.57, 25.2, 28.6],
  [0.28, 3.8, 6.1, 8.48, 9.05, 12.51, 16.34, 20.3, 21.64, 24.17, 27.32, 28.69],
];

const VERT = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = a_pos * 0.5 + 0.5;
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// Domain-warped three-stream fluid & acoustic interference shader.
// Study 0: Confluence (pigment & molten copper in dark petrol water)
// Study 1: Resonance (caustic light refracting through fluted dark glass)
// Study 2: Afterglow (harmonic string interference ripples over ink)
const FRAG = `
precision highp float;
varying vec2 v_uv;
uniform vec2 u_res;
uniform float u_time;
uniform float u_study;
uniform float u_pulse;
uniform vec2 u_pointer;
uniform vec2 u_vel;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

mat2 rot = mat2(0.80, 0.60, -0.60, 0.80);

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p = rot * p * 2.03 + vec2(1.7, 9.2);
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = v_uv;
  float aspect = u_res.x / max(u_res.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Subtle viscous pointer wake
  vec2 ptr = (u_pointer - 0.5) * vec2(aspect, 1.0);
  float dPtr = length(p - ptr);
  vec2 wake = u_vel * exp(-dPtr * 3.4) * 0.42;
  float rippleWake = sin(dPtr * 22.0 - u_time * 3.2) * exp(-dPtr * 4.5) * length(u_vel) * 0.22;
  p += wake;

  float t = u_time * 0.11;

  // Weighting across the 3 studies (0, 1, 2)
  float w0 = clamp(1.0 - abs(u_study - 0.0), 0.0, 1.0);
  float w1 = clamp(1.0 - abs(u_study - 1.0), 0.0, 1.0);
  float w2 = clamp(1.0 - abs(u_study - 2.0), 0.0, 1.0);

  // --- STUDY 0: CONFLUENCE (Three converging pigment currents) ---
  vec2 q = vec2(
    fbm(p * 1.85 + vec2(0.0, t * 0.8)),
    fbm(p * 1.85 + vec2(5.2, -t * 0.65))
  );
  vec2 r = vec2(
    fbm(p * 2.4 + 3.2 * q + vec2(1.7, 9.2) + 0.45 * t),
    fbm(p * 2.4 + 3.2 * q + vec2(8.3, 2.8) - 0.38 * t)
  );
  float f = fbm(p * 2.1 + 3.4 * r + rippleWake);

  // Three diagonal stream ridges representing the three founders coalescing
  float ridgeA = exp(-abs(p.x * 0.85 - p.y * 0.55 - 0.22 + (q.x - 0.5) * 0.75) * 4.2);
  float ridgeB = exp(-abs(p.x * 0.75 + p.y * 0.35 - 0.34 + (r.y - 0.5) * 0.85) * 4.6);
  float ridgeC = exp(-abs(p.x * 0.95 - p.y * 0.12 - 0.28 + (f - 0.5) * 0.90) * 5.4);
  float confluence = clamp((ridgeA * ridgeB + ridgeC * 0.65) * 1.55, 0.0, 1.0);

  vec3 abyss = vec3(0.026, 0.031, 0.036);
  vec3 midnight = vec3(0.055, 0.108, 0.142);
  vec3 petrol = vec3(0.092, 0.235, 0.268);
  vec3 copper = vec3(0.765, 0.445, 0.255);
  vec3 amber = vec3(0.955, 0.755, 0.525);

  vec3 col0 = mix(abyss, midnight, smoothstep(0.15, 0.78, f));
  col0 = mix(col0, petrol, smoothstep(0.28, 0.88, length(q)) * 0.82);
  float vein = pow(clamp(f * 1.18, 0.0, 1.0), 3.1) * (0.55 + 0.75 * confluence);
  col0 = mix(col0, copper, clamp(vein * (1.15 + u_pulse * 0.55), 0.0, 0.92));
  float filament = smoothstep(0.68, 0.96, f * 0.74 + confluence * 0.42);
  col0 += amber * filament * (0.42 + u_pulse * 0.48);

  // --- STUDY 1: RESONANCE (Fluted architectural glass & caustic light) ---
  float flute = sin((p.x + r.x * 0.18) * 38.0 + t * 2.0) * 0.5 + 0.5;
  float glassRefract = fbm(vec2(p.x * 4.5 + flute * 0.28, p.y * 1.6 - t * 0.7));
  vec3 col1 = mix(abyss, vec3(0.058, 0.165, 0.195), smoothstep(0.2, 0.85, glassRefract));
  col1 += vec3(0.12, 0.34, 0.39) * pow(flute, 4.0) * smoothstep(0.3, 0.9, glassRefract) * 0.75;
  float amberCaustic = pow(smoothstep(0.48, 0.95, glassRefract * (0.7 + 0.3 * flute)), 2.4);
  col1 += mix(copper, amber, 0.55) * amberCaustic * (0.62 + u_pulse * 0.5);

  // --- STUDY 2: AFTERGLOW (Three harmonic string wave sources on dark ink) ---
  vec2 s1 = vec2(0.28 * aspect, 0.12);
  vec2 s2 = vec2(0.36 * aspect, -0.16);
  vec2 s3 = vec2(0.18 * aspect, -0.02);
  float wv =
    sin(length(p - s1 + q * 0.08) * 26.0 - u_time * 1.55) * exp(-length(p - s1) * 1.35) +
    sin(length(p - s2 + r * 0.08) * 29.0 - u_time * 1.35 + 1.4) * exp(-length(p - s2) * 1.45) +
    sin(length(p - s3 + q * 0.06) * 22.0 - u_time * 1.75 + 2.8) * exp(-length(p - s3) * 1.35);
  float crest = smoothstep(0.22, 1.45, wv + rippleWake * 2.5);
  vec3 col2 = mix(abyss, vec3(0.065, 0.11, 0.13), smoothstep(-0.8, 1.0, wv) * 0.6);
  col2 += mix(copper, amber, crest) * pow(crest, 1.85) * (0.72 + u_pulse * 0.55);

  vec3 col = col0 * w0 + col1 * w1 + col2 * w2;

  // Keep the editorial reading channel calm (left on desktop, lower half on mobile)
  float desktopMask = smoothstep(0.06, 0.62, uv.x);
  float mobileMask = smoothstep(0.18, 0.78, uv.y);
  float layoutMix = step(0.82, aspect);
  float calm = mix(0.22 + 0.78 * mobileMask, 0.14 + 0.86 * desktopMask, layoutMix);
  col *= calm;

  // Subtle top/bottom vignette + anti-banding film dither
  col *= smoothstep(0.0, 0.16, uv.y) * smoothstep(1.0, 0.80, uv.y);
  col += (hash(gl_FragCoord.xy + fract(u_time)) - 0.5) * 0.012;

  gl_FragColor = vec4(max(col, vec3(0.0)), 0.86);
}
`;

type Props = {
  index: number;
  score: React.RefObject<HTMLAudioElement | null>;
  playing: boolean;
};

export function FluidCanvas({ index, score, playing }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const targetStudy = useRef(index);
  const playingRef = useRef(playing);

  useEffect(() => {
    targetStudy.current = index;
  }, [index]);

  useEffect(() => {
    playingRef.current = playing;
  }, [playing]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;

    const gl = (canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: false }) ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;
    if (!gl) return;

    function compile(type: number, source: string) {
      const shader = gl!.createShader(type);
      if (!shader) return null;
      gl!.shaderSource(shader, source);
      gl!.compileShader(shader);
      if (!gl!.getShaderParameter(shader, gl!.COMPILE_STATUS)) {
        gl!.deleteShader(shader);
        return null;
      }
      return shader;
    }

    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_pos");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(program, "u_res");
    const uTime = gl.getUniformLocation(program, "u_time");
    const uStudy = gl.getUniformLocation(program, "u_study");
    const uPulse = gl.getUniformLocation(program, "u_pulse");
    const uPointer = gl.getUniformLocation(program, "u_pointer");
    const uVel = gl.getUniformLocation(program, "u_vel");

    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let visible = true;
    let currentStudy = targetStudy.current;
    let ptrX = 0.68;
    let ptrY = 0.48;
    let targetPtrX = 0.68;
    let targetPtrY = 0.48;
    let velX = 0;
    let velY = 0;
    const start = performance.now();

    function render(now: number) {
      frame = 0;
      const elapsed = (now - start) / 1000;
      currentStudy += (targetStudy.current - currentStudy) * 0.065;

      const dx = targetPtrX - ptrX;
      const dy = targetPtrY - ptrY;
      ptrX += dx * 0.08;
      ptrY += dy * 0.08;
      velX = velX * 0.92 + dx * 0.35;
      velY = velY * 0.92 + dy * 0.35;

      const activeIdx = targetStudy.current;
      const audioTime = playingRef.current ? (score.current?.currentTime ?? 0) : 0;
      const pulse = playingRef.current
        ? accents[activeIdx].reduce((acc, beat) => {
            const d = (audioTime - beat + 32) % 32;
            return acc + Math.exp(-d * 1.65) * (1 - Math.exp(-d * 12));
          }, 0)
        : 0.12 + 0.08 * Math.sin(elapsed * 0.7);

      gl!.viewport(0, 0, canvas!.width, canvas!.height);
      gl!.uniform2f(uRes, canvas!.width, canvas!.height);
      gl!.uniform1f(uTime, motion.matches ? 4.2 : elapsed);
      gl!.uniform1f(uStudy, motion.matches ? targetStudy.current : currentStudy);
      gl!.uniform1f(uPulse, motion.matches ? 0.15 : pulse);
      gl!.uniform2f(uPointer, ptrX, 1.0 - ptrY);
      gl!.uniform2f(uVel, velX, -velY);
      gl!.drawArrays(gl!.TRIANGLES, 0, 6);

      if (!motion.matches && visible && !document.hidden) {
        frame = requestAnimationFrame(render);
      }
    }

    function sync() {
      cancelAnimationFrame(frame);
      if (visible && !document.hidden) {
        frame = requestAnimationFrame(render);
      }
    }

    const resize = new ResizeObserver(() => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const scale = w < 700 ? Math.min(devicePixelRatio, 1.0) : Math.min(devicePixelRatio, 1.35);
      canvas.width = Math.max(1, Math.round(w * scale));
      canvas.height = Math.max(1, Math.round(h * scale));
      sync();
    });

    const inView = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        targetPtrX = (e.clientX - rect.left) / rect.width;
        targetPtrY = (e.clientY - rect.top) / rect.height;
      }
    };

    resize.observe(canvas);
    inView.observe(canvas);
    window.addEventListener("pointermove", onMove, { passive: true });
    motion.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      inView.disconnect();
      window.removeEventListener("pointermove", onMove);
      motion.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [score]);

  return <canvas ref={ref} className="bia-fluid" aria-hidden="true" />;
}
