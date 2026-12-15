"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { PageIntro } from "@/components/ui/page-intro";
import { references, type Reference } from "@/lib/references";
import { normalizeSearch } from "@/lib/search";
import type { Locale } from "@/i18n";

const categories = [...new Set(references.map((ref) => ref.category))];

export function RefsContent() {
  const { locale, t } = useLocale();
  const [filter, setFilter] = useState<Reference["category"] | null>(null);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState<"year" | "alpha">("year");
  const [ascending, setAscending] = useState(false);

  function clear() {
    setFilter(null);
    setSearch("");
  }

  function dismissTarget() {
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }

  useEffect(() => {
    // A site-wide search may navigate to a book hidden by local filters.
    let frame = 0;
    function showTarget() {
      const id = window.location.hash.slice(1);
      if (!references.some((ref) => ref.id === id)) return;
      clear();
      frame = requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
    }
    showTarget();
    window.addEventListener("hashchange", showTarget);
    return () => {
      window.removeEventListener("hashchange", showTarget);
      cancelAnimationFrame(frame);
    };
  }, []);

  function order(type: "year" | "alpha") {
    setAscending(type === sortBy ? !ascending : type === "alpha");
    setSortBy(type);
  }

  const terms = normalizeSearch(search).trim().split(/\s+/);
  const filteredRefs = references
    .filter((ref) => {
      if (filter && ref.category !== filter) return false;
      const keywords = normalizeSearch([ref.title, ref.author, ...ref.tags].join(" "));
      return terms.every((term) => keywords.includes(term));
    })
    .sort((a, b) => {
      const diff =
        sortBy === "year" ? (a.year ?? 0) - (b.year ?? 0) : a.title.localeCompare(b.title, locale);
      return ascending ? diff : -diff;
    });

  const exportXML = () => {
    const xml = generateXML(filteredRefs, locale);
    const blob = new Blob([xml], { type: "application/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "v1torres-references.xml";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="frame index-page refs">
      <PageIntro page="refs" count={references.length} />
      <div className="split library">
        <aside className="side-label library-controls">
          <label className="library-query">
            <span aria-hidden="true">›</span>
            <input
              type="search"
              value={search}
              onChange={(e) => {
                dismissTarget();
                setSearch(e.target.value);
              }}
              placeholder={t("refs.search")}
              aria-label={t("refs.search")}
            />
          </label>
          <div className="filters" role="group" aria-label={t("refs.filter")}>
            {[null, ...categories].map((key) => (
              <button
                key={key ?? "all"}
                type="button"
                onClick={() => {
                  dismissTarget();
                  setFilter(key);
                }}
                aria-pressed={filter === key}
              >
                {key === null ? t("common.all") : t("refs.categories." + key)}
                <span>{references.filter((ref) => !key || ref.category === key).length}</span>
              </button>
            ))}
          </div>
          <div className="library-order" role="group" aria-label={t("refs.sort")}>
            <span>{t("refs.sort")}</span>
            <button type="button" onClick={() => order("year")} aria-pressed={sortBy === "year"}>
              {t("refs.year")} {sortBy === "year" && (ascending ? "↑" : "↓")}
            </button>
            <button type="button" onClick={() => order("alpha")} aria-pressed={sortBy === "alpha"}>
              {sortBy === "alpha" ? (ascending ? "a → z" : "z → a") : "a–z"}
            </button>
          </div>
          <button
            type="button"
            onClick={exportXML}
            className="library-export"
            disabled={!filteredRefs.length}
          >
            {t("refs.export")} <span aria-hidden="true">↓</span>
          </button>
        </aside>
        <div>
          <div className="library-count">
            <span role="status">
              {filteredRefs.length} {t("refs.found")}
            </span>
            {(search || filter) && (
              <button type="button" onClick={clear}>
                {t("refs.clear")} ×
              </button>
            )}
          </div>
          {!filteredRefs.length && <p className="empty-copy">{t("refs.empty")}</p>}
          <ul className="shelf">
            {filteredRefs.map((ref) => (
              <li key={ref.id} id={ref.id}>
                <span className="ref-year">{ref.year}</span>
                <div>
                  <h2>
                    {ref.url ? (
                      <a href={ref.url} target="_blank" rel="noopener noreferrer">
                        {ref.title}{" "}
                        <span aria-hidden="true" className="open-arrow">
                          ↗
                        </span>
                      </a>
                    ) : (
                      ref.title
                    )}
                  </h2>
                  <span className="ref-author">{ref.author}</span>
                  <p>{ref.description[locale]}</p>
                  <div className="row-foot">
                    <span>{t("refs.categories." + ref.category)}</span>
                    <span>{ref.tags.join(" · ")}</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

function generateXML(refs: Reference[], locale: Locale): string {
  const items = refs
    .map(
      (ref) => `  <reference id="${ref.id}">
    <title>${escapeXML(ref.title)}</title>
    <author>${escapeXML(ref.author)}</author>
    <category>${ref.category}</category>
    ${ref.year ? `<year>${ref.year}</year>` : ""}
    ${ref.url ? `<url>${escapeXML(ref.url)}</url>` : ""}
    <description>${escapeXML(ref.description[locale])}</description>
    <tags>${escapeXML(ref.tags.join(", "))}</tags>
  </reference>`,
    )
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<references source="v1torres.dev" locale="${locale}" exported="${new Date().toISOString()}">
${items}
</references>`;
}

function escapeXML(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
