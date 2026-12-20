"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n";
import type { ContentMeta } from "@/lib/content";
import { references, type Reference } from "@/lib/references";
import ptMessages from "@/locales/pt-BR.json";
import enMessages from "@/locales/en.json";
import esMessages from "@/locales/es.json";
import { copyFor } from "../copy";
import { plain, postHref, workHref } from "../helpers";
import { routesByBook, type WorkSlug } from "../story";
import { NextPageBand, PageHead } from "../components/pieces";

const msgByLocale = { "pt-BR": ptMessages, en: enMessages, es: esMessages };

function escXml(s: string | number | undefined) {
  return String(s ?? "").replace(/[&<>"]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[ch]!);
}

export function V3RefsPage({
  locale,
  writing,
}: {
  locale: Locale;
  writing: ContentMeta[];
}) {
  const c = copyFor(locale);
  const m = msgByLocale[locale].refs;
  const [q, setQ] = useState("");
  const [cat, setCat] = useState<"" | Reference["category"]>("");
  const [sort, setSort] = useState<"year" | "title" | "author">("year");
  const inputRef = useRef<HTMLInputElement>(null);

  const cats = useMemo(() => [...new Set(references.map((r) => r.category))], []);
  const postTitleBySlug = useMemo(() => new Map(writing.map((w) => [w.slug, w.title])), [writing]);

  const hits = useMemo(() => {
    const query = plain(q.trim());
    return references
      .filter(
        (r) =>
          (!cat || r.category === cat) &&
          plain([r.title, r.author, r.year ?? "", r.description[locale], ...r.tags].join(" ")).includes(query),
      )
      .sort((a, b) =>
        sort === "year"
          ? (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title)
          : a[sort].localeCompare(b[sort]),
      );
  }, [q, cat, sort, locale]);

  function exportXml() {
    const tag = (k: string, v: string | number | undefined) => `    <${k}>${escXml(v)}</${k}>`;
    const items = hits
      .map((r) => {
        const fields: [string, string | number | undefined][] = [
          ["title", r.title],
          ["author", r.author],
          ["category", r.category],
          ["year", r.year],
          ["url", r.url],
          ["description", r.description[locale]],
          ["tags", r.tags.join(", ")],
        ];
        return `  <reference id="${escXml(r.id)}">\n${fields
          .filter(([, v]) => Boolean(v))
          .map(([k, v]) => tag(k, v))
          .join("\n")}\n  </reference>`;
      })
      .join("\n");
    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<references source="v1torres.dev" locale="${locale}" exported="${new Date().toISOString()}">\n${items}\n</references>`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([xml], { type: "application/xml" }));
    a.download = "v1torres-references.xml";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    const say = document.getElementById("say");
    if (say) say.textContent = c.ui.xmlDone;
  }

  const foundText =
    hits.length === references.length
      ? ""
      : `${hits.length} ${hits.length === 1 ? c.ui.result : c.ui.results}`;

  return (
    <>
      <PageHead
        title="refs"
        lead={m.description}
        rail={
          <p>
            {references.length} {c.ui.referencesCount}
          </p>
        }
      />

      <section className="sec g library">
        <div className="rail">
          <h2>{c.ui.library}</h2>
          <p>{c.ui.libraryRail}</p>
          <p id="found" role="status">
            {foundText}
          </p>
          <button type="button" className="link" id="export" onClick={exportXml}>
            {m.export} ↓
          </button>
        </div>

        <div className="body">
          <div className="controls">
            <label>
              <span className="sr">{m.search}</span>
              <input
                ref={inputRef}
                type="search"
                id="refq"
                autoComplete="off"
                placeholder={m.search}
                value={q}
                onChange={(e) => setQ(e.target.value)}
              />
            </label>
            <label className="sort">
              <span className="sr">{m.sort}</span>
              <select
                id="refsort"
                value={sort}
                onChange={(e) => setSort(e.target.value as "year" | "title" | "author")}
              >
                <option value="year">{c.ui.newest}</option>
                <option value="title">{c.ui.title}</option>
                <option value="author">{c.ui.author}</option>
              </select>
            </label>
            <div className="filters" role="group" aria-label={c.ui.filterType}>
              <button
                type="button"
                data-cat=""
                aria-pressed={cat === ""}
                onClick={() => setCat("")}
              >
                {c.ui.everything}
                <sup>{references.length}</sup>
              </button>
              {cats.map((k) => (
                <button
                  key={k}
                  type="button"
                  data-cat={k}
                  aria-pressed={cat === k}
                  onClick={() => setCat(k)}
                >
                  {m.categories[k]}
                  <sup>{references.filter((r) => r.category === k).length}</sup>
                </button>
              ))}
            </div>
          </div>

          <div id="shelf">
            {hits.length === 0 ? (
              <p className="empty">
                {m.empty}{" "}
                <button
                  type="button"
                  className="link"
                  onClick={() => {
                    setQ("");
                    setCat("");
                    inputRef.current?.focus();
                  }}
                >
                  {m.clear}
                </button>
              </p>
            ) : (
              hits.map((r) => {
                const targetSlug = routesByBook[r.id];
                const isWork = Boolean(targetSlug && targetSlug in c.works);
                const siblingHref = targetSlug
                  ? isWork
                    ? workHref(locale, targetSlug)
                    : postHref(locale, targetSlug)
                  : null;
                const siblingLabel = targetSlug
                  ? isWork
                    ? c.works[targetSlug as WorkSlug].word
                    : (postTitleBySlug.get(targetSlug) ?? targetSlug)
                  : null;

                return (
                  <div key={r.id} id={r.id} className="shelf-item">
                    {r.url ? (
                      <a className="entry" href={r.url} target="_blank" rel="noopener noreferrer">
                        <span className="when">
                          {r.year ?? ""}
                          <br />
                          {r.author}
                        </span>
                        <div className="what">
                          <h3>{r.title}</h3>
                          <p>{r.description[locale]}</p>
                        </div>
                        <span className="arrow" aria-hidden="true">
                          ↗
                        </span>
                      </a>
                    ) : (
                      <div className="entry">
                        <span className="when">
                          {r.year ?? ""}
                          <br />
                          {r.author}
                        </span>
                        <div className="what">
                          <h3>{r.title}</h3>
                          <p>{r.description[locale]}</p>
                        </div>
                      </div>
                    )}
                    {siblingHref && siblingLabel && (
                      <Link className="sibling" href={siblingHref}>
                        {c.ui.sameTheme} · {siblingLabel} →
                      </Link>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      <NextPageBand locale={locale} page="agora" why={c.onward.refs} />
    </>
  );
}
