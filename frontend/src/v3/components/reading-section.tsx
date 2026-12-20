"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n";
import type { Heading } from "@/components/mdx/contents";
import { copyFor } from "../copy";
import { pageHref } from "../helpers";

export function ReadingSection({
  locale,
  kind,
  headings,
  children,
}: {
  locale: Locale;
  kind: "work" | "post";
  headings: Heading[];
  children: ReactNode;
}) {
  const c = copyFor(locale);
  const [active, setActive] = useState(0);
  const tocRef = useRef<HTMLElement>(null);
  const selectRef = useRef<HTMLSelectElement>(null);
  const showToc = headings.length > 2;

  useEffect(() => {
    if (!showToc) return;
    let frame = 0;
    const measure = () => {
      frame = 0;
      const vh = window.innerHeight;
      const els = headings.map((h) => document.getElementById(h.id));
      const now = Math.max(0, els.filter((el) => el && el.getBoundingClientRect().top < vh * 0.34).length - 1);
      setActive(now);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings, showToc]);

  useEffect(() => {
    const toc = tocRef.current;
    if (!toc || !toc.clientHeight) return;
    const cur = toc.querySelector<HTMLElement>("[aria-current]");
    if (cur && toc.scrollHeight > toc.clientHeight) {
      toc.scrollTop = cur.offsetTop - toc.clientHeight / 2;
    }
  }, [active]);

  function jumpTo(index: number) {
    const h = headings[index];
    if (!h) return;
    const el = document.getElementById(h.id);
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }

  function scrollTop() {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
    const h = document.querySelector<HTMLElement>("#view h1");
    if (h) {
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
  }

  return (
    <section className="sec g reading">
      <div className="rail">
        {showToc ? (
          <>
            <nav id="toc" ref={tocRef} aria-label={c.ui.chaptersNav}>
              {headings.map((h, i) => (
                <a
                  key={h.id}
                  href={`#${h.id}`}
                  aria-current={i === active ? "true" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    jumpTo(i);
                  }}
                >
                  <span>{h.label}</span>
                </a>
              ))}
            </nav>
            <select
              id="chapters"
              ref={selectRef}
              aria-label={c.ui.jumpChapter}
              value={active}
              onChange={(e) => jumpTo(Number(e.target.value))}
            >
              {headings.map((h, i) => (
                <option key={h.id} value={i}>
                  {i + 1}. {h.label}
                </option>
              ))}
            </select>
          </>
        ) : (
          <h2>{kind === "work" ? c.ui.aboutWork : c.ui.text}</h2>
        )}
      </div>
      <div className="story">
        {children}
        <p className="after-read">
          <Link className="link" href={pageHref(locale, kind === "work" ? "lab" : "blog")}>
            ← {kind === "work" ? c.ui.sourcePage : c.ui.allWriting}
          </Link>
          <button type="button" className="link" onClick={scrollTop}>
            {c.ui.top} ↑
          </button>
        </p>
      </div>
    </section>
  );
}
