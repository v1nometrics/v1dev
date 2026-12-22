import { test } from "node:test";
import assert from "node:assert/strict";
import { scores, panelUrl, PANEL, researchUrl, verifiedRows, leatherRevisions, revisionTrial, peerGroups, fiscal2023 } from "./pim-scores";
import data from "@/data/pim-dea.json";
import observations from "@/data/pim-obs.json";

test("the annual panel agrees with the published ranking for all 23 subsectors", () => {
  assert.equal(data.subsectors.length, 23);
  for (const sector of data.subsectors) {
    const sample = scores(sector.name, null);
    assert.equal(sample.count, sector.name === "Couros e Similares" ? 5 : 6);
    for (const [key, metric] of [["dea","vrs"], ["crs","crs"], ["escala","se"], ["tgr","tgr"]] as const) {
      assert.equal(Number(sample.mean(key)?.toFixed(3)), sector[metric], sector.name + " " + key);
    }
  }
});

test("missing records and missing scores stay distinct from zero", () => {
  const name = "Eletroeletrônico";
  assert.equal(scores(name, null, "arquivo").scaleCount, 5);
  assert.equal(scores(name, 2020, "arquivo").mean("escala"), null);
  assert.equal(scores(name, 2020).mean("dea"), 1);
  assert.equal(scores("Couros e Similares", 2018).count, 0);
  assert.equal(scores("Brinquedos", null).mean("interna"), 1);
  const url = new URL(panelUrl("Ótico", 2021, "tgr"));
  assert.equal(url.searchParams.get("subsetor"), "Ótico");
  assert.equal(url.searchParams.get("ano"), "2021");
  assert.equal(url.hash, "#dados");
});

test("links preserve the reading language across research pages but keep downloads stable", () => {
  for (const locale of ["pt-BR", "es", "en"] as const) {
    for (const target of [
      PANEL + "#fontes",
      PANEL + "edicao-2026-1.html#citar",
      PANEL + "edicao-2026-2.html#citar",
      PANEL + "edicao-2026-3.html#citar",
      PANEL + "apresentacao.html#5",
      PANEL + "revisoes.html?de=2024-10&ate=2024-11#edicoes",
      PANEL + "revisoes.html?ocupacao=RRARR#emprego",
      panelUrl("Têxtil", 2020, "escala"),
    ]) {
      const initial = new URL(target);
      const url = new URL(researchUrl(target, locale));
      assert.equal(url.searchParams.get("lang"), locale === "pt-BR" ? null : locale);
      assert.equal(url.hash, initial.hash);
      for (const [k, v] of initial.searchParams) assert.equal(url.searchParams.get(k), v);
    }
    for (const file of ["painel-2021-2025.csv", "pesquisa-pim.pdf", "malmquist-global.csv", "revisoes.pdf", "reproducao-pim.zip"]) {
      assert.equal(researchUrl(PANEL + file, locale), PANEL + file);
    }
    assert.equal(new URL(panelUrl("Ótico", 2023, "interna", locale)).searchParams.get("lang"),
      locale === "pt-BR" ? null : locale);
  }
});

test("annual score comparison uses the 2023 observations, distinct from period means", () => {
  for (const [name, dea, internal] of [
    ["Couros e Similares", 0.224, 0.224], ["Ótico", 0.371, 1], ["Químico", 0.479, 0.556],
  ] as const) {
    const row = scores(name, 2023);
    assert.equal(Number(row.mean("dea")?.toFixed(3)), dea);
    assert.equal(Number(row.mean("interna")?.toFixed(3)), internal);
  }
});

test("annual projections and structural ratios converge on the displayed subsector means", () => {
  const panel = observations as [string, number, number, number, number, number, number][];
  assert.equal(panel.length, 137);
  assert.equal(new Set(panel.map(([name, year]) => name + year)).size, 137);
  for (const sector of data.subsectors) {
    const sample = panel.filter(([name]) => name === sector.name);
    assert.equal(sample.length, scores(sector.name, null).count);
    for (const [name, year] of sample) assert.equal(scores(name, year).count, 1);
    // Allow half a rounding unit for each source and for the displayed mean.
    const delta = [0.001, 0.001, 0.55, 1, 0.001];
    [...sector.pca, sector.kl, sector.wl, sector.ifat].forEach((value, i) => {
      const mean = sample.reduce((sum, row) => sum + Number(row[i + 2]), 0) / sample.length;
      assert.ok(Math.abs(mean - value) <= delta[i] + 1e-10, sector.name + " column " + i);
    });
  }
});

test("the verified series restores missing scale and corrects Toys without changing the historical file", () => {
  assert.equal(verifiedRows.length, 137);
  assert.equal(verifiedRows.filter(r => r.dea === 1).length, 67);
  assert.equal(scores("Eletroeletrônico", null).scaleCount, 6);
  assert.equal(scores("Eletroeletrônico", 2020).mean("escala")?.toFixed(5), "0.17638");
  assert.equal(scores("Brinquedos", 2023).mean("dea")?.toFixed(6), "0.862797");
  assert.equal(scores("Brinquedos", 2023, "arquivo").mean("dea")?.toFixed(3), "1.000");
  assert.equal(scores("Duas Rodas", 2022).mean("crs")?.toFixed(5), "0.09786");
  assert.equal(verifiedRows.filter(r => r.malmquist_global !== null).length, 114);
  assert.equal(data.subsectors.filter(s => s.vrs === 1).length, 5);
});

test("33 editions refer to a single year of Leather and keep all four observations unchanged", () => {
  assert.equal(leatherRevisions.length, 33);
  for (const [edition, icms, capital, sales, employees, vrs] of leatherRevisions) {
    assert.deepEqual([icms,capital,sales,employees],[2362335,3149842,28249407,73]);
    if (edition === "2024-10") assert.equal(vrs.toFixed(5), "0.22951");
    if (edition >= "2024-11") assert.equal(vrs, 1);
    else assert.ok(vrs < 0.23);
  }
  assert.equal(leatherRevisions.filter(r => r[5] === 1).length, 22);
});

test("deep links keep archived and verified readings distinct", () => {
  const historical = new URL(panelUrl("Brinquedos", 2023, "dea", "en", "arquivo"));
  assert.equal(historical.searchParams.get("lang"), "en");
  assert.equal(historical.searchParams.get("base"), "arquivo");
  assert.equal(new URL(panelUrl("Têxtil")).searchParams.get("base"), null);
  const toy = data.subsectors.find(s => s.name === "Brinquedos");
  assert.equal(toy?.yearly.at(-1), 0.863);
  assert.equal(toy?.vrs, 0.977);
  assert.equal(data.malmquistGlobal.at(-1)?.m.toFixed(6), "1.016234");
  assert.equal(data.malmquistGlobal[3].sc.toFixed(3), "0.656");
});

test("swapping Diversos tax in isolation never labels a mixed row as observed", () => {
  for (const [edition, changed, expected, tax] of [
    ["2024-10", false, "0.229509", 503932],
    ["2024-10", true, "1.000000", 13080142],
    ["2024-11", false, "1.000000", 13080142],
    ["2024-11", true, "0.195814", 503932],
  ] as const) {
    const trial = revisionTrial(edition, changed);
    assert.equal(trial.mixed, changed);
    assert.equal(trial.tax, tax);
    assert.equal(trial.score.toFixed(6), expected);
    assert.equal(trial.jobs, 73);
  }
});

test("the comparison with 15,504 peer sets keeps the target and both frontiers aligned", () => {
  assert.equal(peerGroups.length, 6);
  assert.equal(new Set(peerGroups.map(r => r.name)).size, 6);
  for (const row of peerGroups) {
    const sector = data.subsectors.find(s => s.name === row.name);
    assert.equal(sector?.group, 3);
    assert.equal(Number(row.observed.toFixed(3)), sector?.tgr);
    assert.ok(row.average > 0 && row.average <= 1);
    assert.ok(row.pooled > 0 && row.pooled <= 1);
  }
  assert.equal(peerGroups.find(r => r.name === "Ótico")?.average.toFixed(3), "0.656");
  assert.equal((peerGroups.reduce((a,r) => a+r.pooled, 0) / 6).toFixed(3), "0.744");
});

test("the fiscal figure uses the official 2023 amounts before rounding", () => {
  assert.equal(fiscal2023.federal, 20659217175);
  assert.equal(fiscal2023.refund, 13620083359);
  assert.equal(fiscal2023.federal + fiscal2023.refund, 34279300534);
  assert.equal(fiscal2023.sample, 13238894016);
  assert.equal(verifiedRows.filter(r => r.year === 2023).length, 23);
});
