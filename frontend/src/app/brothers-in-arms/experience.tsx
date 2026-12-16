"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { BriefContext, useOpenBrief } from "./brief-context";
import { FluidCanvas } from "./fluid-canvas";
import { Arrow, Bars, Wordmark } from "./marks";
import { Oscilloscope } from "./oscilloscope";
import { ContactDialog } from "./project";

const pieces = [
  {
    title: "Confluence",
    material: "Pigment in dark water",
    voicing: "E add9 · Finger-plucked dispersion",
    id: "confluence",
  },
  {
    title: "Resonance",
    material: "Caustic light through glass",
    voicing: "B7 sus4 · Fluted harmonic delay",
    id: "resonance",
  },
  {
    title: "Afterglow",
    material: "Harmonic ripples on ink",
    voicing: "F#m11 · Sub-octave decay tail",
    id: "afterglow",
  },
];

const asset = "/brothers-in-arms/";
const navItems = [
  { label: "Work", href: "#work" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Method", href: "#method" },
  { label: "Studio", href: "#studio" },
  { label: "Lab", href: "#lab" },
];

export function StartProject({
  outline = false,
  label = "Book a 20-min Meet",
  shortLabel = "Book Meet",
  topic,
}: {
  outline?: boolean;
  label?: string;
  shortLabel?: string;
  topic?: string;
}) {
  const open = useOpenBrief();
  return (
    <button
      type="button"
      className={outline ? "bia-cta bia-outline" : "bia-cta"}
      onClick={() => open(topic)}
      aria-haspopup="dialog"
    >
      <span>{label}</span>
      {outline && <span className="bia-short">{shortLabel}</span>}
      <Arrow angle={-45} />
    </button>
  );
}

function Header({
  scrolled,
  playing,
  onToggleSound,
}: {
  scrolled: boolean;
  playing: boolean;
  onToggleSound: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!expanded) return;
    const outside = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest(".bia-header"))) setExpanded(false);
    };
    document.addEventListener("click", outside);
    return () => document.removeEventListener("click", outside);
  }, [expanded]);

  return (
    <div className="bia-header-wrap" data-scrolled={scrolled}>
      <header
        className="bia-header bia-shell"
        data-open={expanded}
        onKeyDown={(e) => {
          if (e.key === "Escape" && expanded) {
            setExpanded(false);
            menu.current?.focus();
          }
        }}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setExpanded(false);
        }}
      >
        <div className="bia-brand-cluster">
          <Wordmark />
          <span className="bia-availability" aria-label="Q1 pilot slot available">
            <i aria-hidden="true" /> Q1 Pilot Open
          </span>
        </div>

        <button
          type="button"
          aria-expanded={expanded}
          aria-controls="bia-nav"
          aria-label="Menu"
          className="bia-menu"
          ref={menu}
          onClick={() => setExpanded(!expanded)}
        >
          <span />
          <span />
        </button>

        <nav id="bia-nav" aria-label="Studio">
          {navItems.map(({ label, href }) => (
            <a key={label} href={href} onClick={() => setExpanded(false)}>
              {label}
            </a>
          ))}
        </nav>

        <div className="bia-header-actions">
          <button
            type="button"
            className="bia-header-sound"
            aria-pressed={playing}
            aria-label={playing ? "Mute studio audio" : "Enable studio audio"}
            onClick={onToggleSound}
          >
            <Bars on={playing} />
          </button>
          <StartProject outline label="Book a 20-min Meet" shortLabel="Book Meet" />
        </div>
      </header>
    </div>
  );
}

function Visual({ index, children }: { index: number; children: React.ReactNode }) {
  const [loaded, setLoaded] = useState([0]);
  if (!loaded.includes(index)) setLoaded([...loaded, index]);
  return (
    <div className="bia-visual" aria-hidden="true">
      {loaded.map((i) => (
        <picture key={i} data-visible={i === index}>
          <source media="(max-width: 700px)" srcSet={asset + pieces[i].id + "-small.webp"} />
          <Image
            unoptimized
            fetchPriority={i === 0 ? "high" : "auto"}
            loading={i === 0 ? "eager" : "lazy"}
            fill
            alt=""
            src={asset + pieces[i].id + ".webp"}
          />
        </picture>
      ))}
      {children}
    </div>
  );
}

function formatClockSeconds(sec: number) {
  const s = Math.max(0, Math.min(32, Math.floor(sec)));
  return "00:" + String(s).padStart(2, "0");
}

function useScore() {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [progress, setProgress] = useState(0);
  const player = useRef<HTMLAudioElement>(null);
  const request = useRef(0);

  function stop() {
    request.current++;
    player.current?.pause();
    setPlaying(false);
    setLoading(false);
  }

  async function play(i: number) {
    const audio = player.current;
    if (!audio) return;
    const id = ++request.current;
    setError(false);
    setLoading(true);
    setSelected(i);
    const url = asset + pieces[i].id + ".mp3";
    if (audio.getAttribute("src") !== url || audio.error) audio.src = url;
    try {
      await audio.play();
      if (request.current === id) setPlaying(true);
    } catch {
      if (request.current === id) {
        setPlaying(false);
        setError(true);
      }
    } finally {
      if (request.current === id) setLoading(false);
    }
  }

  function select(index: number) {
    setError(false);
    const i = (index + pieces.length) % pieces.length;
    if (playing || loading) void play(i);
    else {
      setSelected(i);
      setProgress(0);
    }
  }

  function toggle(i: number) {
    if (i === selected && (playing || loading)) stop();
    else void play(i);
  }

  useEffect(() => {
    const pauseOnHide = () => {
      if (document.hidden) stop();
    };
    document.addEventListener("visibilitychange", pauseOnHide);
    return () => document.removeEventListener("visibilitychange", pauseOnHide);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setProgress(player.current?.currentTime ?? 0);
    }, 250);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => {
    if (!error) return;
    const timeout = setTimeout(() => setError(false), 5000);
    return () => clearTimeout(timeout);
  }, [error]);

  return { player, playing, loading, error, progress, selected, select, toggle, stop };
}

export function StudioExperience({
  children,
  footer,
}: {
  children: React.ReactNode;
  footer: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const hero = useRef<HTMLElement>(null);
  const [away, setAway] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [briefTopic, setBriefTopic] = useState<string | undefined>(undefined);
  const { player, playing, loading, error, progress, selected, select, toggle, stop } = useScore();

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting));
    if (hero.current) observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  function openBrief(topic?: string) {
    if (topic) setBriefTopic(topic);
    dialog.current?.showModal();
  }

  return (
    <BriefContext.Provider value={openBrief}>
      <a className="bia-skip" href="#work">
        Skip to live system
      </a>
      <audio
        ref={player}
        loop
        preload="none"
        onError={() => {
          if (!loading) stop();
        }}
        onPause={(event) => {
          if (event.currentTarget.paused && playing && !loading) stop();
        }}
      />

      <Header scrolled={scrolled} playing={playing} onToggleSound={() => toggle(selected)} />

      <main>
        <section id="top" className="bia-hero" aria-labelledby="bia-heading" ref={hero}>
          <Visual index={selected}>
            <FluidCanvas index={selected} playing={playing} score={player} />
          </Visual>

          <div className="bia-shell bia-frame">
            <div className="bia-intro">
              <div className="bia-eyebrow-row">
                <div className="bia-label">Independent Software &amp; AI Engineering Studio</div>
                <span className="bia-coords bia-mono">ES 38.34°N · BR 07.11°S</span>
              </div>

              <h1 id="bia-heading">
                Engineering,
                <br />
                <em>in good company.</em>
              </h1>

              <p className="bia-lead">
                Two brothers and a close friend building custom internal software, source-grounded AI pipelines,
                and resilient automations for operators across Europe and the US. The engineers on your first call
                are the ones who build your system.
              </p>

              <div className="bia-hero-actions">
                <StartProject label="Book a 20-min Meet" />
                <a className="bia-cta bia-glass" href="#work">
                  <span>Test live system</span>
                  <Arrow angle={90} />
                </a>
              </div>

              <dl className="bia-proof-strip">
                <div>
                  <dt className="bia-mono">01 / Pilot Cadence</dt>
                  <dd>2–3 weeks fixed-scope build</dd>
                </div>
                <div>
                  <dt className="bia-mono">02 / Seniority</dt>
                  <dd>3 founder-engineers · Zero handoffs</dd>
                </div>
                <div>
                  <dt className="bia-mono">03 / Coverage</dt>
                  <dd>Spain (CET) &amp; Brazil (BRT) · EU + US</dd>
                </div>
              </dl>
            </div>

            <div className="bia-deck">
              <button
                type="button"
                className="bia-sound"
                aria-pressed={playing}
                onClick={() => toggle(selected)}
              >
                <Bars on={playing} />
                <span>{loading ? "Loading" : playing ? "Sound on" : "Sound off"}</span>
                {playing && <small className="bia-mono">{formatClockSeconds(progress)} / 00:32</small>}
              </button>

              <div className="bia-track">
                <span className="bia-now" aria-live="polite" aria-atomic="true">
                  <span className="bia-mono">
                    0{selected + 1} <span>/</span> 03
                  </span>
                  <span>{pieces[selected].title}</span>
                  <em className="bia-track-mat">{pieces[selected].material}</em>
                </span>
                <button
                  className="bia-round"
                  type="button"
                  aria-label="Previous artwork"
                  onClick={() => select(selected - 1)}
                >
                  <Arrow angle={180} />
                </button>
                <button
                  className="bia-round"
                  type="button"
                  aria-label="Next artwork"
                  onClick={() => select(selected + 1)}
                >
                  <Arrow />
                </button>
              </div>
            </div>
          </div>
        </section>

        {children}

        <section className="bia-lab bia-shell" id="lab" aria-labelledby="lab-heading">
          <div className="bia-section-meta">
            <div className="bia-label">05 // The Lab · Acoustic &amp; Visual Study</div>
            <span className="bia-mono">PHYSICAL-MODEL DSP · 44.1 KHZ · ZERO SAMPLES</span>
          </div>

          <div className="bia-lab-head">
            <h2 id="lab-heading">
              After <em>the Note.</em>
            </h2>
            <p>
              How long can a plucked note hold tension in a room after the strings go quiet? Our internal research
              space explores fluid shaders, physical audio synthesis, and independent developer tools.
            </p>
          </div>

          <div className="bia-scope-panel">
            <div className="bia-scope-bar">
              <span className="bia-mono">
                ACTIVE STUDY · 0{selected + 1} {pieces[selected].title.toUpperCase()} ({pieces[selected].voicing})
              </span>
              <button
                type="button"
                className="bia-scope-toggle bia-mono"
                onClick={() => toggle(selected)}
                aria-pressed={playing}
              >
                {playing ? `PAUSE · ${formatClockSeconds(progress)}` : "LISTEN TO SCORE ▶"}
              </button>
            </div>
            <Oscilloscope selected={selected} playing={playing} score={player} />
          </div>

          <div className="bia-albums">
            {pieces.map(({ id, title, material, voicing }, i) => {
              const on = (playing || loading) && selected === i;
              return (
                <button
                  type="button"
                  key={id}
                  className="bia-album-card"
                  data-active={selected === i}
                  onClick={() => toggle(i)}
                  aria-pressed={on}
                >
                  <span className="sr-only">{on ? "Pause " : "Play "}</span>
                  <span className="bia-art">
                    <Image
                      unoptimized
                      loading="eager"
                      src={asset + id + "-small.webp"}
                      width={1000}
                      height={563}
                      alt=""
                    />
                    <span aria-hidden="true" className="bia-mono">
                      0{i + 1} / 00:32
                    </span>
                    <span className="bia-disc">
                      {on ? (
                        <Bars on />
                      ) : (
                        <svg aria-hidden="true" viewBox="0 0 16 16" fill="currentColor">
                          <path d="M3 1.5v13L14 8z" />
                        </svg>
                      )}
                    </span>
                  </span>
                  <span className="bia-art-title">{title}</span>
                  <span className="bia-note">{material}</span>
                  <span className="bia-voicing bia-mono">{voicing}</span>
                </button>
              );
            })}
          </div>
        </section>
      </main>

      {footer}

      {away && (playing || loading) && (
        <button
          className="bia-playing"
          type="button"
          onClick={stop}
          aria-label={"Stop music · " + pieces[selected].title}
        >
          <Bars on={playing} />
          <span>{pieces[selected].title}</span>
          <span className="bia-mono">{formatClockSeconds(progress)}</span>
          <span aria-hidden="true">Ⅱ</span>
        </button>
      )}
      {error && (
        <span className="bia-alert" role="status">
          Audio unavailable. Press play to retry.
        </span>
      )}
      <ContactDialog dialog={dialog} initialTopic={briefTopic} />
    </BriefContext.Provider>
  );
}
