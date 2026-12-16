const rad = Math.PI / 180;
const tilt = -14 * rad;
const roll = -12 * rad;
type Point = [number, number, number];

// Same orthographic camera as brand/atlas.mjs. Positive depth faces the viewer.
export function sphere(lon: number, lat: number): Point {
  const x = Math.cos(lat) * Math.cos(lon + 20 * rad);
  const y = Math.cos(lat) * Math.sin(lon + 20 * rad);
  const z = Math.sin(lat);
  const north = z * Math.cos(tilt) + x * Math.sin(tilt);
  return [
    y * Math.cos(roll) - north * Math.sin(roll),
    -north * Math.cos(roll) - y * Math.sin(roll),
    x * Math.cos(tilt) - z * Math.sin(tilt),
  ];
}

export function camera(yaw: number, pitch: number) {
  const a = Math.sin(yaw),
    b = Math.cos(yaw),
    c = Math.sin(pitch),
    d = Math.cos(pitch);
  return ([x, y, z]: Point): Point => {
    const depth = z * b - x * a;
    return [270 + 178 * (x * b + z * a), 200 + 178 * (y * d + depth * c), depth * d - y * c];
  };
}

function land(bytes: ArrayBuffer) {
  const data = new DataView(bytes);
  const points: Point[] = [];
  for (let offset = 0; offset < data.byteLength; offset += 2) {
    const i = data.getUint16(offset, true);
    points.push(
      sphere(2 * Math.PI * ((i * 0.61803398875) % 1) - Math.PI, Math.asin(((i + 0.5) * 2) / 51000 - 1)),
    );
  }
  return points;
}

function graticule() {
  const lines: Point[][] = [];
  for (let lon = -180; lon < 180; lon += 15)
    lines.push(Array.from({ length: 91 }, (_, i) => sphere(lon * rad, (i * 2 - 90) * rad)));
  for (let lat = -75; lat <= 75; lat += 15)
    lines.push(Array.from({ length: 181 }, (_, i) => sphere(i * 2 * rad, lat * rad)));
  return lines;
}

export function startOrbit(root: HTMLElement, canvas: HTMLCanvasElement, cities: Point[]) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const abort = new AbortController();
  const options = { signal: abort.signal };
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const route = root.querySelector<SVGPathElement>(".atlas-route")!;
  const leaders = root.querySelector<SVGPathElement>(".atlas-callout")!;
  const markers = root.querySelectorAll<SVGGElement>("[data-pin]");
  const targets = root.querySelectorAll<HTMLElement>(".atlas-place");
  const signal = root.querySelector<SVGPathElement>(".atlas-signal")!;
  const lines = graticule();
  let points: Point[] = [];
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    frame = 0,
    last = 0,
    started = 0,
    timer = 0;
  let visible = false;

  function paint(yaw: number, pitch: number, progress: number) {
    if (!ctx) return;
    const project = camera(yaw, pitch);
    const [[ax, ay], [bx, by]] = cities.map(project);
    const cx = 221 + (ax + bx - 543.93) / 2,
      cy = 138 + (ay + by - 387.93) / 2;
    route.setAttribute("d", `M${ax} ${ay} Q${cx} ${cy} ${bx} ${by}`);
    leaders.setAttribute("d", `M${ax} ${ay} L134.65 329.9H1 M${bx} ${by} L396.28 71.03H539`);
    cities.forEach((point, i) => {
      const [px, py] = project(point);
      markers[i].setAttribute("transform", `translate(${px} ${py})`);
      targets[i].style.setProperty("--pin-x", px / 5.4 + "%");
      targets[i].style.setProperty("--pin-y", py / 4 + "%");
    });
    const t = progress,
      u = 1 - t;
    const sx = u * u * ax + 2 * t * u * cx + t * t * bx;
    const sy = u * u * ay + 2 * t * u * cy + t * t * by;
    const angle = Math.atan2(u * (cy - ay) + t * (by - cy), u * (cx - ax) + t * (bx - cx));
    signal.setAttribute("transform", `translate(${sx} ${sy}) rotate(${angle / rad})`);
    signal.setAttribute("opacity", String(Math.sin(t * Math.PI) ** 2));
    ctx.setTransform(canvas.width / 540, 0, 0, canvas.height / 400, 0, 0);
    ctx.clearRect(0, 0, 540, 400);
    ctx.strokeStyle = ctx.fillStyle = "#fff";
    ctx.lineWidth = 0.65;
    ctx.globalAlpha = 0.34;
    ctx.beginPath();
    ctx.arc(270, 200, 178, 0, 2 * Math.PI);
    for (let i = 0; i < 360; i += 3) {
      const size = i % 30 === 0 ? 5 : i % 15 === 0 ? 3 : 1.6;
      const dx = Math.cos(i * rad),
        dy = Math.sin(i * rad);
      ctx.moveTo(270 + 184 * dx, 200 + 184 * dy);
      ctx.lineTo(270 + (184 + size) * dx, 200 + (184 + size) * dy);
    }
    ctx.stroke();
    ctx.globalAlpha = 0.17;
    ctx.beginPath();
    for (const line of lines) {
      let drawing = false;
      for (const point of line) {
        const [px, py, z] = project(point);
        if (z <= 0) {
          drawing = false;
          continue;
        }
        if (drawing) ctx.lineTo(px, py);
        else ctx.moveTo(px, py);
        drawing = true;
      }
    }
    ctx.stroke();
    // Batch the dots by luminance to keep the canvas draw count small.
    const bins = Array.from({ length: 9 }, () => new Path2D());
    for (const point of points) {
      const [px, py, z] = project(point);
      if (z <= 0) continue;
      const light = Math.max(0, 0.66 * z - (0.32 * (px - 270)) / 178 - (0.52 * (py - 200)) / 178);
      const r = 0.09 + 0.82 * Math.pow(z, 0.42) + light * 0.12;
      const path = bins[Math.round(light * 8)];
      path.moveTo(px + r, py);
      path.arc(px, py, r, 0, 2 * Math.PI);
    }
    bins.forEach((path, i) => {
      ctx.globalAlpha = Math.min(1, 0.33 + (0.69 * i) / 8);
      ctx.fill(path);
    });
  }

  function wake() {
    if (!frame && visible && !document.hidden && !reduce.matches && points.length)
      frame = requestAnimationFrame(draw);
  }
  function draw(now: number) {
    frame = 0;
    // Ambient drift needs fewer frames than direct manipulation.
    if (!tx && !ty && Math.abs(x) + Math.abs(y) < 0.0001 && now - last < 32) {
      wake();
      return;
    }
    const k = 1 - Math.exp(-Math.min(50, now - last) / 150);
    last = now;
    x += (tx - x) * k;
    y += (ty - y) * k;
    const age = now - started;
    const drift = age < 4000 ? Math.sin((Math.PI * age) / 4000) ** 2 : 0;
    paint(x + 0.009 * drift, y, Math.max(0, Math.min(1, (age - 900) / 2250)));
    root.classList.add("orbit-ready");
    if (age < 4000 || Math.abs(tx - x) + Math.abs(ty - y) > 0.00008) wake();
  }
  function reset() {
    tx = ty = 0;
    wake();
  }
  function pulse() {
    started = performance.now();
    wake();
    timer = window.setTimeout(pulse, 12000);
  }
  function sync() {
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame = 0;
    if (!visible || document.hidden || reduce.matches) {
      x = y = tx = ty = 0;
      if (points.length) paint(0, 0, 0);
      root.classList.remove("orbit-ready");
      return;
    }
    if (!points.length) return;
    pulse();
  }
  root.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch" || reduce.matches) return;
      const box = root.getBoundingClientRect();
      tx = ((e.clientX - box.left - box.width / 2) / box.width) * 0.105;
      ty = ((e.clientY - box.top - box.height / 2) / box.height) * 0.066;
      wake();
    },
    options,
  );
  root.addEventListener("pointerleave", reset, options);
  reduce.addEventListener("change", sync, options);
  document.addEventListener("visibilitychange", sync, options);
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  });
  observer.observe(root);
  async function load() {
    const response = await fetch("/atlantic-land.bin", options);
    if (!response.ok) return;
    const bytes = await response.arrayBuffer();
    if (
      abort.signal.aborted ||
      !bytes.byteLength ||
      bytes.byteLength % 2 ||
      response.headers.get("content-type")?.includes("text/html")
    )
      return;
    points = land(bytes);
    sync();
  }
  if (!reduce.matches) void load().catch(() => {});
  else
    reduce.addEventListener(
      "change",
      () => {
        void load().catch(() => {});
      },
      { ...options, once: true },
    );
  return () => {
    abort.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    clearTimeout(timer);
  };
}
