"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useLocale } from "@/components/providers/locale-provider";
import { localPath } from "@/config/site";
import { searchItems, type SearchItem } from "@/lib/search";

export function Search({ items }: { items: SearchItem[] }) {
  const { locale, t } = useLocale();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [open, setOpen] = useState(false);
  const results = open ? searchItems(query, items, locale) : [];
  const label = t("search.label");

  function show() {
    setOpen(true);
    setActive(0);
    setQuery("");
    dialog.current?.showModal();
    input.current?.focus();
  }

  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== "k" || e.altKey || e.shiftKey) return;
      e.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else show();
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);

  function go(item: SearchItem) {
    dialog.current?.close();
    const path = localPath(locale, item.path);
    // Native fragment navigation also notifies the library about hidden results.
    if (path.startsWith(window.location.pathname + "#")) {
      window.location.assign(path);
    } else {
      router.push(path);
    }
  }

  function move(index: number) {
    if (!results.length) return;
    const next = (index + results.length) % results.length;
    setActive(next);
    document.getElementById("result-" + next)?.scrollIntoView({ block: "nearest" });
  }

  return (
    <>
      <button
        className="search-trigger"
        type="button"
        onClick={show}
        aria-keyshortcuts="Meta+k Control+k"
        aria-haspopup="dialog"
        title={label + " (⌘ K / Ctrl K)"}
      >
        <span className="sr-only">{label} </span>
        <svg
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          width="18"
          height="18"
          aria-hidden="true"
        >
          <circle cx="8.5" cy="8.5" r="6" />
          <path d="M13 13l5 5" />
        </svg>
        <kbd>⌘ K</kbd>
      </button>
      <dialog
        ref={dialog}
        className="finder"
        aria-label={label}
        onClose={() => setOpen(false)}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div>
          <div className="finder-input">
            <span aria-hidden="true">›</span>
            <input
              ref={input}
              value={query}
              role="combobox"
              aria-expanded={open}
              aria-label={label}
              aria-controls="finder-results"
              aria-autocomplete="list"
              autoComplete="off"
              aria-activedescendant={results[active] ? "result-" + active : undefined}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
                document.getElementById("finder-results")?.scrollTo(0, 0);
              }}
              onKeyDown={(e) => {
                if (e.nativeEvent.isComposing) return;
                if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                  e.preventDefault();
                  move(active + (e.key === "ArrowDown" ? 1 : -1));
                } else if (e.key === "Enter" && results[active]) {
                  e.preventDefault();
                  go(results[active]);
                }
              }}
              placeholder={t("search.placeholder")}
            />
            <button
              type="button"
              aria-label={"esc · " + t("search.close")}
              onClick={() => dialog.current?.close()}
            >
              esc
            </button>
          </div>
          <ul id="finder-results" role="listbox" aria-label={t("search.results")}>
            {results.map((item, index) => (
              <li
                role="option"
                key={item.path}
                id={"result-" + index}
                aria-selected={active === index}
                onPointerMove={() => setActive(index)}
                onClick={() => go(item)}
              >
                <span className="result-type">
                  {item.type === "page"
                    ? "/"
                    : item.type === "notes"
                      ? t("blog.notes.title")
                      : item.type}
                </span>
                <span>{item.title}</span>
                <span aria-hidden="true">↵</span>
              </li>
            ))}
          </ul>
          {!results.length && open && <p role="status">{t("search.empty")}</p>}
          <div className="finder-help" aria-hidden="true">
            <span>↑ ↓ {t("search.move")}</span>
            <span>↵ {t("search.visit")}</span>
          </div>
        </div>
      </dialog>
    </>
  );
}
