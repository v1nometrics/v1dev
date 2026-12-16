import { test } from "node:test";
import assert from "node:assert/strict";
import { getSearchIndex } from "./content";
import { searchItems } from "./search";
import { localPath, plainPath } from "@/config/site";

test("the keyboard index searches published work by accents, stack, topic and author", () => {
  const index = getSearchIndex("pt-BR");
  const matches = (term: string) => searchItems(term, index, "pt-BR").map((item) => item.path);
  assert.deepEqual(matches("  COMENTARIOS  umap "), ["/lab/sip-stance"]);
  assert.ok(matches("estatistica basica").includes("/refs#morettin-estatistica"));
  assert.ok(matches("kleppmann").includes("/refs#kleppmann-ddia"));
  assert.ok(matches("pgvector").includes("/blog/pgvector-default"));
  assert.ok(matches("obsoletos").includes("/blog/llms-nao-tornam-pipelines-obsoletos"));
  assert.deepEqual(matches("unknown-work-999"), []);
});

test("both locales omit drafts, proposals and deleted sections", () => {
  for (const locale of ["en", "pt-BR"] as const) {
    const index = searchItems("", getSearchIndex(locale), locale);
    const paths = index.map(({ path }) => path);
    assert.equal(new Set(paths).size, paths.length);
    assert.ok(
      !paths.some((path) =>
        /cache-hierarquico-swr|embeddings-producao|hoste|outreach|prompts/.test(path),
      ),
    );
    assert.equal(localPath(locale, "/"), locale === "pt-BR" ? "/pt-BR" : "/");
  }
  assert.equal(localPath("pt-BR", "/lab#lab-sip"), "/pt-BR/lab#lab-sip");
});

test("language switches round-trip the full site without consuming similar prefixes", () => {
  for (const location of ["/", "/lab/timbr", "/refs", "/blog/econometria-modelo", "/engineering"]) {
    assert.equal(plainPath(localPath("en", location)), location);
    assert.equal(plainPath(localPath("pt-BR", location)), location);
  }
  assert.equal(plainPath("/pt-BR/refs"), "/refs");
  assert.equal(plainPath("/en"), "/");
});
