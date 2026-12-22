import { test } from "node:test";
import assert from "node:assert/strict";
import { scores, panelUrl, PANEL, researchUrl } from "./pim-scores";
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
  assert.equal(scores(name, null).scaleCount, 5);
  assert.equal(scores(name, 2020).mean("escala"), null);
  assert.equal(scores(name, 2020).mean("dea"), 1);
  assert.equal(scores("Couros e Similares", 2018).count, 0);
  assert.equal(scores("Brinquedos", null).mean("interna"), 1);
  const url = new URL(panelUrl("Ótico", 2021, "tgr"));
  assert.equal(url.searchParams.get("subsetor"), "Ótico");
  assert.equal(url.searchParams.get("ano"), "2021");
  assert.equal(url.hash, "#dados");
});

test("links carry the reading language only to the dashboard and slides", () => {
  for (const locale of ["pt-BR", "es", "en"] as const) {
    for (const target of [PANEL + "#fontes", PANEL + "apresentacao.html#5", panelUrl("Têxtil", 2020, "escala")]) {
      const initial = new URL(target);
      const url = new URL(researchUrl(target, locale));
      assert.equal(url.searchParams.get("lang"), locale === "pt-BR" ? null : locale);
      assert.equal(url.hash, initial.hash);
      for (const [k, v] of initial.searchParams) assert.equal(url.searchParams.get(k), v);
    }
    for (const file of ["pesquisa-pim.pdf", "malmquist-global.csv"]) {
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
