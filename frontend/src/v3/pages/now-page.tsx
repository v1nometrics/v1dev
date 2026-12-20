"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n";
import type { ContentMeta, ProjectMeta } from "@/lib/content";
import { period } from "@/lib/dates";
import { nowItems } from "@/lib/profile";
import { ProjectMark } from "@/components/identity/project-mark";
import ptMessages from "@/locales/pt-BR.json";
import enMessages from "@/locales/en.json";
import esMessages from "@/locales/es.json";
import { copyFor } from "../copy";
import { areaHref, orderedProjects, pageHref, postHref, resolveHref, two, workHref } from "../helpers";
import type { WorkSlug } from "../story";
import { PageHead, Section, WritingEntry } from "../components/pieces";

const msgByLocale = { "pt-BR": ptMessages, en: enMessages, es: esMessages };

const cities = [
  { key: "alicante", name: "alicante", zone: "Europe/Madrid", lat: 38.345, lon: -0.481 },
  { key: "joao-pessoa", name: "joão pessoa", zone: "America/Fortaleza", lat: -7.115, lon: -34.861 },
] as const;

const HOUR = 36e5;
const DAY = 24 * HOUR;
const AHEAD = 12 * HOUR;

function sun({ lat, lon }: { lat: number; lon: number }, t: number): [number, number] {
  const rad = Math.PI / 180;
  const d = Math.round(t / DAY - 0.5 - 10957.5 + lon / 360) - lon / 360;
  const m = (357.5291 + 0.98560028 * d) % 360;
  const c = 1.9148 * Math.sin(m * rad) + 0.02 * Math.sin(2 * m * rad);
  const l = (m + c + 282.9372) % 360;
  const noon = d + 0.0053 * Math.sin(m * rad) - 0.0069 * Math.sin(2 * l * rad);
  const dec = Math.asin(Math.sin(l * rad) * Math.sin(23.44 * rad));
  const w = Math.acos((Math.sin(-0.833 * rad) - Math.sin(lat * rad) * Math.sin(dec)) / (Math.cos(lat * rad) * Math.cos(dec))) / rad;
  const at = (j: number) => (j + 10957.5) * DAY;
  return [at(noon - w / 360), at(noon + w / 360)];
}

type SkySnapshot = {
  key: string;
  name: string;
  clock: string;
  light: string;
  bands: { left: number; right: number }[];
  ticks: { left: number; label: string }[];
};

function computeSkies(locale: Locale, now: number): SkySnapshot[] {
  const c = copyFor(locale);
  const tag = locale === "en" ? "en-GB" : locale === "es" ? "es-ES" : "pt-BR";
  const hourIn = (zone: string, t: number) =>
    new Date(t).toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: zone });
  const x = (t: number) => ((t - now + AHEAD) / (2 * AHEAD)) * 100;

  return cities.map((city) => {
    const days = [-1, 0, 1].map((i) => sun(city, now + i * DAY));
    const day = days.find(([a, b]) => now >= a && now < b);
    const next = days.find(([a]) => a > now);
    const clock = hourIn(city.zone, now);
    const own = new Date(now).toLocaleString("sv") === new Date(now).toLocaleString("sv", { timeZone: city.zone });
    const light =
      (day
        ? `${c.now.dayUntil} ${hourIn(city.zone, day[1])}`
        : `${c.now.nightUntil} ${hourIn(city.zone, next ? next[0] : now)}`) +
      (own ? ` · ${c.now.yours}` : "");
    const localMs = Number(clock.slice(0, 2)) * HOUR + Number(clock.slice(3, 5)) * 6e4;
    const ticks: { left: number; label: string }[] = [];
    for (let h = -24; h <= 48; h += 6) {
      const t = now - localMs + h * HOUR;
      if (Math.abs(t - now) < AHEAD * 0.96) {
        ticks.push({ left: x(t), label: `${two((h + 48) % 24)}h` });
      }
    }
    const bands = days
      .filter(([a, b]) => b > now - AHEAD && a < now + AHEAD)
      .map(([a, b]) => ({
        left: Math.max(0, x(a)),
        right: Math.max(0, 100 - x(b)),
      }));
    return { key: city.key, name: city.name, clock, light, bands, ticks };
  });
}

export function V3NowPage({
  locale,
  projects,
  posts,
}: {
  locale: Locale;
  projects: ProjectMeta[];
  posts: ContentMeta[];
}) {
  const c = copyFor(locale);
  const edition = msgByLocale[locale].readme.now.edition;
  const ordered = useMemo(() => orderedProjects(projects), [projects]);
  const running = useMemo(() => ordered.filter((p) => p.group === "sip"), [ordered]);
  const timbr = useMemo(() => ordered.find((p) => p.slug === "timbr"), [ordered]);
  const [skies, setSkies] = useState<SkySnapshot[]>(() =>
    cities.map((city) => ({ key: city.key, name: city.name, clock: "", light: "", bands: [], ticks: [] })),
  );

  useEffect(() => {
    const update = () => setSkies(computeSkies(locale, Date.now()));
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, [locale]);

  const nowList = nowItems[locale];
  const metricOf = (p: ProjectMeta) => p.metrics[p.slug === "sip-central-pesquisas" ? 1 : 0] ?? p.metrics[0];

  const todayWord = locale === "pt-BR" ? "hoje" : locale === "es" ? "actualidad" : "now";

  return (
    <>
      <PageHead
        title={c.ui.now}
        lead={c.now.lead}
        rail={
          <>
            <p>{edition}</p>
            <p>{c.now.where}</p>
          </>
        }
      />

      <Section label={c.now.here} cls="here" rail={<p>{c.now.hereRail}</p>}>
        <div className="skies">
          {skies.map((s) => (
            <div key={s.key} className="sky" data-city={s.key}>
              <div className="sky-text">
                <p>{s.name}</p>
                <p className="clock">{s.clock}</p>
                <p className="light">{s.light}</p>
              </div>
              <div className="band-day" aria-hidden="true">
                {s.bands.map((b, idx) => (
                  <b key={idx} style={{ left: `${b.left.toFixed(2)}%`, right: `${b.right.toFixed(2)}%` }} />
                ))}
                {s.ticks.map((tk, idx) => (
                  <i key={idx} style={{ left: `${tk.left.toFixed(2)}%` }}>
                    {tk.label}
                  </i>
                ))}
                <u />
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Study */}
      <Section
        label={c.now.study}
        cls="task"
        rail={
          <p>
            {period("ua", locale)}
            <br />
            {c.now.university}
          </p>
        }
      >
        <div className="doing">
          <div className="thumb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="org" src="/marks/ua.png" alt="" width={56} height={56} />
          </div>
          <div className="what">
            <p className="big">{nowList[0]}</p>
            <p className="detail-now">{c.now.studyNote}</p>
          </div>
        </div>
        <div className="evidence rise">
          <dl className="modules">
            <div>
              <dt>{c.now.pairsLabel}</dt>
              {c.now.pairs.map((mod) => (
                <dd key={mod}>
                  {mod}
                  <span aria-hidden="true">
                    <i />
                    <i />
                  </span>
                </dd>
              ))}
            </div>
            <div>
              <dt>{c.now.restLabel}</dt>
              {c.now.rest.map((mod) => (
                <dd key={mod}>{mod}</dd>
              ))}
            </div>
          </dl>
        </div>
        <div className="links">
          <Link className="link" href={postHref(locale, "econometria-modelo")}>
            {c.now.studyLinks[0]} →
          </Link>
          <Link className="link" href={workHref(locale, "tcc-pim")}>
            {c.now.studyLinks[1]} →
          </Link>
        </div>
      </Section>

      {/* Work */}
      <Section
        label={c.now.work}
        cls="task"
        rail={
          <p>
            {period("sip", locale)}
            <br />
            {c.now.company}
          </p>
        }
      >
        <div className="doing">
          <div className="thumb">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="org" src="/marks/sip.png" alt="" width={56} height={56} />
          </div>
          <div className="what">
            <p className="big">{nowList[1]}</p>
            <p className="detail-now">{c.now.workNote}</p>
          </div>
        </div>
        <div className="evidence rise">
          <div className="running">
            {running.map((p) => {
              const met = metricOf(p);
              return (
                <Link key={p.slug} href={workHref(locale, p.slug)} data-work={p.slug}>
                  <span className="thumb" data-morph="">
                    <ProjectMark slug={p.slug} />
                  </span>
                  <strong>{c.works[p.slug as WorkSlug].word}</strong>
                  {met && (
                    <small>
                      {met.value} {met.label}
                    </small>
                  )}
                </Link>
              );
            })}
          </div>
        </div>
        <div className="links">
          <Link className="link" href={areaHref(locale, "sip")}>
            {c.now.workLink} →
          </Link>
        </div>
      </Section>

      {/* Own project */}
      <Section
        label={c.now.own}
        cls="task"
        rail={
          <p>
            2026 — {todayWord}
            <br />
            {c.now.ownRail}
          </p>
        }
      >
        <div className="doing">
          <div className="thumb">
            <ProjectMark slug="timbr" />
          </div>
          <div className="what">
            <p className="big">{nowList[2]}</p>
            <p className="detail-now">{c.now.ownNote}</p>
          </div>
        </div>
        <div className="evidence rise">
          <ul className="facts">
            {c.now.facts.map(([val, lbl]) => (
              <li key={val}>
                <b>{val}</b>
                <span>{lbl}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="links">
          <Link className="link" href={workHref(locale, "timbr")}>
            {c.now.ownLink} →
          </Link>
          {(timbr?.links ?? []).map((l) => {
            const resolved = resolveHref(locale, l.href);
            return resolved.external ? (
              <a
                key={l.href}
                className="link"
                href={resolved.href}
                target="_blank"
                rel="noopener noreferrer"
              >
                {l.label} ↗
              </a>
            ) : (
              <Link key={l.href} className="link" href={resolved.href}>
                {l.label} →
              </Link>
            );
          })}
        </div>
      </Section>

      <Section label={c.now.latest}>
        {posts.map((p) => (
          <WritingEntry key={p.slug} locale={locale} item={p} />
        ))}
        <div className="links">
          <Link className="link" href={pageHref(locale, "blog")}>
            {c.ui.allWriting} →
          </Link>
          <Link className="link" href={pageHref(locale, "readme")}>
            {c.now.how} →
          </Link>
        </div>
      </Section>
    </>
  );
}
