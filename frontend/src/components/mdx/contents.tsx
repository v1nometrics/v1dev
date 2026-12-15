"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";

export type Heading = { id: string; label: string };

export function Contents({ headings }: { headings: Heading[] }) {
  const { t } = useLocale();
  const [current, setCurrent] = useState("");
  const [expanded, setExpanded] = useState(false);
  const links = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const targets = headings.map(({ id }) => document.getElementById(id));
    let frame = 0;
    function measure() {
      frame = 0;
      const limit = Math.min(140, window.innerHeight * 0.25);
      const reachedEnd =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      const last = targets.filter((el) => el && el.getBoundingClientRect().top <= limit).pop();
      setCurrent((reachedEnd ? targets.at(-1) : last)?.id ?? "");
    }
    function onScroll() {
      if (!frame) frame = requestAnimationFrame(measure);
    }
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [headings]);

  useEffect(() => {
    const list = links.current;
    const link = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !link || !list.clientHeight) return;
    if (link.offsetTop < list.scrollTop) list.scrollTop = link.offsetTop;
    if (link.offsetTop + link.clientHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = link.offsetTop + link.clientHeight - list.clientHeight;
    }
  }, [current]);

  const title = t("common.tableOfContents");
  return (
    <nav className="toc" aria-label={title}>
      <span>{title}</span>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls="sections"
        onClick={() => setExpanded(!expanded)}
      >
        {title} <span aria-hidden="true">{expanded ? "−" : "+"}</span>
      </button>
      <div id="sections" ref={links}>
        {headings.map(({ id, label }) => (
          <a
            key={id}
            href={"#" + id}
            aria-current={current === id ? "location" : undefined}
            onClick={() => setExpanded(false)}
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  );
}
