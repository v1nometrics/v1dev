import { test } from "node:test";
import assert from "node:assert/strict";
import { contributionScale, contributions, contributionSummary } from "./pim-contribution";

test("the ranking has the 23 subsectors in descending order of contribution", () => {
  assert.equal(contributions.length, 23);
  assert.equal(new Set(contributions.map(row => row[0])).size, 23);
  for (let i = 1; i < contributions.length; i++) assert.ok(contributions[i - 1][3] >= contributions[i][3]);
  assert.equal(contributions[0][0], "Brinquedos");
  assert.equal(contributions.at(-1)![0], "Papel e Papelão");
});

test("each contribution is 100 × ln(final ÷ initial) ÷ 23", () => {
  for (const [name, before, after, contribution] of contributions) {
    assert.ok(Math.abs(contribution - (100 * Math.log(after / before)) / 23) < 1e-6, name);
  }
});

test("the summary matches the published figures", () => {
  const s = contributionSummary();
  assert.equal(s.pair.toFixed(2), "9.18");
  assert.equal(s.rest.toFixed(2), "-2.44");
  assert.equal(s.grew, 17);
  assert.equal(s.sped, 11);
  const { axis } = contributionScale();
  assert.ok(axis > 0.27 && axis < 0.29);
});
