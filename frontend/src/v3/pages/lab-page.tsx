"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n";
import type { ProjectMeta } from "@/lib/content";
import { groupCopy, statusLabel } from "@/components/lab/lab-shared";
import { ProjectMark } from "@/components/identity/project-mark";
import ptMessages from "@/locales/pt-BR.json";
import enMessages from "@/locales/en.json";
import esMessages from "@/locales/es.json";
import { copyFor } from "../copy";
import { orderedProjects, statusGlyph, workHref } from "../helpers";
import { areas, type WorkSlug } from "../story";
import { NextPageBand, PageHead, Section } from "../components/pieces";

const msgByLocale = { "pt-BR": ptMessages, en: enMessages, es: esMessages };

export function V3LabPage({
  locale,
  projects,
}: {
  locale: Locale;
  projects: ProjectMeta[];
}) {
  const c = copyFor(locale);
  const m = msgByLocale[locale].lab;
  const ordered = useMemo(() => orderedProjects(projects), [projects]);
  const [group, setGroup] = useState("");

  const filters: [string, string, number][] = [
    ["", c.ui.all, ordered.length],
    ...areas.map(
      (a) => [a.key, c.areas[a.key].name, ordered.filter((p) => p.group === a.key).length] as [string, string, number],
    ),
  ];

  return (
    <>
      <PageHead
        title="lab"
        lead={m.description}
        rail={
          <p>
            {ordered.length} {c.ui.projectsCount}
          </p>
        }
      />

      <div className="band g">
        <div className="filters pick" role="group" aria-label={c.ui.filterArea}>
          {filters.map(([key, label, count]) => (
            <button
              key={key || "all"}
              type="button"
              data-group={key}
              aria-pressed={key === group}
              onClick={() => setGroup(key)}
            >
              {label}
              <sup>{count}</sup>
            </button>
          ))}
        </div>
      </div>

      {areas.map((a) => {
        const g = groupCopy[locale][a.key];
        const own = ordered.filter((p) => p.group === a.key);
        const hidden = Boolean(group) && group !== a.key;

        return (
          <div key={a.key} hidden={hidden}>
            <Section
              label={g.name}
              id={`g-${a.key}`}
              cls="brief"
              hue={a.tone}
              rail={
                <>
                  {g.mark && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="org" src={`/marks/${g.mark}.png`} alt="" width={36} height={36} />
                  )}
                  <p>
                    {g.role}
                    <br />
                    {g.period}
                  </p>
                  <p>{g.note}</p>
                </>
              }
            >
              {own.map((p) => {
                const w = c.works[p.slug as WorkSlug];
                const metric = p.metrics[p.slug === "sip-central-pesquisas" ? 1 : 0] ?? p.metrics[0];
                return (
                  <Link key={p.slug} className="row rise" data-work={p.slug} href={workHref(locale, p.slug)}>
                    <div className="thumb" data-morph="">
                      <ProjectMark slug={p.slug} />
                    </div>
                    <div className="what">
                      <h3>{w.word}</h3>
                      <p className="formal">{p.title}</p>
                      <p className="sum">{p.summary}</p>
                      <small className="metadata">
                        {p.stack.slice(0, 4).join(" · ")}
                        {p.stack.length > 4 ? ` +${p.stack.length - 4}` : ""}
                      </small>
                    </div>
                    <div className="fact">
                      <div>
                        {metric && (
                          <>
                            <b>{metric.value}</b>
                            {metric.label}
                          </>
                        )}
                        <p className="state">
                          <span aria-hidden="true">{statusGlyph[p.status]}</span> {statusLabel[locale][p.status]}
                          <br />
                          {p.period}
                        </p>
                      </div>
                      <span className="arrow" aria-hidden="true">
                        →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </Section>
          </div>
        );
      })}

      <NextPageBand locale={locale} page="blog" why={c.onward.lab} />
    </>
  );
}
