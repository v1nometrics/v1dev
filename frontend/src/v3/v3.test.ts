import { test } from "node:test";
import assert from "node:assert/strict";
import { locales } from "@/i18n";
import { getAllContentSlugs, getAllProjects, getContentBySlug, getProjectBySlug } from "@/lib/content";
import { pathDates, period } from "@/lib/dates";
import { nowItems, pathItems } from "@/lib/profile";
import { copyFor } from "./copy";
import { areas, order, reads, routesByBook, trail } from "./story";
import { formatDay, pageHref, routeMeta, workHref } from "./helpers";

test("confirmed career dates and transitions align without unemployment gaps", () => {
  assert.deepEqual(pathDates.ufpb, ["2021-03", "2026-03"]);
  assert.deepEqual(pathDates.infocus, ["2021", "2021-10"]);
  assert.deepEqual(pathDates.nacional, ["2021-10", "2023-02"]);
  assert.deepEqual(pathDates.v1, ["2023-02", null]);
  assert.deepEqual(pathDates.cinep, ["2024-02", "2025-02"]);
  assert.deepEqual(pathDates.innovatis, ["2025-02", "2026-01"]);
  assert.deepEqual(pathDates.sip, ["2026-01", null]);
  assert.deepEqual(pathDates.ua, ["2026-09", "2027-09"]);

  // Transitions coincide directly
  assert.equal(pathDates.infocus[1], pathDates.nacional[0]);
  assert.equal(pathDates.nacional[1], pathDates.v1[0]);
  assert.equal(pathDates.cinep[1], pathDates.innovatis[0]);
  assert.equal(pathDates.innovatis[1], pathDates.sip[0]);

  // Master's ends in Sep 2027, never Oct 2027
  for (const locale of locales) {
    assert.ok(!period("ua", locale).toLowerCase().includes("out"));
    assert.ok(!period("ua", locale).toLowerCase().includes("oct"));
  }
});

test("all 3 locales define complete v3 copy, works, areas, and Infocus/Nacional Media notes", () => {
  for (const locale of locales) {
    const c = copyFor(locale);
    for (const item of trail) {
      assert.ok(c.works[item.slug]?.word, `${locale} missing work word: ${item.slug}`);
      assert.ok(c.works[item.slug]?.ask, `${locale} missing work ask: ${item.slug}`);
      assert.equal(c.works[item.slug].near.length, item.near.length, `${locale} related links for ${item.slug}`);
      assert.ok(c.works[item.slug]?.rule, `${locale} missing work rule: ${item.slug}`);
    }
    for (const area of areas) {
      assert.ok(c.areas[area.key]?.name, `${locale} missing area name: ${area.key}`);
      assert.ok(c.areas[area.key]?.intro, `${locale} missing area intro: ${area.key}`);
    }
    for (const page of order) {
      if (page === "inicio") continue;
      assert.ok(c.about[page], `${locale} missing about label for: ${page}`);
      if (page !== "agora") {
        assert.ok(c.onward[page], `${locale} missing onward bridge for: ${page}`);
      }
    }
    assert.equal(nowItems[locale].length, c.now.actions.length, `${locale} now items and actions differ`);
    assert.ok(c.ui.strip.includes(String(trail.length)), `${locale} strip count is not ${trail.length}`);
    assert.ok(c.now.client && c.now.clientNote, `${locale} missing client project copy`);
    const entries = pathItems[locale];
    const infocus = entries.find((e) => e.mark === "infocus");
    const nacional = entries.find((e) => e.mark === "nacional");
    assert.ok(infocus?.note && infocus.note.length > 30, `${locale} missing Infocus note`);
    assert.equal(infocus?.link?.url, "https://www.instagram.com/anajords/");
    assert.ok(nacional?.note && nacional.note.length > 30, `${locale} missing Nacional Media note`);
  }
});

test("related links from projects, posts and references point to published pages", () => {
  const posts = new Set(getAllContentSlugs());
  const projects = new Set(getAllProjects().map(({ slug }) => slug));
  for (const [post, work] of Object.entries(reads)) {
    assert.ok(posts.has(post), post);
    assert.ok(projects.has(work), work);
  }
  const targets = [...trail.flatMap(({ near }) => [...near]), ...Object.values(routesByBook)];
  for (const slug of targets) {
    assert.ok(projects.has(slug) || posts.has(slug), slug);
  }
});

test("Owner Outreach and the visual comparison article stay published and linked both ways in every language", () => {
  const post = "a-casa-que-apaguei-da-imagem";
  const work = "prospeccao-proprietarios";
  assert.equal(reads[post], work);
  const entry = trail.find(item => item.slug === work);
  assert.ok(entry);
  const link = entry.near.indexOf(post);
  assert.ok(link >= 0, "missing link from Owner Outreach to the article");

  for (const locale of locales) {
    assert.equal(getContentBySlug(post, locale)?.kind, "blog", `${locale} missing article`);
    assert.ok(getProjectBySlug(work, locale), `${locale} missing Owner Outreach`);
    const copy = copyFor(locale);
    assert.ok(copy.works[work].near[link]?.trim(), `${locale} missing article link text`);
    assert.ok(copy.reads[post]?.trim(), `${locale} missing project link text`);
  }
});

test("v3 routes map to art-directed fixed tones across all locales", () => {
  assert.equal(routeMeta("/").tone, "papel");
  assert.equal(routeMeta("/pt-BR/now").tone, "atlantico");
  assert.equal(routeMeta("/es/lab/timbr").tone, "papel");
  assert.equal(routeMeta("/es/lab/timbr").topTone, "grafite");
  assert.equal(routeMeta("/lab/tcc-pim").topTone, "nevoa");
  assert.equal(routeMeta("/lab/saep").topTone, "salvia");
  assert.equal(routeMeta("/lab/sip-stance").topTone, "titanio");
  assert.equal(routeMeta("/blog/ia-como-pipeline").topTone, "nevoa");
  assert.equal(routeMeta("/refs").tone, "areia");
  assert.equal(pageHref("en", "agora"), "/now");
  assert.equal(pageHref("pt-BR", "agora"), "/pt-BR/now");
  assert.equal(workHref("es", "timbr"), "/es/lab/timbr");
});

test("SIP opens the portfolio and the project sequence follows the chapters", () => {
  assert.deepEqual(areas.map(a => a.key), ["sip", "innovatis", "academico", "independente", "colaboracao"]);
  assert.deepEqual(trail.map(t => t.slug), [
    "sip-coleta", "sip-stance", "sip-central-pesquisas", "sip-relatorios",
    "saep", "geo-estrategia", "rbac-console", "infra-aws", "tcc-pim",
    "timbr", "prospeccao-proprietarios", "operacao-anuncios", "door-hanger-tracker", "trecho-coletor", "rasc",
  ]);
});

test("the GitHub calendar and article dates use the same month names across engines", () => {
  assert.equal(formatDay("2026-09-01", "en"), "1 sep 2026");
  assert.equal(formatDay("2026-09-01", "es"), "1 sep 2026");
  assert.equal(formatDay("2026-09-01", "pt-BR"), "1 de set de 2026");
});

test("each client product has a localized demonstration in the same order as the Lab", () => {
  for (const locale of locales) {
    const c = copyFor(locale);
    const demos = trail.filter(({ slug }) => {
      const w = c.works[slug];
      return "demo" in w && w.demo;
    });
    assert.deepEqual(demos.map(({ slug }) => slug), [
      "prospeccao-proprietarios", "operacao-anuncios", "door-hanger-tracker",
    ]);
  }
});
