import { subsectors } from "@/data/pim-dea.json";

const sequence = (n: number) => Array.from({ length: n }, (_, i) => i);

function Network() {
  const columns = [
    [14, 28, 42],
    [5, 16, 28, 40, 51],
    [10, 22, 34, 46],
    [19, 37],
  ];
  const x = [8, 34, 62, 88];
  return (
    <>
      {columns.slice(0, -1).map((ys, i) => (
        <path
          key={i}
          opacity=".42"
          d={ys
            .map((y) => columns[i + 1].map((to) => `M${x[i]} ${y}L${x[i + 1]} ${to}`).join(""))
            .join("")}
        />
      ))}
      <path d="M8 28 34 16 62 34 88 19" />
      {columns.map((ys, i) =>
        ys.map((y) => (
          <circle
            key={i + "-" + y}
            cx={x[i]}
            cy={y}
            r={i === 3 ? 3.2 : 2.6}
            stroke="var(--bg-primary)"
            fill="currentColor"
          />
        )),
      )}
    </>
  );
}

function Estimates() {
  return (
    <>
      {sequence(11).map((i) => (
        <path
          key={i}
          opacity={i === 5 ? 1 : 0.3 + i * 0.025}
          d={`M3 ${32 + i * 1.1} C18 ${34 + i * 2}, 24 ${9 + i}, 41 ${19 + i} S62 ${38 + i * 2}, 93 ${4 + i * 2.7}`}
        />
      ))}
      <path opacity=".6" strokeDasharray="2 3" d="M4 50H93M41 6V51M72 6V51" />
      <circle cx="41" cy="24" r="2.6" fill="currentColor" />
      <circle cx="93" cy="17.5" r="2.5" fill="currentColor" />
    </>
  );
}

function Scatter() {
  // Same PCA coordinates and symbols as the interactive case, without the axes' labels.
  return (
    <>
      <path d="M8 3V50H93M8 41H93M36 3V50" strokeDasharray="2 3" opacity=".55" />
      {subsectors.map(({ name, group, pca: [a, b] }) => {
        const x = 36 + a * 15,
          y = 41 - b * 8.5;
        return group === 1 ? (
          <rect key={name} x={x - 2} y={y - 2} width="4" height="4" />
        ) : (
          <circle
            key={name}
            cx={x}
            cy={y}
            r={group === 2 ? 1.65 : 2.4}
            fill={group === 2 ? "currentColor" : "none"}
          />
        );
      })}
    </>
  );
}

function Frequency() {
  return (
    <path
      strokeWidth="1.45"
      d={sequence(47)
        .map((i) => {
          const t = (i - 23) / 23;
          const h =
            1.5 + 21 * (1 - t * t) * (0.17 + 0.83 * Math.abs(Math.sin(i * 0.35) * Math.cos(i * 1.6)));
          return `M${2 + i * 2} ${(28 - h).toFixed(2)}v${(2 * h).toFixed(2)}`;
        })
        .join("")}
    />
  );
}

function Vectors() {
  return (
    <>
      <path opacity=".65" d="M22 18 49 37 78 18" strokeDasharray="2 3" />
      {[
        [22, 18],
        [49, 37],
        [78, 18],
      ].map(([x, y]) => (
        <g key={x} fill="currentColor" stroke="none">
          {sequence(42).map((i) => {
            const r = Math.sqrt(i) * 2.32;
            return (
              <circle
                key={i}
                r={i % 7 === 0 ? 1.45 : 0.95}
                cx={(x + Math.sin(i * 2.4) * r).toFixed(2)}
                cy={(y + Math.cos(i * 2.4) * r * 0.83).toFixed(2)}
              />
            );
          })}
        </g>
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
      return <Frequency />;
    case "saep":
      return <Vectors />;
    default:
      return linework[slug] ? <path d={linework[slug]} strokeWidth="1.35" /> : <Network />;
  }
}

export function ProjectMark({ slug }: { slug: string }) {
  return (
    <svg
      viewBox="0 0 96 56"
      className="project-mark"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <Drawing slug={slug} />
    </svg>
  );
}
