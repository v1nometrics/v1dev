"use client";

import { Fragment, useMemo, useState } from "react";
import Link from "next/link";
import { profiles } from "@/config/site";
import type { Locale } from "@/i18n";
import type { ProjectMeta } from "@/lib/content";
import { monthNames, pathDates, type PathMark } from "@/lib/dates";
import type { GithubYear } from "@/lib/github";
import { nowItems, pathItems, stack } from "@/lib/profile";
import { ProjectMark } from "@/components/identity/project-mark";
import ptMessages from "@/locales/pt-BR.json";
import enMessages from "@/locales/en.json";
import esMessages from "@/locales/es.json";
import { copyFor } from "../copy";
import {
  areaHref,
  formatDay,
  orderedProjects,
  pageHref,
  plain,
  postHref,
  resolveHref,
  workHref,
} from "../helpers";
import { trail, type WorkSlug } from "../story";
import { NextPageBand, Section } from "../components/pieces";

const msgByLocale = { "pt-BR": ptMessages, en: enMessages, es: esMessages };

const periodLinks: Partial<Record<PathMark, string[]>> = {
  ua: ["econometria-modelo"],
  sip: ["sip-coleta", "sip-stance", "sip-central-pesquisas", "sip-relatorios"],
  innovatis: ["saep", "geo-estrategia", "rbac-console", "infra-aws"],
  ufpb: ["tcc-pim"],
  v1: ["timbr", "operacao-anuncios"],
};

function toolKey(t: string) {
  return plain(t)
    .replace(/k-means/, "k-medias")
    .replace(/[\s-]+/g, " ")
    .replace(/ \d+$/, "");
}

function parseDatePoint(s: string, end = false): number {
  const year = Number(s.slice(0, 4));
  if (s[4] === "-") {
    const month = Number(s.slice(5, 7));
    return year + (month - 1) / 12;
  }
  return year + (end ? 1 : 0);
}

export function V3ReadmePage({
  locale,
  projects,
  github,
}: {
  locale: Locale;
  projects: ProjectMeta[];
  github: GithubYear;
}) {
  const c = copyFor(locale);
  const m = msgByLocale[locale].readme;
  const ordered = useMemo(() => orderedProjects(projects), [projects]);
  const [hoverIdx, setHoverIdx] = useState<number>(-1);

  const email = profiles.find((p) => p.label === "email")?.url ?? "mailto:contato@v1torres.dev";
  const linkedin = profiles.find((p) => p.label === "linkedin")?.url ?? "https://www.linkedin.com/in/vin%C3%ADcius-torres-gomes/";
  const githubUrl = profiles.find((p) => p.label === "github")?.url ?? "https://github.com/v1nometrics";

  const items = pathItems[locale];
  const toc: [string, string][] = [
    ["sobre", c.profile.sections.about],
    ["trajetoria", c.profile.sections.path],
    ["metodo", c.profile.sections.method],
    ["ferramentas", c.profile.sections.stack],
    ["atividade", c.profile.sections.activity],
    ["idiomas", c.profile.sections.languages],
  ];

  // Horizontal Gantt calculation using real dates from lib/dates.ts
  const gantt = useMemo(() => {
    const nowDate = new Date();
    const yearStart = new Date(nowDate.getFullYear(), 0, 1).getTime();
    const now = nowDate.getFullYear() + (nowDate.getTime() - yearStart) / (365.25 * 864e5);

    const rows = items
      .map((item, i) => {
        const [a, b] = pathDates[item.mark];
        const from = parseDatePoint(a, false);
        const to = b === null ? now : parseDatePoint(b, true);
        const ongoing = b === null || to > now;
        const soft = a.length === 4 ? "left" : "";
        return { item, i, from, to, ongoing, soft };
      })
      .sort((x, y) => x.from - y.from || x.to - y.to);

    const lo = Math.floor(Math.min(...rows.map((r) => r.from)));
    const hi = Math.ceil(Math.max(...rows.map((r) => r.to)));
    const at = (y: number) => (y - lo) / (hi - lo);
    const years: number[] = [];
    for (let y = lo; y < hi; y++) years.push(y);
    return { rows, lo, hi, now, at, years };
  }, [items]);

  // GitHub year grid
  const firstDay = github.days[0]?.date ?? `${github.year}-01-01`;
  const leadPad = new Date(firstDay + "T12:00:00").getDay();
  const todayIso = new Date().toISOString().slice(0, 10);
  const lastActive =
    [...github.days].reverse().find((d) => d.level > 0)?.date ??
    (github.days.at(-1)?.date && github.days.at(-1)!.date <= todayIso ? github.days.at(-1)!.date : todayIso);
  const snapshotDate = lastActive > todayIso ? todayIso : lastActive;

  function jumpToId(id: string) {
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }

  function jumpToEvent(index: number) {
    const el = document.querySelectorAll<HTMLElement>(".path li")[index];
    if (!el) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "start" });
    el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }

  function worksUsing(tools: string[]) {
    return ordered.filter((p) =>
      p.stack.some((x) =>
        tools.some((t) => {
          const tx = toolKey(x);
          const tt = toolKey(t);
          return tx === tt || tx.startsWith(tt + " ") || tx.replace(/\d+$/, "") === tt;
        }),
      ),
    );
  }

  const cert = m.languages.certificate;
  const numTag = locale === "pt-BR" ? "pt-BR" : locale === "es" ? "es-ES" : "en-US";

  return (
    <>
      <div className="profile">
        <header className="bio-top band g">
          <div className="byline">
            <p>{c.profile.route}</p>
            <h1>vinícius torres</h1>
            <p className="intro-me">
              {c.profile.intro}
              <Link href={areaHref(locale, "sip")}>{c.profile.company}</Link>.
            </p>
            <div className="links">
              <a className="link" href={email}>
                email
              </a>
              <a className="link" href={linkedin} target="_blank" rel="noopener noreferrer">
                linkedin ↗
              </a>
              <a className="link" href={githubUrl} target="_blank" rel="noopener noreferrer">
                github ↗
              </a>
              <a className="link" href="https://wa.me/5581982290877" target="_blank" rel="noopener noreferrer">
                whatsapp ↗
              </a>
              <a className="link" href="/cv.pdf" target="_blank" rel="noopener noreferrer">
                {c.ui.cv} ↗
              </a>
            </div>
          </div>

          <figure className="portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/portrait.webp" alt={c.ui.portrait} width={640} height={800} />
            <figcaption>
              vinícius torres
              <span data-clocks="" />
            </figcaption>
          </figure>
        </header>

        <nav className="profile-nav band" aria-label={c.profile.onPage}>
          {toc.map(([id, label]) => (
            <button key={id} type="button" onClick={() => jumpToId(id)}>
              {label}
            </button>
          ))}
        </nav>

        <section className="sec g origin" id="sobre">
          <div className="body prose">
            <h2>{c.profile.sections.about}</h2>
            {c.profile.story.map((parts, idx) => (
              <p key={idx}>
                {parts.map((part, j) =>
                  typeof part === "string" ? (
                    <Fragment key={j}>{part}</Fragment>
                  ) : (
                    <Link key={j} href={resolveHref(locale, part.to).href}>
                      {part.text}
                    </Link>
                  ),
                )}
              </p>
            ))}
          </div>

          <aside className="rail current">
            <h2>{c.ui.now}</h2>
            <p>{m.now.edition}</p>
            <ul>
              {nowItems[locale].map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
            <Link href={pageHref(locale, "agora")} className="link">
              {c.profile.edition} →
            </Link>
          </aside>
        </section>

        <Section
          label={c.profile.sections.path}
          id="trajetoria"
          rail={<p>{c.profile.pathRail}</p>}
        >
          <div
            className="gantt"
            style={{
              ["--y" as string]: gantt.hi - gantt.lo,
              ["--now" as string]: gantt.at(gantt.now).toFixed(4),
            }}
            role="group"
            aria-label={c.profile.gantt}
          >
            <div className="axis" aria-hidden="true">
              <span />
              <span className="ticks">
                {gantt.years.map((y) => (
                  <em key={y}>
                    <i>{String(y).slice(0, 2)}</i>
                    {String(y).slice(2)}
                  </em>
                ))}
              </span>
            </div>

            {gantt.rows.map(({ item, i, from, to, ongoing, soft }) => {
              const cut = to > gantt.now ? (((gantt.now - from) / (to - from)) * 100).toFixed(1) : "100";
              return (
                <button
                  key={item.mark}
                  type="button"
                  className="lane"
                  data-event={i}
                  data-on={ongoing ? "" : undefined}
                  data-soft={soft || undefined}
                  data-near={hoverIdx === i ? "" : undefined}
                  aria-label={`${item.org}, ${item.period}`}
                  onClick={() => jumpToEvent(i)}
                >
                  <span className="who">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img className="org" src={`/marks/${item.mark}.png`} alt="" width={16} height={16} />
                    {c.profile.short[item.mark]}
                  </span>
                  <span className="lapse">
                    <b
                      style={{
                        left: `${(gantt.at(from) * 100).toFixed(2)}%`,
                        right: `${((1 - gantt.at(to)) * 100).toFixed(2)}%`,
                        ["--cut" as string]: `${cut}%`,
                      }}
                    />
                  </span>
                </button>
              );
            })}

            <div className="today" aria-hidden="true">
              <span>{c.profile.today}</span>
            </div>
          </div>

          <ol className="path" onPointerLeave={() => setHoverIdx(-1)}>
            {items.map((item, i) => {
              const resolved = item.href ? resolveHref(locale, item.href) : null;
              const linkedSlugs = periodLinks[item.mark] ?? [];
              const roleLines = item.mark === "innovatis" ? item.role.split(" · ").reduce<string[]>((acc, part, idx) => {
                if (idx % 2 === 0) acc.push(part);
                else acc[acc.length - 1] += " · " + part;
                return acc;
              }, []) : [item.role];

              return (
                <li
                  key={item.mark}
                  className="rise"
                  onPointerEnter={() => setHoverIdx(i)}
                >
                  <div className="when">{item.period}</div>
                  <div className="what">
                    <h3>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img className="org" src={`/marks/${item.mark}.png`} alt="" width={36} height={36} />
                      {resolved ? (
                        resolved.external ? (
                          <a href={resolved.href} target="_blank" rel="noopener noreferrer">
                            {item.org}&nbsp;<span aria-hidden="true">↗</span>
                          </a>
                        ) : (
                          <Link href={resolved.href}>
                            {item.org}&nbsp;<span aria-hidden="true">→</span>
                          </Link>
                        )
                      ) : (
                        item.org
                      )}
                    </h3>
                    <p className="role">
                      {roleLines.map((line, idx) => (
                        <Fragment key={idx}>
                          {idx > 0 && <br />}
                          {line}
                        </Fragment>
                      ))}
                    </p>
                    {item.note && <p className="note">{item.note}</p>}
                    {item.link && (
                      <a
                        className="org-link"
                        href={item.link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {item.link.label} ↗
                      </a>
                    )}
                    {linkedSlugs.length > 0 && (
                      <div className="made">
                        {linkedSlugs.map((slug) => {
                          const isWork = slug in c.works;
                          return (
                            <Link
                              key={slug}
                              href={isWork ? workHref(locale, slug) : postHref(locale, slug)}
                            >
                              {isWork && <ProjectMark slug={slug} />}
                              <span>
                                {isWork ? c.works[slug as WorkSlug].word : c.profile.econometricsNote} →
                              </span>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </Section>

        <Section label={m.principles.title} id="metodo">
          <div className="prose">
            <p>{c.profile.method[0]}</p>
            <p>
              {c.profile.method[1]}{" "}
              <Link href={workHref(locale, "sip-stance")}>{m.bio.case} →</Link>
            </p>
          </div>
          <ol className="principles">
            {m.principles.items.map((t, i) => (
              <li key={i} className="rise">
                {t}
              </li>
            ))}
          </ol>
          <Link className="link" href={postHref(locale, "ia-como-pipeline")}>
            {m.principles.link} →
          </Link>
        </Section>

        <Section label="stack" id="ferramentas" rail={<p>{c.profile.stackRail}</p>}>
          <dl className="skills">
            {stack.map((s) => {
              const matched = worksUsing(s.items);
              return (
                <div key={s.key}>
                  <dt>{s.label[locale]}</dt>
                  <dd>
                    {s.items.join(" · ")}
                    {matched.length > 0 && (
                      <p className="uses">
                        {c.profile.appears}{" "}
                        {matched.map((p, idx) => (
                          <Fragment key={p.slug}>
                            {idx > 0 && ", "}
                            <Link href={workHref(locale, p.slug)}>
                              {c.works[p.slug as WorkSlug].word}
                            </Link>
                          </Fragment>
                        ))}
                      </p>
                    )}
                  </dd>
                </div>
              );
            })}
          </dl>
        </Section>

        <Section label={m.github.title} id="atividade">
          <a className="link" href={githubUrl} target="_blank" rel="noopener noreferrer">
            {github.total.toLocaleString(numTag)} {c.profile.contributions} {github.year} ↗
          </a>
          <div
            className="year-scroll"
            tabIndex={0}
            role="region"
            aria-label={`${c.profile.activityLabel} ${github.year}`}
          >
            <div className="calendar">
              <div className="months">
                {monthNames(locale).map((mo) => (
                  <span key={mo}>{mo}</span>
                ))}
              </div>
              <div className="year">
                {Array.from({ length: leadPad }).map((_, idx) => (
                  <i key={`pad-${idx}`} data-l="x" />
                ))}
                {github.days.map((d) => {
                  const future = d.date > snapshotDate;
                  return (
                    <i
                      key={d.date}
                      data-l={future ? "x" : String(d.level)}
                      title={formatDay(d.date, locale)}
                    />
                  );
                })}
              </div>
            </div>
          </div>
          <p className="mute">
            {c.profile.record} {formatDay(snapshotDate, locale)} · {c.profile.darker}
          </p>
        </Section>

        <Section label={m.languages.title} id="idiomas">
          <ul className="languages">
            {m.languages.items.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
          <a className="credential" href="/cambridge-fce-b2.webp" target="_blank" rel="noopener noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/cambridge-fce-b2.webp" width={80} height={114} alt="" />
            <span>
              <strong>{cert.title}</strong>
              <br />
              {cert.issuer} · {cert.issued}
              <br />
              {cert.code}
              <br />
              <span className="link">{cert.open} ↗</span>
            </span>
          </a>
        </Section>
      </div>

      <NextPageBand
        locale={locale}
        page="lab"
        why={c.onward.readme}
        allWorkSlugs={trail.map((t) => t.slug)}
      />
    </>
  );
}
