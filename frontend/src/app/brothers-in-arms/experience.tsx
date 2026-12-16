"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { Arrow, Bars, Wordmark } from "./marks";
import { Pigment } from "./pigment";
import { ContactDialog } from "./project";

const pieces = [
  { title: "Confluence", material: "Pigment in water", id: "confluence" },
  { title: "Resonance", material: "Light through glass", id: "resonance" },
  { title: "Afterglow", material: "Ripples on ink", id: "afterglow" },
];
const asset = "/brothers-in-arms/";
const sections = ["Work", "Studio", "Lab"];
const OpenBrief = createContext<() => void>(() => {});

export function StartProject({ outline = false }: { outline?: boolean }) {
  const open = useContext(OpenBrief);
  return (
    <button
      type="button"
      className={outline ? "bia-cta bia-outline" : "bia-cta"}
      onClick={open}
      aria-haspopup="dialog"
    >
      <span>Start a project</span>
      {outline && <span className="bia-short">Contact</span>} <Arrow angle={-45} />
    </button>
  );
}

function Header() {
  const [expanded, setExpanded] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!expanded) return;
    const outside = (e: Event) => {
      if (!(e.target instanceof Element && e.target.closest(".bia-menu"))) setExpanded(false);
    };
    document.addEventListener("click", outside);
    return () => document.removeEventListener("click", outside);
  }, [expanded]);

  return (
    <header
      className="bia-header"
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
      <Wordmark />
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
        {sections.map((s) => (
          <a key={s} href={"#" + s.toLowerCase()} onClick={() => setExpanded(false)}>
            {s}
          </a>
        ))}
      </nav>
      <StartProject outline />
    </header>
  );
}

function Visual({ index, children }: { index: number; children: React.ReactNode }) {
  // Retain already loaded plates, but defer the other two until a visitor asks.
  const [loaded, setLoaded] = useState([0]);
  if (!loaded.includes(index)) setLoaded([...loaded, index]);
  return (
    <div className="bia-visual" aria-hidden="true">
      {loaded.map((i) => (
        <picture key={i} data-visible={i === index}>
          <source media="(max-width: 700px)" srcSet={asset + pieces[i].id + "-small.webp"} />
          <Image
            unoptimized
            fetchPriority="high"
            loading="eager"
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

function useScore() {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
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
    else setSelected(i);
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
    if (!error) return;
    const timeout = setTimeout(() => setError(false), 5000);
    return () => clearTimeout(timeout);
  }, [error]);

  return { player, playing, loading, error, selected, select, toggle, stop };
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
  const { player, playing, loading, error, selected, select, toggle, stop } = useScore();

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setAway(!entry.isIntersecting));
    if (hero.current) observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);

  return (
    <OpenBrief.Provider value={() => dialog.current?.showModal()}>
      <a className="bia-skip" href="#work">
        Skip to work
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
      <main>
        <section id="top" className="bia-hero" aria-labelledby="bia-heading" ref={hero}>
          <Visual index={selected}>
            <Pigment index={selected} playing={playing} score={player} />
          </Visual>
          <div className="bia-shell bia-frame">
            <Header />
            <div className="bia-intro">
              <div className="bia-label">Independent software &amp; AI studio</div>
              <h1 id="bia-heading">
                Engineering,
                <br />
                <em>in good company.</em>
              </h1>
              <p>
                Two brothers and a close friend building custom software, AI systems and automations between
                Spain and Brazil.
              </p>
              <a className="bia-cta" href="#work">
                Explore our work <Arrow angle={90} />
              </a>
            </div>
            <div className="bia-deck">
              <button
                type="button"
                className="bia-sound"
                aria-pressed={playing}
                onClick={() => toggle(selected)}
              >
                <Bars on={playing} />
                {loading ? "Loading" : playing ? "Sound on" : "Sound off"}
              </button>
              <div className="bia-track">
                <span className="bia-now" aria-live="polite" aria-atomic="true">
                  <span className="bia-mono">
                    0{selected + 1} <span>/</span> 03
                  </span>
                  <span>{pieces[selected].title}</span>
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
          <div className="bia-label">The Lab · Study 01</div>
          <div className="bia-lab-head">
            <h2 id="lab-heading">
              After <em>the Note.</em>
            </h2>
            <p>
              How long can a note last after the strings go quiet? Three studies in light, liquid and sound.
              Listen to the original scores behind the opening images.
            </p>
          </div>
          <div className="bia-albums">
            {pieces.map(({ id, title, material }, i) => {
              const on = (playing || loading) && selected === i;
              return (
                <button type="button" key={id} onClick={() => toggle(i)} aria-pressed={on}>
                  <span className="sr-only">{on ? "Pause " : "Play "}</span>
                  <span className="bia-art">
                    <Image
                      unoptimized
                      loading="lazy"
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
          {pieces[selected].title}
          <span aria-hidden="true">Ⅱ</span>
        </button>
      )}
      {error && (
        <span className="bia-alert" role="status">
          Audio unavailable. Press play to retry.
        </span>
      )}
      <ContactDialog dialog={dialog} />
    </OpenBrief.Provider>
  );
}
