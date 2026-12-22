"use client";

import { useState } from "react";
import type { Locale } from "@/i18n";
import { PANEL, researchUrl, revisionTrial } from "./pim-scores";

const copy = {
  "pt-BR": {
    kicker: "Revisões da SUFRAMA", title: "73 empregos, dois escores",
    opening: "Conferi os dados de 2023 em 33 cadernos da Suframa. Todos registram média mensal de 73 pessoas ocupadas em Couros e Similares. Faturamento, investimento e ICMS também se repetem.",
    finding: "Mesmo assim, calculei 22,95% de eficiência técnica para Couros com o caderno de outubro de 2024 e 100% com o de novembro.",
    why: "O que mudou foi a comparação. O ICMS restituído a Diversos passou de R$ 503.932 para R$ 13.080.142 na tabela. Com essa revisão, nenhuma combinação dos outros subsetores cabia nos limites de investimento e ICMS de Couros.",
    explore: "Comparar as 33 edições", pdf: "Nota de pesquisa em PDF",
    source: "Caderno de 2024", months: ["Outubro", "Novembro"], year: "Ano-base 2023",
    tax: "ICMS restituído · Diversos", result: "Eficiência de Couros · VRS",
    states: ["Dados da edição", "Simulação"], swap: "Trocar só esse ICMS", reset: "Restaurar a edição",
    alternatives: "A simulação troca apenas o ICMS de Diversos pelo da outra edição. O total de ICMS muda nessa conta. Na revisão real, o total ficou igual.",
    how: "Na revisão real, 22 valores mudaram. Troque só o ICMS de Diversos pelo da outra edição e observe o escore de Couros.",
    forward: "Bastou trocar uma das 92 células. Essa tabela simulada mantém as demais como em outubro, por isso o total de ICMS muda.",
    reverse: "Com o ICMS antigo e os outros 91 valores de novembro, Couros cai a 19,58%. As outras revisões também pesam no resultado.",
  },
  en: {
    kicker: "SUFRAMA revisions", title: "73 jobs, two scores",
    opening: "I checked the 2023 figures in 33 editions of SUFRAMA’s industrial statistics. All recorded a monthly average of 73 people employed in Leather Goods. Revenue, investment and ICMS tax rebates were also identical.",
    finding: "Yet the technical efficiency score I calculated for 2023 jumped from 22.95% to 100% between the October and November 2024 editions.",
    why: "The benchmark changed. Recorded tax rebates for Miscellaneous went from R$503,932 to R$13,080,142. No mix of the other subsectors could fit within the limits on both investment and tax rebates for Leather Goods.",
    explore: "Compare 33 editions (PT)", pdf: "Research note · PDF (PT)",
    source: "2024 edition", months: ["October", "November"], year: "Reference year 2023",
    tax: "ICMS rebates · Miscellaneous", result: "Leather Goods efficiency · VRS",
    states: ["Published data", "Simulation"], swap: "Swap this rebate only", reset: "Restore the edition",
    alternatives: "The simulation swaps only the rebate for Miscellaneous between editions. That changes total rebates. In the actual revision, the total stayed the same.",
    how: "The actual revision changed 22 figures. Swap just the rebate for Miscellaneous with the other edition’s value and watch the score for Leather Goods.",
    forward: "Changing one of 92 cells was enough. The other values are still from October, so the simulated total for tax rebates changes.",
    reverse: "Keep November’s other 91 figures and restore the old rebate. The score drops to 19.58%. Other revisions also matter.",
  },
  es: {
    kicker: "Revisiones de la SUFRAMA", title: "73 empleos, dos resultados",
    opening: "Revisé las cifras de 2023 en 33 ediciones de las estadísticas de la SUFRAMA. Todas registran una media mensual de 73 personas ocupadas en Artículos de cuero. La facturación, la inversión y la devolución del ICMS también coinciden.",
    finding: "Aun así, la eficiencia técnica que calculé para 2023 pasó del 22,95 % al 100 % entre las ediciones de octubre y noviembre de 2024.",
    why: "Cambió la referencia. La devolución del ICMS a Diversos pasó de 503.932 a 13.080.142 reales en la tabla. Ya ninguna combinación de los demás subsectores respetaba a la vez los límites de inversión e ICMS de Cuero.",
    explore: "Comparar las 33 ediciones (PT)", pdf: "Nota de investigación · PDF (PT)",
    source: "Edición de 2024", months: ["Octubre", "Noviembre"], year: "Año de referencia 2023",
    tax: "ICMS devuelto · Diversos", result: "Eficiencia de Cuero · VRS",
    states: ["Datos de la edición", "Simulación"], swap: "Cambiar solo este ICMS", reset: "Restaurar la edición",
    alternatives: "La simulación intercambia solo la devolución del ICMS a Diversos entre ediciones. Eso modifica el total. En la revisión real, el total se mantuvo.",
    how: "La revisión real cambió 22 cifras. Sustituye solo el ICMS de Diversos por el de la otra edición y observa el resultado de Cuero.",
    forward: "Bastó con cambiar una de las 92 celdas. Las demás conservan los valores de octubre, por lo que la simulación altera el total de ICMS.",
    reverse: "Con el ICMS anterior y los otros 91 valores de noviembre, Cuero cae al 19,58 %. Las demás revisiones también cuentan.",
  },
};

export function PimRevision({ locale }: { locale: Locale }) {
  const c = copy[locale];
  const [month, setMonth] = useState(0);
  const [mixed, setMixed] = useState(false);
  const trial = revisionTrial(month === 0 ? "2024-10" : "2024-11", mixed);
  const percent = (value: number) => new Intl.NumberFormat(locale, {
    style: "percent", maximumFractionDigits: 2, minimumFractionDigits: value === 1 ? 0 : 2,
  }).format(value);
  const tax = new Intl.NumberFormat(locale === "es" ? "es-ES" : locale).format(trial.tax);
  return (
    <section className="pim-revision g" id="revisoes" aria-labelledby="revision-title">
      <div className="revision-copy">
        <p className="ch-kicker"><span>2026</span>{c.kicker}</p>
        <h3 className="ch-title" id="revision-title">{c.title}</h3>
        <p className="st-lede">{c.opening}</p>
        <p>{c.finding}</p>
        <p>{c.why}</p>
        <div className="links">
          <a className="link" href={researchUrl(PANEL + "revisoes.html#edicoes", locale)}>{c.explore} ↗</a>
          <a className="link" href={PANEL + "revisoes.pdf"}>{c.pdf} ↓</a>
        </div>
      </div>
      <figure className="revision-figure">
        <div className="revision-calc">
          <div className="revision-pick" role="group" aria-label={c.source}>
            <span>{c.source}</span>
            {c.months.map((name, i) => (
              <button type="button" key={name} aria-pressed={i === month}
                onClick={() => { setMonth(i); setMixed(false); }}>{name}</button>
            ))}
          </div>
          <div aria-live="polite" aria-atomic="true">
            <div className="revision-state" data-mixed={mixed}>
              <span>{c.year}</span><b>{c.states[Number(mixed)]}</b>
            </div>
            <p className="revision-score">{percent(trial.score)}</p>
            <div className="revision-track" aria-hidden="true"><i style={{ width: trial.score * 100 + "%" }} /></div>
            <p>{c.result}</p>
            <p className="revision-tax"><span>{c.tax}</span><strong>R$ {tax}</strong></p>
          </div>
          <button type="button" className="revision-swap"
            onClick={() => setMixed(v => !v)}>{mixed ? c.reset : c.swap}<span aria-hidden="true">↔</span></button>
        </div>
        <div className="revision-static">
          <table>
            <caption>{c.result} · {c.year}</caption>
            <thead>
              <tr><th scope="col">{c.source}</th>{c.states.map(s => <th scope="col" key={s}>{s}</th>)}</tr>
            </thead>
            <tbody>
              {(["2024-10", "2024-11"] as const).map((edition, i) => (
                <tr key={edition}>
                  <th scope="row">{c.months[i]}</th>
                  <td>{percent(revisionTrial(edition, false).score)}</td>
                  <td>{percent(revisionTrial(edition, true).score)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p>{c.alternatives}</p>
        </div>
        <figcaption>{mixed ? (month === 0 ? c.forward : c.reverse) : c.how}</figcaption>
      </figure>
    </section>
  );
}
