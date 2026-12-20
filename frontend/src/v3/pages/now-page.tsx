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
import { areaHref, orderedProjects, pageHref, postHref, resolveHref, workHref } from "../helpers";
import type { WorkSlug } from "../story";
import { PageHead, Section, WritingEntry } from "../components/pieces";

const msgByLocale = { "pt-BR": ptMessages, en: enMessages, es: esMessages };

const cities = [
  { key: "alicante", name: "alicante", zone: "Europe/Madrid" },
  { key: "joao-pessoa", name: "joão pessoa", zone: "America/Fortaleza" },
] as const;

type SkySnapshot = { key: string; name: string; clock: string };

function computeSkies(locale: Locale, now: number): SkySnapshot[] {
  const tag = locale === "en" ? "en-GB" : locale === "es" ? "es-ES" : "pt-BR";
  return cities.map((city) => ({
    key: city.key,
    name: city.name,
    clock: new Date(now).toLocaleTimeString(tag, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: city.zone }),
  }));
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
    cities.map((city) => ({ key: city.key, name: city.name, clock: "" })),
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
              <p>{s.name}</p>
              <p className="clock">{s.clock}</p>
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
