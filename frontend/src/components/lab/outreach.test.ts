import { test } from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { getProjectBySlug } from "@/lib/content";
import { OutreachInventory } from "./outreach-inventory";
import { inventory } from "./outreach";

test("the published list counts each verified or likely home once across rating bands", () => {
  const { verified, likely, total } = inventory("all");
  assert.equal(verified, 4597);
  assert.equal(likely, 2709);
  assert.equal(total, 7306);
  assert.equal(verified + likely, total);
});

test("the priority list includes 4.8 but excludes higher ratings in both categories", () => {
  const { verified, likely, total } = inventory("priority");
  assert.equal(verified, 2535);
  assert.equal(likely, 1308);
  assert.equal(total, 3843);
  assert.equal(verified + likely, total);
});

test("the first render gives readers the dated full list and likely share without interaction", () => {
  for (const [locale, total, share] of [
    ["pt-BR", "7.306", "37,1%"],
    ["en", "7,306", "37.1%"],
    ["es", "7.306", "37,1 %"],
  ] as const) {
    const html = renderToStaticMarkup(createElement(OutreachInventory, { locale }));
    assert.match(html, /<figure[^>]*id="demo"/);
    assert.match(html, /datetime="2026-12-29T13:16:00Z"/i);
    const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    assert.ok(text.includes(total), locale);
    assert.ok(text.includes(share), locale);
  }
});

test("the Lab preview distinguishes verified homes, likely matches and markets in every locale", () => {
  for (const locale of ["pt-BR", "en", "es"] as const) {
    const project = getProjectBySlug("prospeccao-proprietarios", locale);
    assert.ok(project);
    const values = project.metrics.map(({ value }) => Number(value.replace(/\D/g, "")));
    assert.deepEqual(values, [4597, 2709, 6]);
  }
});

test("the rating filter keeps distinct listings separate from homes delivered earlier", () => {
  assert.deepEqual(inventory("all").listings, { found: 139927, screened: 69727, photos: 37810 });
  assert.deepEqual(inventory("priority").listings, { found: 62143, screened: 62118, photos: 31115 });
});
