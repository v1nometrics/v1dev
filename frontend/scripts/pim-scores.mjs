// Run from frontend. Use the same research checkout for all sources.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import assert from "node:assert/strict";

const input = process.argv.slice(2).find(arg => arg !== "--check") ?? "../../tcc-pim-resultados/docs/painel.json";
const read = path => JSON.parse(readFileSync(path, "utf8"));
const { subsectors, years } = read("src/data/pim-dea.json");
const panel = read(input);
const verified = read(join(dirname(input), "painel-verificado.json"));
const revisions = read(join(dirname(input), "revisoes.json"));
const keys = ["dea", "crs", "escala", "interna", "tgr"];

function series(source, historical) {
  assert.equal(source.length, 137);
  const rows = source.map(row => {
    const sector = subsectors.find(s => s.name === row.subsetor);
    assert.equal(sector?.group, row.grupo + 1);
    assert.ok(years.some(y => y.year === row.ano));
    if (!historical) {
      const old = panel.find(r => r.subsetor === row.subsetor && r.ano === row.ano);
      for (const k of ["icms", "capex", "emprego", "faturamento", "grupo", "malmquist"]) {
        assert.equal(old[k], row[k]);
      }
    }
    const result = { name: row.subsetor, year: row.ano };
    for (const key of keys) {
      const value = row[key];
      if (historical && row.subsetor === "Eletroeletrônico" && row.ano === 2020 && ["crs", "escala"].includes(key)) {
        assert.equal(value, null);
      } else {
        assert.ok(Number.isFinite(value) && value > 0 && value <= 1 + (historical ? 1e-8 : 0));
      }
      result[key] = value;
    }
    for (const key of ["malmquist", "malmquist_global"]) {
      const value = row[key];
      assert.ok(value === null || (Number.isFinite(value) && value > 0));
      result[key] = value;
    }
    return result;
  });
  assert.equal(rows.filter(r => r.malmquist_global !== null).length, 114);
  assert.equal(rows.filter(r => r.malmquist !== null).length, 91);
  assert.equal(new Set(rows.map(r => r.name + r.year)).size, rows.length);
  return rows;
}

// The year stays fixed. Each row represents a different edition, in nominal units.
const leather = revisions.setores.indexOf("Couros e Similares");
const other = revisions.setores.indexOf("Diversos");
const machinery = revisions.setores.indexOf("Mecânico");
assert.ok(Math.min(leather, other, machinery) >= 0);
const snapshots = Object.keys(revisions.valores).sort().map(key => {
  const values = revisions.valores[key];
  const [i, k, f, l, vrs] = values[leather];
  assert.ok([i, k, f, l, values[other][0], values[machinery][0]].every(Number.isSafeInteger));
  assert.ok(Number.isFinite(vrs) && vrs > 0 && vrs <= 1);
  return [key, i, k, f, l, vrs, values[other][0], values[machinery][0]];
});
assert.equal(snapshots.length, 33);
const peerGroups = revisions.grupos.seis.map(({ nome, estudo, media, periodo }) => {
  const sector = subsectors.find(s => s.name === nome);
  assert.equal(sector?.group, 3);
  assert.equal(Number(estudo.toFixed(3)), sector.tgr);
  assert.ok([media, periodo].every(n => Number.isFinite(n) && n > 0 && n <= 1));
  return { name: nome, observed: estudo, average: media, pooled: periodo };
}).sort((a, b) => b.observed - a.observed);
assert.equal(new Set(peerGroups.map(r => r.name)).size, 6);
assert.equal(revisions.grupos.barras.reduce((a, b) => a + b), 54264);
assert.equal(revisions.grupos.casos.estudo.acima, 786);
assert.equal(verified.filter(r => r.ano === 2023).reduce((a, r) => a + r.icms, 0), 13238894016);
const results = {
  "pim-peers.json": peerGroups,
  "pim-scores.json": series(panel, true),
  "pim-verified.json": series(verified, false),
  "pim-revisions.json": snapshots,
};
for (const [file, rows] of Object.entries(results)) {
  const path = "src/data/" + file;
  const output = "[\n" + rows.map(row => "  " + JSON.stringify(row)).join(",\n") + "\n]\n";
  if (process.argv.includes("--check")) assert.equal(readFileSync(path, "utf8"), output, path);
  else writeFileSync(path, output);
}
