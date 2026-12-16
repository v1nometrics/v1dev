"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { subsectors } from "@/data/pim-dea.json";
import observations from "@/data/pim-obs.json";

/**
 * Project drawings. Static SVG first; the motion lives in marks.css and is driven by
 * three attributes this component sets: data-seen (draw-in once), data-live (ambient
 * loops only while visible) and data-hot (hover or focus on the card), plus --mx/--my
 * for a restrained pointer parallax. Reduced motion keeps the drawings still.
 */

const sequence = (n: number) => Array.from({ length: n }, (_, i) => i);
const vars = (v: Record<string, string | number>) => v as CSSProperties;
function Layer({ depth, children }: { depth: number; children: ReactNode }) {
  return (
    <g className="layer" style={vars({ "--d": depth })}>
      {children}
    </g>
  );
}

function Network() {
  const columns = [
    [14, 28, 42],
    [5, 16, 28, 40, 51],
    [10, 22, 34, 46],
    [19, 37],
  ];
  const x = [8, 34, 62, 88];
  let n = 0;
  const route = "M8 28 34 16 62 34 88 19";
  return (
    <>
      <Layer depth={0.7}>
        <g className="edges">
          {columns.slice(0, -1).map((ys, i) => (
            <path
              key={i}
              pathLength="1"
              style={vars({ "--col": i })}
              opacity=".42"
              d={ys
                .map((y) => columns[i + 1].map((to) => `M${x[i]} ${y}L${x[i + 1]} ${to}`).join(""))
                .join("")}
            />
          ))}
        </g>
        <path className="route" d={route} />
        <path className="comet" pathLength="100" d={route} />
      </Layer>
      <Layer depth={1.7}>
        {columns.map((ys, i) =>
          ys.map((y) => (
            <circle
              key={i + "-" + y}
              className="node"
              style={vars({ "--i": n++, "--col": i })}
              cx={x[i]}
              cy={y}
              r={i === 3 ? 3.2 : 2.6}
              stroke="var(--bg-primary)"
              fill="currentColor"
            />
          )),
        )}
      </Layer>
    </>
  );
}

function Estimates() {
  return (
    <>
      <Layer depth={0.8}>
        <path opacity=".6" strokeDasharray="2 3" d="M4 50H93M41 6V51M72 6V51" />
      </Layer>
      <Layer depth={1.6}>
        {sequence(11).map((i) => (
          <path
            key={i}
            className="band"
            opacity={i === 5 ? 1 : 0.3 + i * 0.025}
            style={vars({
              "--i": i,
              "--s": ((i % 2 ? 1 : -1) * (0.55 + (i % 5) * 0.2)).toFixed(2),
            })}
            d={`M3 ${32 + i * 1.1} C18 ${34 + i * 2}, 24 ${9 + i}, 41 ${19 + i} S62 ${38 + i * 2}, 93 ${4 + i * 2.7}`}
          />
        ))}
      </Layer>
      <Layer depth={2.6}>
        <circle className="node" style={vars({ "--i": 0 })} cx="41" cy="24" r="2.6" fill="currentColor" />
        <circle className="node" style={vars({ "--i": 3 })} cx="93" cy="17.5" r="2.5" fill="currentColor" />
      </Layer>
    </>
  );
}

/** Deterministic 0..1 noise for scatter offsets. */
const spread = (i: number, salt: number) => {
  const v = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return v - Math.floor(v);
};
/** Offset from a point's home to a random place in the frame; marks.css blends between the two. */
const away = (i: number, x: number, y: number) =>
  vars({ "--sx": (4 + spread(i, 1) * 88 - x).toFixed(2), "--sy": (3 + spread(i, 2) * 50 - y).toFixed(2) });

function Scatter() {
  // Real data: 137 subsector-year observations (small) and the 23 means (large), same PCA as the case.
  const at = (a: number, b: number) => [36 + a * 15, 41 - Math.min(b, 4.6) * 8.5] as const;
  const groupByName = new Map(subsectors.map((s) => [s.name, s.group]));
  const shape = (key: string, group: number, x: number, y: number, r: number, i: number, opacity: number) => {
    const common = { className: "p", style: away(i, x, y), opacity, strokeWidth: r > 1.5 ? 1.1 : 0.55 };
    return group === 1 ? (
      <rect key={key} {...common} x={x - r} y={y - r} width={r * 2} height={r * 2} />
    ) : (
      <circle key={key} {...common} cx={x} cy={y} r={r} fill={group === 2 ? "currentColor" : "none"} />
    );
  };
  return (
    <>
      <Layer depth={0.5}>
        <path d="M8 3V50H93M8 41H93M36 3V50" strokeDasharray="2 3" opacity=".4" />
      </Layer>
      <Layer depth={1.2}>
        <g className="swarm">
          {(observations as [string, number, number, number][]).map(([name, year, a, b], i) => {
            const [x, y] = at(a, b);
            return shape(`${name}-${year}`, groupByName.get(name)!, x, y, 0.8, i, 0.55);
          })}
        </g>
      </Layer>
      <Layer depth={2.3}>
        <g className="swarm">
          {subsectors.map(({ name, group, pca: [a, b] }, i) => {
            const [x, y] = at(a, b);
            return shape(name, group, x, y, group === 2 ? 1.8 : 2.2, 500 + i, 1);
          })}
        </g>
      </Layer>
    </>
  );
}

/** Rounded rectangle in the mark's 96 × 56 space. */
function roundRect(x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2);
  const right = x + w;
  const bottom = y + h;
  return [
    `M${(x + radius).toFixed(2)} ${y.toFixed(2)}`,
    `H${(right - radius).toFixed(2)}`,
    `A${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 1 ${right.toFixed(2)} ${(y + radius).toFixed(2)}`,
    `V${(bottom - radius).toFixed(2)}`,
    `A${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 1 ${(right - radius).toFixed(2)} ${bottom.toFixed(2)}`,
    `H${(x + radius).toFixed(2)}`,
    `A${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 1 ${x.toFixed(2)} ${(bottom - radius).toFixed(2)}`,
    `V${(y + radius).toFixed(2)}`,
    `A${radius.toFixed(2)} ${radius.toFixed(2)} 0 0 1 ${(x + radius).toFixed(2)} ${y.toFixed(2)}Z`,
  ].join("");
}

/**
 * timbr's mark is the refined island from the app icon: the notch pill,
 * the steady eye, and the three level bars. On hover, focus or tap it does what the app does:
 * one shape grows into the panel, eye and levels travel to the wings and the faders appear.
 * Proportions follow Resources/Brand/timbr-icon.svg.
 */
function Notch() {
  const hole = "var(--bg-primary)";
  const bars = [
    { x: 48.48, y: 22.33, h: 11.33, p: "2.7" },
    { x: 57.21, y: 17.7, h: 20.6, p: "3.5" },
    { x: 65.94, y: 20.58, h: 14.85, p: "3.1" },
  ];
  return (
    <>
      <rect className="island" fill="currentColor" stroke="none" x="8" y="12.85" width="80" height="30.3" rx="15.15" />
      <path className="eye" fill={hole} stroke="none" d={roundRect(24.96, 19.76, 16.48, 16.48, 4.45)} />
      <g className="levels">
        {bars.map((bar, i) => (
          <path
            key={bar.x}
            className="bar"
            fill={hole}
            stroke="none"
            style={vars({ "--i": i, "--p": bar.p })}
            d={roundRect(bar.x, bar.y, 5.09, bar.h, 2.54)}
          />
        ))}
      </g>
      <g className="faders" fill={hole} stroke="none">
        {[
          [29, 0.72],
          [39, 0.44],
        ].map(([y, level], i) => (
          <g key={y} style={vars({ "--i": i })}>
            <path opacity=".3" d={roundRect(15, y, 66, 3, 1.5)} />
            <path className="fill" d={roundRect(15, y, 66 * level, 3, 1.5)} />
            <path className="thumb" d={roundRect(15 + 66 * level - 3, y - 1.5, 6, 6, 3)} />
          </g>
        ))}
      </g>
    </>
  );
}

function Vectors() {
  // Three uneven, grainy clouds and the loose records that match none of them.
  const clouds = [
    { x: 21, y: 20, rx: 9.5, ry: 8.5, n: 95 },
    { x: 53, y: 38, rx: 11, ry: 7, n: 75 },
    { x: 77, y: 16, rx: 7, ry: 6.5, n: 50 },
  ];
  const point = (key: number, x: number, y: number, r: number, opacity: number, pull?: [number, number]) => (
    <circle
      key={key}
      className="p"
      style={{ ...away(key, x, y), ...(pull && vars({ "--tx": pull[0].toFixed(2), "--ty": pull[1].toFixed(2) })) }}
      cx={x.toFixed(2)}
      cy={y.toFixed(2)}
      r={r}
      opacity={opacity}
    />
  );
  return (
    <>
      <Layer depth={0.6}>
        <g className="swarm" fill="currentColor" stroke="none">
          {sequence(45).map((i) => point(900 + i, 3 + spread(i, 8) * 90, 3 + spread(i, 9) * 50, 0.7, 0.35))}
        </g>
      </Layer>
      {clouds.map((cloud, c) => (
        <Layer key={cloud.x} depth={1.4 + c * 0.9}>
          <g className="swarm" fill="currentColor" stroke="none">
            {sequence(cloud.n).map((i) => {
              const key = i + c * 200;
              // Gaussian-like radius: thick core, sparse rim.
              const radius = Math.sqrt(-2 * Math.log(1 - spread(key, 4) * 0.97)) * 0.48;
              const angle = spread(key, 5) * Math.PI * 2;
              const x = cloud.x + Math.cos(angle) * radius * cloud.rx;
              const y = cloud.y + Math.sin(angle) * radius * cloud.ry;
              return point(key, x, y, i % 11 === 0 ? 1.4 : 0.8, i % 3 ? 1 : 0.6, [
                (cloud.x - x) * 0.28,
                (cloud.y - y) * 0.28,
              ]);
            })}
          </g>
        </Layer>
      ))}
    </>
  );
}

const linework: Record<string, string> = {
  "geo-estrategia":
    "M5 45 14 29 32 37 48 11 65 24 87 8M14 29 29 8 48 11M32 37 52 49 65 24 90 38 87 8M5 45 32 37M52 49 90 38",
  "infra-aws":
    "M48 4 87 19 48 34 9 19ZM9 27 48 42 87 27M9 35 48 50 87 35M48 34V50M48 4V19M9 19V35M87 19V35",
  "rbac-console":
    "M41 5H55V17H41ZM48 17V27M13 38V27H83V38M48 27V38M6 38H20V50H6ZM41 38H55V50H41ZM76 38H90V50H76Z",
  "sip-coleta":
    "M5 9H24L46 28H90M5 18H21L43 28M5 28H46M5 38H21L43 28M5 47H24L46 28M62 20V36M68 16V40M74 20V36",
  "sip-relatorios":
    "M15 49V28H23V49M33 49V34H41V49M51 49V23H59V49M69 49V15H77V49M6 49H90M12 19 36 25 54 14 81 5",
  "operacao-anuncios":
    "M5 45H90M9 38V23L26 8 43 23V38ZM33 14 45 4 68 23V38H48M57 9 62 5 86 23V38H73M22 38V25H30V38",
  rasc: "M22 8H67V48H22ZM27 15H61M27 21H53M27 27H58M27 33H45M75 5V43M71 5H79M71 43H79",
  "trecho-coletor":
    "M9 6H84V49H9ZM9 15H84M14 10H17M21 10H24M30 10H33M15 24H50M15 32H68M15 40H45M63 26V43M56 36 63 43 70 36",
};

function Drawing({ slug }: { slug: string }) {
  switch (slug) {
    case "sip-stance":
      return <Network />;
    case "sip-central-pesquisas":
      return <Estimates />;
    case "tcc-pim":
      return <Scatter />;
    case "timbr":
      return <Notch />;
    case "saep":
      return <Vectors />;
    default:
      return linework[slug] ? (
        <Layer depth={1.4}>
          {linework[slug].split(/(?=M)/).map((d, i) => (
            <path key={i} className="draw part" style={vars({ "--i": i })} pathLength="1" d={d} strokeWidth="1.35" />
          ))}
          <path className="comet" pathLength="100" d={linework[slug]} strokeWidth="1.35" />
        </Layer>
      ) : (
        <Network />
      );
  }
}

export function ProjectMark({ slug }: { slug: string }) {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const host: HTMLElement = el.closest<HTMLElement>("a, .case-head") ?? (el as unknown as HTMLElement);
    let inView = false;
    let frame = 0;
    let tap = 0;

    const sync = () => el.toggleAttribute("data-live", inView && !document.hidden && !calm.matches);
    // One scene lasts 2.4 s. Leaving lets the current one finish, so nothing snaps back.
    const scene = slug === "timbr" ? 0 : 2400;
    let began = 0;
    let ending = 0;
    let settle = 0;
    const rest = () => {
      cancelAnimationFrame(frame);
      el.style.setProperty("--mx", "0");
      el.style.setProperty("--my", "0");
    };
    const cool = () => el.removeAttribute("data-hot");
    const heat = (on: boolean) => {
      window.clearTimeout(ending);
      if (on) {
        if (calm.matches) return;
        if (!el.hasAttribute("data-hot")) began = performance.now();
        el.setAttribute("data-settled", "");
        el.setAttribute("data-hot", "");
        return;
      }
      rest();
      if (!el.hasAttribute("data-hot")) return;
      if (scene) ending = window.setTimeout(cool, scene - ((performance.now() - began) % scene));
      else cool();
    };

    const seen = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !el.hasAttribute("data-seen")) {
          el.setAttribute("data-seen", "");
          // Entrance animations run once; afterwards they must not replay when a scene ends.
          settle = window.setTimeout(() => el.setAttribute("data-settled", ""), 3000);
        }
        sync();
      },
      { rootMargin: "0px 0px -6% 0px" },
    );
    seen.observe(el);

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || calm.matches) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const unit = (v: number, c: number) => Math.max(-1, Math.min(1, (v - c) / 170));
        el.style.setProperty("--mx", unit(e.clientX, r.left + r.width / 2).toFixed(3));
        el.style.setProperty("--my", unit(e.clientY, r.top + r.height / 2).toFixed(3));
      });
    };
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") heat(true);
    };
    const leave = () => heat(false);
    const touch = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      heat(true);
      window.clearTimeout(tap);
      tap = window.setTimeout(() => heat(false), 200);
    };
    const focus = () => heat(true);
    const blur = () => heat(false);

    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointermove", move);
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointerdown", touch);
    host.addEventListener("focusin", focus);
    host.addEventListener("focusout", blur);
    document.addEventListener("visibilitychange", sync);
    calm.addEventListener("change", sync);
    return () => {
      seen.disconnect();
      cancelAnimationFrame(frame);
      window.clearTimeout(tap);
      window.clearTimeout(ending);
      window.clearTimeout(settle);
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointerdown", touch);
      host.removeEventListener("focusin", focus);
      host.removeEventListener("focusout", blur);
      document.removeEventListener("visibilitychange", sync);
      calm.removeEventListener("change", sync);
    };
  }, [slug]);

  return (
    <svg
      ref={ref}
      viewBox="0 0 96 56"
      className="project-mark"
      data-mark={slug}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <g className="mark-body">
        <Drawing slug={slug} />
      </g>
    </svg>
  );
}
