import { test } from "node:test";
import assert from "node:assert/strict";
import { scores, panelUrl } from "./pim-scores";
import data from "@/data/pim-dea.json";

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
