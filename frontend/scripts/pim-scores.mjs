// Run from frontend with the sibling checkout, or pass the path to docs/painel.json.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const input = process.argv[2] ?? "../../tcc-pim-resultados/docs/painel.json";
const panel = JSON.parse(readFileSync(input, "utf8"));
const { subsectors, years } = JSON.parse(readFileSync("src/data/pim-dea.json", "utf8"));
const keys = ["dea", "crs", "escala", "interna", "tgr"];
assert.equal(panel.length, 137);
const rows = panel.map(row => {
  const sector = subsectors.find(s => s.name === row.subsetor);
  assert.equal(sector?.group, row.grupo + 1);
  assert.ok(years.some(y => y.year === row.ano));
  const result = { name: row.subsetor, year: row.ano };
  for (const key of keys) {
    const value = row[key];
    if (row.subsetor === "Eletroeletrônico" && row.ano === 2020 && ["crs", "escala"].includes(key)) {
      assert.equal(value, null);
    } else {
      assert.ok(Number.isFinite(value) && value >= 0 && value <= 1 + 1e-8);
    }
    result[key] = value;
  }
  // Productivity indices per transition: the original thesis series leaves 23 gaps, the global one none.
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
const output = "[\n" + rows.map(row => "  " + JSON.stringify(row)).join(",\n") + "\n]\n";
writeFileSync("src/data/pim-scores.json", output);
