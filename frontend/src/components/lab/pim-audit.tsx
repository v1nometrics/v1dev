import type { Locale } from "@/i18n";

// Geometric means by subsector, then across subsectors. See verificacao/transicoes.md at 3a9fbed.
const steps = [
  { index: 0.834065, pairs: 91, sectors: 20 },
  { index: 1.007131, pairs: 91, sectors: 20 },
  { index: 0.977532, pairs: 91, sectors: 20 },
  { index: 1.016209, pairs: 114, sectors: 23 },
];

const copy = {
  "pt-BR": {
    labels: ["TCC original", "Razão corrigida", "Fronteira global", "Artigo · painel completo"],
    pairs: "pares", sectors: "subsetores", caption: "Variação média por transição anual. A linha vertical marca o índice 1, sem variação.",
    source: "Conferir os cálculos",
  },
  en: {
    labels: ["Original thesis", "Corrected ratio", "Global frontier", "Paper · full panel"],
    pairs: "pairs", sectors: "subsectors", caption: "Mean change per annual transition. The vertical line marks an index of 1, or no change.",
    source: "Check the calculations (PT)",
  },
  es: {
    labels: ["Trabajo original", "Cociente corregido", "Frontera global", "Artículo · panel completo"],
    pairs: "pares", sectors: "subsectores", caption: "Variación media por transición anual. La línea vertical marca el índice 1, sin variación.",
    source: "Verificar los cálculos (PT)",
  },
};

export function PimAudit({ locale }: { locale: Locale }) {
  const c = copy[locale];
  const delta = new Intl.NumberFormat(locale, { style: "percent", signDisplay: "always", minimumFractionDigits: 1 });
  return (
    <figure className="mdx-chart pim-audit" id="malmquist">
      <div>
        {steps.map(({ index, pairs, sectors }, i) => (
          <div className="pim-step" key={index}>
            <div>
              <strong>{c.labels[i]}</strong>
              <div>{pairs} {c.pairs} · {sectors} {c.sectors}</div>
            </div>
            <span className="pim-axis" aria-hidden="true">
              {/* Shared domain from 0.8 to 1.05 puts the baseline at 80%. */}
              <i style={{ left: (Math.min(index, 1) - 0.8) * 400 + "%", width: Math.abs(index - 1) * 400 + "%" }} />
            </span>
            <div>
              <strong>{delta.format(index - 1).replace("-", "−").replace(/\s/g, "")}</strong>
              <div>M = {index.toFixed(3).replace(".", locale === "en" ? "." : ",")}</div>
            </div>
          </div>
        ))}
      </div>
      <figcaption>
        {c.caption}{" "}
        <a href="https://github.com/v1nometrics/tcc-pim-resultados/blob/3a9fbed4869b816ed3aece2da73d8eb1837ba3cc/verificacao/transicoes.md">
          {c.source} ↗
        </a>
      </figcaption>
    </figure>
  );
}
