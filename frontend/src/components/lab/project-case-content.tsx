"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import { ProjectMark } from "@/components/identity/project-mark";
import type { Locale } from "@/i18n";
import type { ProjectMeta } from "@/lib/project-meta";
import { groupCopy, labHref, statusGlyph, statusLabel } from "./lab-shared";

export function ProjectCaseContent({
  metaByLocale,
  bodyByLocale,
}: {
  metaByLocale: Record<Locale, ProjectMeta>;
  bodyByLocale: Record<Locale, ReactNode>;
}) {
  const { locale } = useLocale();
  const meta = metaByLocale[locale];
  const en = locale === "en";
  const group = groupCopy[locale][meta.group];

  return (
    <article className="frame reader">
      <header className="reader-cover">
        <div className="case-nav">
          <Link className="back-link" href={labHref(locale) + "#lab-" + meta.group}>
            ← lab / {group.name}
          </Link>
          <span>
            {statusGlyph[meta.status]} {statusLabel[locale][meta.status]} · {meta.period}
          </span>
        </div>
        <div className="case-head">
          <h1>{meta.title}</h1>
          <ProjectMark slug={meta.slug} />
        </div>
        <p className="case-summary">{meta.summary}</p>
        <dl className="case-meta">
          <dt>{en ? "for" : "para"}</dt>
          <dd>{meta.org}</dd>
          <dt>{locale === "es" ? "función" : en ? "role" : "papel"}</dt>
          <dd>{meta.role}</dd>
          {meta.stack.length > 0 && (
            <>
              <dt>stack</dt>
              <dd>{meta.stack.join(" · ")}</dd>
            </>
          )}
          {meta.links.length > 0 && (
            <>
              <dt>{locale === "es" ? "enlaces" : "links"}</dt>
              <dd className="case-links">
                {meta.links.map(({ href, label }) => (
                  <a
                    key={href}
                    href={href}
                    target={href.startsWith("http") ? "_blank" : undefined}
                    rel="noreferrer"
                  >
                    {label} <span aria-hidden="true">↗</span>
                  </a>
                ))}
              </dd>
            </>
          )}
        </dl>
        {meta.metrics.length > 0 && (
          <ul className="case-metrics">
            {meta.metrics.map(({ label, value }) => (
              <li key={label}>
                <span>{value}</span>
                {label}
              </li>
            ))}
          </ul>
        )}
      </header>
      <div key={locale} className="mdx-locale-body">
        {bodyByLocale[locale]}
      </div>
      <Link href={labHref(locale)} className="back-link">
        ← {locale === "es" ? "todos los proyectos" : en ? "all projects" : "todos os projetos"}
      </Link>
    </article>
  );
}
