import { readFileSync } from "node:fs";
import { test } from "node:test";
import assert from "node:assert/strict";
import { getAllNotes, getAllPosts, getAllProjects, getProjectBySlug, getSearchIndex } from "./content";
import { searchItems } from "./search";
import { localPath, plainPath } from "@/config/site";

test("the keyboard index searches published work by accents, stack, topic and author", () => {
  const index = getSearchIndex("pt-BR");
  const matches = (term: string) => searchItems(term, index, "pt-BR").map((item) => item.path);
  assert.deepEqual(matches("  COMENTARIOS  umap "), ["/lab/sip-stance"]);
  assert.ok(matches("estatistica basica").includes("/refs#morettin-estatistica"));
  assert.ok(matches("kleppmann").includes("/refs#kleppmann-ddia"));
  assert.ok(matches("pgvector").includes("/lab/saep"));
  assert.ok(matches("obsoletos").includes("/blog/llms-nao-tornam-pipelines-obsoletos"));
  assert.deepEqual(matches("unknown-work-999"), []);
});

test("all locales omit drafts, proposals and deleted sections", () => {
  for (const locale of ["en", "pt-BR", "es"] as const) {
    const index = searchItems("", getSearchIndex(locale), locale);
    const paths = index.map(({ path }) => path);
    assert.equal(new Set(paths).size, paths.length);
    assert.ok(
      !paths.some((path) =>
        /cache-hierarquico-swr|embeddings-producao|hoste|outreach|prompts/.test(path),
      ),
    );
    assert.equal(localPath(locale, "/"), locale === "en" ? "/" : "/" + locale);
  }
  assert.equal(localPath("pt-BR", "/lab#lab-sip"), "/pt-BR/lab#lab-sip");
});

test("language switches round-trip the full site without consuming similar prefixes", () => {
  for (const location of ["/", "/lab/timbr", "/refs", "/blog/selic", "/engineering"]) {
    assert.equal(plainPath(localPath("es", location)), location);
    assert.equal(plainPath(localPath("en", location)), location);
    assert.equal(plainPath(localPath("pt-BR", location)), location);
  }
  assert.equal(plainPath("/pt-BR/refs"), "/refs");
  assert.equal(plainPath("/es/lab"), "/lab");
  assert.equal(plainPath("/espanol"), "/espanol");
  assert.equal(plainPath("/en"), "/");
});

test("the Manaus study is searchable by its research question, method and tax policy", () => {
  for (const [locale, ...terms] of [
    ["pt-BR", "analise de eficiencia relativa", "análise envoltória de dados", "incentivos fiscais", "Zona Franca de Manaus", "eficiencia de escala"],
    ["en", "relative efficiency analysis", "data envelopment analysis", "tax incentives", "Manaus Free Trade Zone", "scale efficiency"],
    ["es", "analisis de eficiencia relativa", "análisis envolvente de datos", "incentivos fiscales", "Zona Franca de Manaus", "eficiencia de escala"],
  ] as const) {
    const index = getSearchIndex(locale);
    for (const query of [...terms, "DEA PIM", "ZFM", "Malmquist"]) {
      assert.ok(searchItems(query, index, locale).some(item => item.path === "/lab/tcc-pim"), query);
    }
  }
});

test("the field pilot is discoverable by product name, local headline and former search terms", () => {
  for (const [locale, ...terms] of [
    ["pt-BR", "porta a porta", "divulgação de porta em porta", "panfletos"],
    ["en", "door to door", "door-to-door", "door-to-door distribution", "door hangers", "flyers"],
    ["es", "puerta a puerta", "reparto de publicidad puerta a puerta", "folletos"],
  ] as const) {
    const slug = "door-hanger-tracker";
    const project = getProjectBySlug(slug, locale);
    assert.equal(project?.status, "pilot");
    assert.equal(project.title, "Door Hanger Tracker");
    assert.equal(project.group, "independente");
    assert.equal(project.links.length, 0);
    assert.equal(project.metrics.length, 0, "route examples belong with the map");
    assert.ok(project.content.includes("<DoorHangerMap />"));
    const index = getSearchIndex(locale);
    for (const query of [...terms, "door hanger tracker"]) {
      assert.ok(searchItems(query, index, locale).some(item => item.path === "/lab/" + slug), query);
    }
  }
});

test("Spanish search covers the published catalogue and finds SAEP by subject", () => {
  const index = getSearchIndex("es");
  assert.ok(searchItems("enmiendas", index, "es").some(item => item.path === "/lab/saep"));
  assert.deepEqual(index.map(item => item.path).sort(), getSearchIndex("en").map(item => item.path).sort());
});

test("every published reader has Spanish content with matching chapter anchors", () => {
  const collections = { blog: getAllPosts(), notes: getAllNotes(), projects: getAllProjects() };
  for (const [folder, entries] of Object.entries(collections)) {
    for (const { slug } of entries) {
      const chapters = (suffix: string) => {
        const file = `src/content/${folder}/${slug}${suffix}.mdx`;
        return readFileSync(file, "utf8").match(/^#{2,4}(?= )/gm) ?? [];
      };
      assert.deepEqual(chapters(".es"), chapters(".en"), slug);
      assert.deepEqual(chapters(".es"), chapters(""), slug);
    }
  }
});

test("the public inventory and the listing workflow remain discoverable by product and local terms", () => {
  for (const [locale, outreach, onboarding] of [
    ["pt-BR", "prospecção de proprietários", "onboarding de imóveis"],
    ["en", "property owner prospecting", "listing operations"],
    ["es", "captación de propietarios", "alta de inmuebles"],
  ] as const) {
    const index = getSearchIndex(locale);
    for (const [slug, name, term] of [
      ["prospeccao-proprietarios", "Owner Outreach", outreach],
      ["operacao-anuncios", "Property Onboarding", onboarding],
    ]) {
      const project = getProjectBySlug(slug, locale);
      assert.equal(project?.status, "production");
      for (const query of [name, term]) {
        assert.equal(searchItems(query, index, locale)[0]?.path, "/lab/" + slug, query);
      }
    }
  }
});

test("client case studies stay anonymous in the reader and search and link only to local pages", () => {
  const contactOrExternalLink = /\/\/|\b(?:mailto:|tel:|data:image)|@|\b[\w-]+\.[a-z]{2,}\b/i;
  const privateTerms = (process.env.PRIVATE_CASE_TERMS ?? "").split("\n")
    .map(term => term.trim().toLowerCase()).filter(Boolean);
  for (const [locale, propertyManager, pressureWashing] of [
    ["pt-BR", "cliente · gestora de imóveis nos EUA", "cliente · lavagem sob pressão nos EUA"],
    ["en", "client · US property manager", "client · US pressure washing company"],
    ["es", "cliente · gestora de inmuebles en EE. UU.", "cliente · limpieza a presión en EE. UU."],
  ] as const) {
    const index = getSearchIndex(locale);
    for (const [slug, org] of [
      ["prospeccao-proprietarios", propertyManager],
      ["operacao-anuncios", propertyManager],
      ["door-hanger-tracker", pressureWashing],
    ] as const) {
      const page = `${locale}/lab/${slug}`;
      const project = getProjectBySlug(slug, locale);
      const indexed = index.find(item => item.path === "/lab/" + slug);
      assert.ok(project && indexed, page);
      assert.ok(project.org === org && indexed.keywords?.includes(org), `${page} client label`);
      assert.equal(project.links.length, 0);
      // Check the MDX, all public metadata and the generated index without logging their contents.
      const publicText = JSON.stringify([project, indexed]).toLowerCase();
      assert.ok(!contactOrExternalLink.test(publicText), `${page} external reference`);
      assert.ok(!privateTerms.some(term => publicText.includes(term)), `${page} private term`);
      for (const [, href] of project.content.matchAll(/\]\(([^)]+)\)/g)) {
        const path = plainPath(href);
        assert.ok(href === localPath(locale, path), `${page} link language`);
        assert.ok(index.some(item => item.path === path), `${page} link target`);
      }
    }
  }
});
