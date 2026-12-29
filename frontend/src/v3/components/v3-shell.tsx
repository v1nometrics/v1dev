"use client";

import { Translated } from "../components/translated";
import { animateTranslation, rememberTranslation } from "../client/translation";
import { useLayoutEffect, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { localPath, plainPath, profiles, rssPath } from "@/config/site";
import { locales, type Locale } from "@/i18n";
import type { ContentMeta, ProjectMeta } from "@/lib/content";
import { ProjectMark } from "@/components/identity/project-mark";
import { copyFor } from "../copy";
import {
  computeItinerary,
  formatDay,
  formatDualClocks,
  orderedProjects,
  pageHref,
  pageLabel,
  plain,
  postHref,
  routeMeta,
  two,
  workHref,
  type Itinerary,
} from "../helpers";
import { order, type PageKey, type WorkSlug } from "../story";
import { initMarkPhysics } from "../client/marks";
import { findPrint, touchAllPrints } from "../client/painters";

export type ShellData = {
  projects: ProjectMeta[];
  writing: ContentMeta[];
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const localeLabels: Record<Locale, string> = {
  en: "en",
  "pt-BR": "pt",
  es: "es",
};

type FinderItem = {
  group: string;
  url: string;
  external?: boolean;
  label: string;
  kind: string;
  slug?: string;
  text: string;
};

export function V3Shell({
  locale,
  data,
  children,
}: {
  locale: Locale;
  data: ShellData;
  children: ReactNode;
}) {
  const pathname = usePathname() || "/";
  const router = useRouter();
  const c = copyFor(locale);
  const info = useMemo(() => routeMeta(pathname), [pathname]);
  const projects = useMemo(() => orderedProjects(data.projects), [data.projects]);
  // Leave the connection free for the study's charts and data until a reader navigates.
  const navPrefetch = info.isWork && projects.some(p => p.slug === info.slug && p.layout === "study")
    ? false : undefined;
  const baseItinerary = useMemo(
    () => computeItinerary(pathname, locale, data.writing),
    [pathname, locale, data.writing],
  );

  const initialHomeTrip = useMemo<Itinerary>(
    () => ({
      i: 0,
      n: 9,
      prev: null,
      next: { href: pageHref(locale, "inicio"), name: c.ui.question },
    }),
    [locale, c.ui.question],
  );
  const [homeTrip, setHomeTrip] = useState<Itinerary>(initialHomeTrip);
  const [finderOpen, setFinderOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [chosen, setChosen] = useState(0);
  const [copyState, setCopyState] = useState<"idle" | "copied" | "selected">("idle");
  const [clocks, setClocks] = useState("");

  const topRef = useRef<HTMLElement>(null);
  const viewRef = useRef<HTMLElement>(null);
  const colophonRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const finderRef = useRef<HTMLDialogElement>(null);
  const askRef = useRef<HTMLInputElement>(null);
  const sayRef = useRef<HTMLDivElement>(null);
  const mailRef = useRef<HTMLAnchorElement>(null);

  const trip = info.kind === "inicio" ? homeTrip : baseItinerary;

  const github = profiles.find((p) => p.label === "github")?.url ?? "https://github.com/v1nometrics";
  const linkedin = profiles.find((p) => p.label === "linkedin")?.url ?? "https://www.linkedin.com/in/vin%C3%ADcius-torres-gomes/";
  const email = profiles.find((p) => p.label === "email")?.url ?? "mailto:contato@v1torres.dev";
  const address = email.replace("mailto:", "");

  const announce = useCallback((msg: string) => {
    if (sayRef.current) sayRef.current.textContent = msg;
  }, []);

  const scrollTop = useCallback(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduced ? "instant" : "smooth" });
    const h = viewRef.current?.querySelector<HTMLElement>("h1");
    if (h) {
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
  }, []);

  // Dual clocks ticker
  useEffect(() => {
    const tick = () => {
      const text = formatDualClocks(locale);
      setClocks(text);
      document.querySelectorAll<HTMLElement>("[data-clocks]").forEach((el) => {
        if (el.textContent !== text) el.textContent = text;
      });
    };
    tick();
    const id = window.setInterval(tick, 5000);
    return () => window.clearInterval(id);
  }, [locale, pathname]);

  // Global spring physics for .project-mark miniatures
  useEffect(() => initMarkPhysics(), []);

  // Touch prints when web fonts finish loading
  useEffect(() => {
    document.fonts?.ready.then(() => touchAllPrints());
  }, [pathname]);

  // Scroll-driven orchestration: header tone, auto-hide, chapters, thesis, progress, timeline, rise/reveal
  useEffect(() => {
    const top = topRef.current;
    const view = viewRef.current;
    const colophon = colophonRef.current;
    const progress = progressRef.current;
    if (!top || !view || !colophon || !progress) return;

    const pinned = window.matchMedia("(min-height: 580px) and (prefers-reduced-motion: no-preference)");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const mobileChapter = window.matchMedia("(max-width: 820px)");

    // Ensure meta[name=theme-color] exists
    let themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!themeMeta) {
      themeMeta = document.createElement("meta");
      themeMeta.name = "theme-color";
      document.head.appendChild(themeMeta);
    }

    // Keep the current stamp visible on rotation and after web fonts settle.
    // Only react to layout changes so swiping the strip remains unrestricted.
    const mine = view.querySelector<HTMLElement>(".stamp[aria-current]");
    const rail = view.querySelector<HTMLElement>(".strip");
    let stripObserver: ResizeObserver | undefined;
    if (mine && rail) {
      stripObserver = new ResizeObserver(() => {
        if (rail.scrollWidth <= rail.clientWidth) return;
        const stamp = mine.getBoundingClientRect();
        const strip = rail.getBoundingClientRect();
        rail.scrollLeft += stamp.left - strip.left + (stamp.width - strip.width) / 2;
      });
      stripObserver.observe(rail);
      if (rail.firstElementChild) stripObserver.observe(rail.firstElementChild);
    }

    // Honor the target’s sticky header offset on direct links and locale changes.
    if (window.location.hash) {
      const rawId = window.location.hash.slice(1);
      const id = rawId.startsWith("lab-") ? "g-" + rawId.slice(4) : rawId;
      const target = document.getElementById(id);
      if (target) {
        requestAnimationFrame(() => {
          const offset = parseFloat(getComputedStyle(target).scrollMarginTop) || 60;
          const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - offset);
          window.scrollTo({ top: y, behavior: "instant" });
        });
      }
    }

    // Reveal / rise IntersectionObserver
    const eye = new IntersectionObserver((list) => {
      for (const { target, isIntersecting } of list) {
        target.toggleAttribute("data-live", isIntersecting);
        if (isIntersecting && !target.hasAttribute("data-seen")) {
          target.setAttribute("data-seen", "");
        }
      }
    });
    view.querySelectorAll(".rise, .reveal").forEach((el) => eye.observe(el));

    let lastY = window.scrollY;
    let queued = false;
    let painted = false;
    let halt = -1;
    let resting: ReturnType<typeof setTimeout> | undefined;

    const measure = () => {
      queued = false;
      const y = window.scrollY;
      const vh = window.innerHeight;
      const delta = y - lastY;
      if (y < 80) top.removeAttribute("data-away");
      else if (Math.abs(delta) > 6) top.toggleAttribute("data-away", delta > 0);
      if (Math.abs(delta) > 6 || y < 80) lastY = y;

      // Header borrows colour of whatever section sits under it
      let under = view.dataset.tone || "papel";
      const toned: HTMLElement[] = [view, ...Array.from(view.querySelectorAll<HTMLElement>("[data-tone]")), colophon];
      for (const el of toned) {
        const r = el.getBoundingClientRect();
        if (r.top <= 30 && r.bottom > 30 && el.dataset.tone) under = el.dataset.tone;
      }
      if (top.dataset.tone !== under || !painted) {
        painted = true;
        top.dataset.tone = under;
        const paper = getComputedStyle(top).getPropertyValue("--paper").trim();
        if (paper) {
          themeMeta!.content = paper;
          document.documentElement.style.background = paper;
        }
      }

      // Thesis sentence scroll illumination
      view.querySelectorAll<HTMLElement>(".spoken").forEach((said) => {
        const hold = said.closest<HTMLElement>(".thesis .hold");
        if (hold && pinned.matches) {
          // Pinned: the whole stretch of the section is the reading, words first, the promise after.
          // The pinned frame is a full screen; pull what follows up so only a calm ~70px remains under the sentence.
          const lead = hold.querySelector<HTMLElement>(".lead");
          if (lead) {
            const body = lead.offsetTop + lead.offsetHeight - said.offsetTop;
            const pull = -Math.max(0, (vh - body) / 2 - 24);
            if (Math.abs(pull - (parseFloat(hold.style.getPropertyValue("--pull")) || 0)) > 1) {
              hold.style.setProperty("--pull", pull.toFixed(0) + "px");
            }
          }
          const r = hold.getBoundingClientRect();
          const t = clamp(-r.top / Math.max(1, r.height - vh));
          said.style.setProperty("--p", clamp(t / 0.7).toFixed(3));
          hold.style.setProperty("--end", clamp((t - 0.7) / 0.3).toFixed(3));
          return;
        }
        const r = said.getBoundingClientRect();
        if (r.top < vh && r.bottom > 0) {
          said.style.setProperty("--p", pinned.matches ? clamp((vh * 0.86 - r.top) / (vh * 0.4)).toFixed(3) : "1");
        }
      });

      // Home scroll-driven chapters
      if (info.kind === "inicio") {
        view.querySelectorAll<HTMLElement>(".chapter").forEach((ch) => {
          const r = ch.getBoundingClientRect();
          if (r.bottom < -vh * 0.2 || r.top > vh * 1.2) return;
          const pin = ch.querySelector<HTMLElement>(".pin");
          if (!pin) return;
          // Use the CSS frame, not innerHeight, which changes with mobile browser chrome.
          const mobile = mobileChapter.matches;
          const travel = Math.max(1, r.height - pin.offsetHeight * (mobile ? 1 : 2));
          const approach = mobile ? travel * 1.2 : pin.offsetHeight * 0.28;
          const p = pinned.matches ? clamp((approach - r.top) / (travel + approach)) : 1;
          const canvas = ch.querySelector<HTMLCanvasElement>("canvas[data-art]");
          if (canvas) findPrint(canvas)?.set(p);
          // The reading clock starts only once the chapter has settled.
          const reading = pinned.matches ? clamp(-r.top / travel) : 1;
          const beats = ch.querySelectorAll<HTMLElement>(".beats li");
          // Each sentence fades in on its own, in order. On a phone the three sit
          // in a column, so each waits until it reaches the screen; on a desktop
          // the first waits for the frame and the other two follow the reading clock.
          const inView = (el: HTMLElement) => el.getBoundingClientRect().top < vh * 0.88;
          let lit = -1;
          if (!pinned.matches) lit = beats.length - 1;
          else if (mobile) beats.forEach((el, idx) => { if (idx === lit + 1 && inView(el)) lit = idx; });
          else if (beats[0] && inView(beats[0])) lit = reading >= 0.78 ? 2 : reading >= 0.44 ? 1 : 0;
          // A fast scroll can light several at once: stagger the ones that arrive together.
          let arriving = 0;
          beats.forEach((el, idx) => {
            const on = idx <= lit;
            if (on === el.hasAttribute("data-on")) return;
            el.style.setProperty("--beat-delay", on ? `${arriving++ * 180}ms` : "0ms");
            el.toggleAttribute("data-on", on);
          });
        });

        // Home stops itinerary
        const stops = Array.from(view.querySelectorAll<HTMLElement>("[data-stop]"));
        if (stops.length) {
          let activeIdx = 0;
          stops.forEach((el, idx) => {
            if (el.getBoundingClientRect().top <= vh * 0.5) activeIdx = idx;
          });
          if (activeIdx !== halt) {
            halt = activeIdx;
            const stopAt = (j: number) =>
              stops[j] ? { href: pageHref(locale, "inicio"), name: stops[j].dataset.stop || "" } : null;
            setHomeTrip({
              i: activeIdx,
              n: stops.length,
              prev: stopAt(activeIdx - 1),
              next: stopAt(activeIdx + 1),
            });
          }
        }

        // Hero globe subtle scroll turn
        if (!reduced.matches && y < vh * 1.1) {
          const atlasCanvas = view.querySelector<HTMLCanvasElement>("#atlas canvas[data-art]");
          const atlas = atlasCanvas ? findPrint(atlasCanvas) : undefined;
          if (atlas) {
            const turn = Math.round(((-0.34 * y) / vh) * 110) / 110;
            if (turn !== atlas.s.turn) {
              atlas.s.turn = turn;
              atlas.touch();
            }
          }
        }
      }

      // Readme timeline current marker
      if (info.kind === "readme") {
        const events = Array.from(view.querySelectorAll<HTMLElement>(".path li"));
        if (events.length) {
          let current = events[0];
          for (const li of events) {
            if (li.getBoundingClientRect().top <= vh * 0.42) current = li;
          }
          events.forEach((li) => li.toggleAttribute("data-current", li === current));
        }
      }

      // Reading progress bar
      const read = view.querySelector<HTMLElement>(".reading");
      if (read) {
        const r = read.getBoundingClientRect();
        const start = Math.min(vh * 0.5, r.top + y);
        const pct = clamp((start - r.top) / Math.max(1, r.height + start - vh * 0.5));
        progress.style.transform = `scaleX(${pct})`;
      } else {
        progress.style.transform = "scaleX(0)";
      }
    };

    const queue = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(measure);
      }
    };

    const onScroll = () => {
      queue();
      view.querySelectorAll<HTMLElement>(".strip,.kin,.highlights,.made,.running").forEach((st) => {
        st.dataset.hold = "";
      });
      if (resting) clearTimeout(resting);
      resting = setTimeout(() => {
        view.querySelectorAll<HTMLElement>("[data-hold]").forEach((st) => st.removeAttribute("data-hold"));
      }, 140);
    };

    top.removeAttribute("data-away");
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", queue);
    pinned.addEventListener("change", queue);

    return () => {
      eye.disconnect();
      stripObserver?.disconnect();
      if (resting) clearTimeout(resting);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", queue);
      pinned.removeEventListener("change", queue);
    };
  }, [pathname, info.kind, locale]);

  // Home chapter walk for Prev/Next arrows
  const walkHome = useCallback(
    (dir: 1 | -1) => {
      const view = viewRef.current;
      if (!view) return;
      const pinned = window.matchMedia("(min-height: 580px) and (prefers-reduced-motion: no-preference)");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const stops = Array.from(view.querySelectorAll<HTMLElement>("[data-stop]")).map((el) => {
        const y = el.getBoundingClientRect().top + window.scrollY;
        const pin = el.matches(".chapter") && pinned.matches ? el.querySelector<HTMLElement>(".pin") : null;
        const rest = pin && !window.matchMedia("(max-width: 820px)").matches
          ? y + Math.max(0, el.offsetHeight - 2 * pin.offsetHeight)
          : y;
        return { el, name: el.dataset.stop || "", y: Math.min(rest, maxScroll) };
      });
      const y = window.scrollY;
      const target =
        dir > 0
          ? stops.find((k) => k.y > y + 8)
          : [...stops].reverse().find((k) => k.y < y - 8);
      if (target) {
        window.scrollTo({ top: target.y, behavior: reduced.matches ? "instant" : "smooth" });
        announce(target.name);
      }
    },
    [announce],
  );

  // Finder items list
  const listing = useMemo<FinderItem[]>(() => {
    const pagesList: FinderItem[] = (
      [
        ["inicio", c.ui.home, ""],
        ["readme", "readme", c.ui.pageHints.readme],
        ["lab", "lab", c.ui.pageHints.lab],
        ["blog", "blog", c.ui.pageHints.blog],
        ["refs", "refs", c.ui.pageHints.refs],
        ["agora", c.ui.now, c.ui.pageHints.agora],
      ] as [PageKey, string, string][]
    ).map(([k, label, kind]) => ({
      group: c.ui.groups.pages,
      url: pageHref(locale, k),
      label,
      kind,
      text: `${k} ${label} ${kind}`,
    }));

    const worksList: FinderItem[] = projects.map((p) => {
      const w = c.works[p.slug as WorkSlug];
      const areaName = c.areas[p.group].name;
      return {
        group: c.ui.groups.projects,
        url: workHref(locale, p.slug),
        label: w.word,
        kind: areaName,
        slug: p.slug,
        text: [w.word, p.slug, w.ask, p.title, p.org, p.summary, ...p.stack, ...(p.keywords ?? [])].join(" "),
      };
    });

    const textsList: FinderItem[] = data.writing.map((p) => ({
      group: c.ui.groups.texts,
      url: postHref(locale, p.slug),
      label: p.title,
      kind: formatDay(p.date, locale),
      text: [p.slug, p.title, p.summary, ...p.tags].join(" "),
    }));

    const contactList: FinderItem[] = [
      { label: "linkedin", url: linkedin, external: true, kind: "↗" },
      { label: "github", url: github, external: true, kind: "↗" },
      { label: c.ui.cv, url: "/cv.pdf", external: true, kind: "↗" },
      { label: "email", url: email, external: false, kind: address },
    ].map((item) => ({
      group: c.ui.groups.contact,
      url: item.url,
      external: item.external,
      label: item.label,
      kind: item.kind,
      text: `${item.label} ${c.ui.contact} cv`,
    }));

    return [...pagesList, ...worksList, ...textsList, ...contactList];
  }, [c, locale, projects, data.writing, linkedin, github, email, address]);

  const hits = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return listing;
    const terms = plain(trimmed).split(/\s+/);
    const filtered = listing.filter((h) => {
      const t = plain(h.text);
      return terms.every((x) => t.includes(x));
    });
    filtered.sort(
      (a, b) => Number(plain(b.label).startsWith(terms[0])) - Number(plain(a.label).startsWith(terms[0])),
    );
    return filtered;
  }, [listing, query]);

  const openFinder = useCallback(() => {
    const dlg = finderRef.current;
    if (!dlg || dlg.open) return;
    setQuery("");
    setChosen(0);
    setFinderOpen(true);
    dlg.showModal();
    if (window.matchMedia("(hover: hover)").matches) {
      requestAnimationFrame(() => askRef.current?.focus());
    } else {
      dlg.tabIndex = -1;
      dlg.focus();
    }
  }, []);

  const closeFinder = useCallback(() => {
    const dlg = finderRef.current;
    if (dlg?.open) dlg.close();
    setFinderOpen(false);
  }, []);

  // Global keyboard shortcuts (Cmd/Ctrl+K, ArrowLeft/ArrowRight)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (finderRef.current?.open) closeFinder();
        else openFinder();
        return;
      }
      if (finderRef.current?.open || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const step = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
      if (!step) return;
      if (
        e
          .composedPath()
          .some((n) => n instanceof Element && n.matches('input,select,textarea,[role=tab],[role=slider],[tabindex="0"]'))
      ) {
        return;
      }
      e.preventDefault();
      const target = document.getElementById(step > 0 ? "next" : "prev");
      target?.click();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openFinder, closeFinder]);

  useLayoutEffect(() => animateTranslation(localPath(locale, plainPath(pathname))), [locale, pathname]);

  // Switch locale keeping current path & hash
  const switchLocale = useCallback(
    (target: Locale) => {
      if (target === locale) return;
      const nextUrl = localPath(target, plainPath(pathname)) + (typeof window !== "undefined" ? window.location.hash : "");
      closeFinder();
      rememberTranslation(localPath(target, plainPath(pathname)));
      router.push(nextUrl);
    },
    [locale, pathname, router, closeFinder],
  );

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(address);
      setCopyState("copied");
      announce(c.ui.copied);
    } catch {
      if (mailRef.current) {
        const range = document.createRange();
        range.selectNodeContents(mailRef.current);
        const sel = window.getSelection();
        sel?.removeAllRanges();
        sel?.addRange(range);
      }
      setCopyState("selected");
    }
    setTimeout(() => {
      setCopyState("idle");
      announce("");
    }, 2200);
  }

  const navPages = order.slice(1) as Exclude<PageKey, "inicio">[];

  return (
    <>
      <button
        type="button"
        id="skip"
        onClick={() => {
          if (viewRef.current) {
            viewRef.current.tabIndex = -1;
            viewRef.current.focus();
          }
        }}
      >
        {c.ui.skip}
      </button>

      <header ref={topRef} id="top" data-tone={info.topTone}>
        <Link
          className="logo"
          prefetch={navPrefetch}
          href={pageHref(locale, "inicio")}
          aria-label={c.ui.brand}
          onClick={(e) => {
            if (info.kind === "inicio") {
              e.preventDefault();
              scrollTop();
            }
          }}
        >
          ›v1<i aria-hidden="true">_</i>
        </Link>

        <nav id="nav" aria-label={c.ui.pages}>
          {navPages.map((k) => {
            const active = info.kind === k;
            const ariaCurrent = active ? (info.isWork || info.isPost ? "true" : "page") : undefined;
            return (
              <Link
                key={k}
                prefetch={navPrefetch}
                href={pageHref(locale, k)}
                aria-current={ariaCurrent}
                onClick={(e) => {
                  if (active && !info.isWork && !info.isPost) {
                    e.preventDefault();
                    scrollTop();
                  }
                }}
              >
                <Translated text={pageLabel(locale, k)} />
              </Link>
            );
          })}
        </nav>

        <div className="tools">
          {trip && (
            <nav className="step" aria-label={c.ui.route}>
              {trip.prev ? (
                <Link
                  id="prev"
                  prefetch={navPrefetch}
                  href={trip.prev.href}
                  data-way="prev"
                  data-name={trip.prev.name}
                  aria-label={`${c.ui.previous}: ${trip.prev.name}`}
                  onClick={(e) => {
                    if (info.kind === "inicio") {
                      e.preventDefault();
                      walkHome(-1);
                    }
                  }}
                >
                  ←
                </Link>
              ) : (
                <a id="prev" aria-disabled="true" aria-label={c.ui.noPrevious}>
                  ←
                </a>
              )}
              <span id="where">
                {two(trip.i + 1)}/{two(trip.n)}
              </span>
              {trip.next ? (
                <Link
                  id="next"
                  prefetch={navPrefetch}
                  href={trip.next.href}
                  data-way="next"
                  data-name={trip.next.name}
                  aria-label={`${c.ui.next}: ${trip.next.name}`}
                  onClick={(e) => {
                    if (info.kind === "inicio") {
                      e.preventDefault();
                      walkHome(1);
                    }
                  }}
                >
                  →
                </Link>
              ) : (
                <a id="next" aria-disabled="true" aria-label={c.ui.noNext}>
                  →
                </a>
              )}
            </nav>
          )}

          <div className="lang" role="group" aria-label={c.ui.language}>
            {locales.map((loc) => (
              <button
                key={loc}
                type="button"
                aria-current={loc === locale ? "true" : undefined}
                onClick={() => switchLocale(loc)}
              >
                {localeLabels[loc]}
              </button>
            ))}
          </div>

          <button type="button" id="index" aria-haspopup="dialog" onClick={openFinder}>
            <span className="wide">
              {c.ui.index} <kbd>⌘K</kbd>
            </span>
            <span className="narrow">{c.ui.menu}</span>
          </button>
        </div>

        <div ref={progressRef} id="progress" aria-hidden="true" />
      </header>

      <main
        ref={viewRef}
        id="view"
        data-tone={info.tone}
        data-flow={info.flow ? "" : undefined}
      >
        {children}
      </main>

      <footer ref={colophonRef} id="colophon" data-tone="atlantico">
        <div className="g band">
          <h2 className="sr">{c.ui.contact}</h2>
          <div className="mail">
            <a ref={mailRef} href={email}>
              {address}
            </a>
            <button type="button" className="link" id="copymail" onClick={copyEmail}>
              {copyState === "copied"
                ? `${c.ui.copied} ✓`
                : copyState === "selected"
                  ? c.ui.selected
                  : c.ui.copyAddress}
            </button>
          </div>
          <div className="links">
            <a className="link" href={linkedin} target="_blank" rel="noopener noreferrer">
              linkedin ↗
            </a>
            <a className="link" href={github} target="_blank" rel="noopener noreferrer">
              github ↗
            </a>
            <a className="link" href="/cv.pdf" target="_blank" rel="noopener noreferrer">
              {c.ui.cv} ↗
            </a>
          </div>
          <p className="credit">
            <span>{c.ui.credit} ›v1_</span>
            <span data-clocks="">{clocks}</span>
            <a href="https://github.com/v1nometrics/v1dev" target="_blank" rel="noopener noreferrer">
              {c.ui.source} ↗
            </a>
            <a href={rssPath(locale)} target="_blank" rel="noopener noreferrer">
              rss ↗
            </a>
            <button type="button" onClick={scrollTop}>
              {c.ui.topShort} ↑
            </button>
          </p>
        </div>
      </footer>

      <dialog
        ref={finderRef}
        id="finder"
        data-tone="papel"
        aria-label={c.ui.indexLabel}
        onClose={() => setFinderOpen(false)}
        onClick={(e) => {
          if (e.target === finderRef.current) closeFinder();
        }}
      >
        <form
          className="ask"
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            const item = hits[chosen];
            if (!item) return;
            closeFinder();
            if (item.external) window.open(item.url, "_blank", "noopener,noreferrer");
            else if (item.url.startsWith("mailto:")) window.location.href = item.url;
            else router.push(item.url);
          }}
        >
          <input
            ref={askRef}
            type="search"
            id="ask"
            autoComplete="off"
            spellCheck={false}
            placeholder={c.ui.ask}
            aria-label={c.ui.askLabel}
            role="combobox"
            aria-expanded={finderOpen}
            aria-controls="hits"
            aria-autocomplete="list"
            aria-activedescendant={hits[chosen] ? `hit-${chosen}` : undefined}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setChosen(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                closeFinder();
                return;
              }
              if (e.key === "Enter") {
                e.preventDefault();
                const item = hits[chosen];
                if (!item) return;
                closeFinder();
                if (item.external) window.open(item.url, "_blank", "noopener,noreferrer");
                else if (item.url.startsWith("mailto:")) window.location.href = item.url;
                else router.push(item.url);
                return;
              }
              if ((e.key === "ArrowDown" || e.key === "ArrowUp") && hits.length) {
                e.preventDefault();
                const next = (chosen + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length;
                setChosen(next);
                document.getElementById(`hit-${next}`)?.scrollIntoView({ block: "nearest" });
              }
            }}
          />
          <button type="button" data-close="" onClick={closeFinder}>
            {c.ui.close}
          </button>
        </form>

        <div className="finder-lang" role="group" aria-label={c.ui.language}>
          <span>{c.ui.language}:</span>
          {locales.map((loc) => (
            <button
              key={loc}
              type="button"
              aria-current={loc === locale ? "true" : undefined}
              onClick={() => switchLocale(loc)}
            >
              {localeLabels[loc]}
            </button>
          ))}
        </div>

        <div id="hits" role="listbox" aria-label={c.ui.hits}>
          {hits.length === 0 ? (
            <p className="empty">{c.ui.nothing}</p>
          ) : (
            (() => {
              let lastGroup = "";
              return hits.map((h, i) => {
                const showHeading = !query.trim() && h.group !== lastGroup;
                if (showHeading) lastGroup = h.group;
                const commonProps = {
                  id: `hit-${i}`,
                  role: "option" as const,
                  tabIndex: -1,
                  "aria-selected": i === chosen,
                  onPointerMove: () => {
                    if (chosen !== i) setChosen(i);
                  },
                  onClick: () => closeFinder(),
                };
                const inner = (
                  <>
                    {h.slug ? <ProjectMark slug={h.slug} settled /> : <span />}
                    <span>{h.label}</span>
                    <small>{h.kind}</small>
                  </>
                );
                return (
                  <div key={`${h.group}-${h.url}-${i}`}>
                    {showHeading && <h2 role="presentation">{h.group}</h2>}
                    {h.external || h.url.startsWith("mailto:") ? (
                      <a
                        {...commonProps}
                        href={h.url}
                        target={h.external ? "_blank" : undefined}
                        rel={h.external ? "noopener noreferrer" : undefined}
                      >
                        {inner}
                      </a>
                    ) : (
                      <Link {...commonProps} href={h.url}>
                        {inner}
                      </Link>
                    )}
                  </div>
                );
              });
            })()
          )}
        </div>
      </dialog>

      <div ref={sayRef} id="say" role="status" className="sr" />
    </>
  );
}
