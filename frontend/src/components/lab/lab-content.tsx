"use client";

import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { T } from "@/components/ui/t";
import type { Locale } from "@/i18n";
import {
  projectGroups,
  type ProjectGroup,
  type ProjectMeta,
} from "@/lib/project-meta";
import { groupCopy, labHref, statusGlyph, statusLabel } from "./lab-shared";

type Filter = "all" | ProjectGroup;

export function LabContent({
  projectsByLocale,
}: {
  projectsByLocale: Record<Locale, ProjectMeta[]>;
}) {
  const { locale } = useLocale();
  const [filter, setFilter] = useState<Filter>("all");
  const projects = projectsByLocale[locale];
  const copy = groupCopy[locale];

  const groups = projectGroups.filter((g) =>
    projects.some((p) => p.group === g)
  );
  const visible = filter === "all" ? groups : groups.filter((g) => g === filter);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-12 lg:py-16">
      <header className="mb-8">
        <h1 className="text-xl font-medium mb-2">
          <T k="lab.title" />
        </h1>
        <p className="text-fg-muted text-sm max-w-2xl">
          <T k="lab.description" />
        </p>
      </header>

      <nav
        aria-label={locale === "en" ? "Filter projects" : "Filtrar projetos"}
        className="mb-10 flex flex-wrap gap-x-4 gap-y-2 text-xs"
      >
        {(["all", ...groups] as Filter[]).map((g) => {
          const active = filter === g;
          const count =
            g === "all"
              ? projects.length
              : projects.filter((p) => p.group === g).length;
          return (
            <button
              key={g}
              type="button"
              onClick={() => setFilter(g)}
              aria-pressed={active}
              className={`border-none transition-colors ${
                active
                  ? "text-fg-primary underline underline-offset-4 decoration-dotted"
                  : "text-fg-subtle hover:text-fg-primary"
              }`}
            >
              {g === "all" ? (locale === "en" ? "all" : "todos") : copy[g].name}{" "}
              <span className="text-fg-subtle">{count}</span>
            </button>
          );
        })}
      </nav>

      <div className="space-y-14">
        {visible.map((group) => (
          <section key={group} aria-labelledby={`lab-${group}`}>
            <header className="mb-5 pb-3 border-b border-dotted border-border-default">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h2 id={`lab-${group}`} className="text-sm font-medium">
                  <span className="text-fg-subtle">›</span> {copy[group].name}
                </h2>
                <span className="text-xs text-fg-subtle">
                  {copy[group].period}
                </span>
              </div>
              <p className="text-xs text-fg-muted mt-1">{copy[group].role}</p>
              {copy[group].note ? (
                <p className="text-xs text-fg-subtle mt-1">{copy[group].note}</p>
              ) : null}
            </header>

            <ul className="space-y-7">
              {projects
                .filter((p) => p.group === group)
                .map((project) => (
                  <li key={project.slug}>
                    <ProjectRow project={project} locale={locale} />
                  </li>
                ))}
            </ul>
          </section>
        ))}
      </div>

      <footer className="mt-14 pt-6 border-t border-dotted border-border-default">
        <div className="flex flex-wrap gap-4 text-xs text-fg-subtle">
          {(["production", "development", "completed", "archived"] as const).map(
            (s) => (
              <span key={s}>
                {statusGlyph[s]} {statusLabel[locale][s]}
              </span>
            )
          )}
        </div>
      </footer>
    </div>
  );
}

function ProjectRow({
  project,
  locale,
}: {
  project: ProjectMeta;
  locale: Locale;
}) {
  const lead = project.metrics[0];

  return (
    <Link
      href={labHref(locale, project.slug)}
      className="group block border-none"
    >
      <div className="flex items-start gap-3">
        <span
          className="text-fg-subtle text-sm mt-0.5"
          title={statusLabel[locale][project.status]}
          aria-label={statusLabel[locale][project.status]}
        >
          {statusGlyph[project.status]}
        </span>

        <div className="flex-1 min-w-0">
          <div className="flex items-baseline justify-between gap-4 mb-1">
            <span className="text-fg-primary group-hover:text-fg-muted transition-colors font-medium">
              {project.title}
            </span>
            <span className="text-xs text-fg-subtle shrink-0">
              {project.period}
            </span>
          </div>

          <p className="text-sm text-fg-muted mb-2 max-w-3xl">
            {project.summary}
          </p>

          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-xs text-fg-subtle">
            {lead ? (
              <span className="text-fg-secondary">
                {lead.value} <span className="text-fg-subtle">{lead.label}</span>
              </span>
            ) : null}
            {lead ? <span aria-hidden>·</span> : null}
            <span>{project.stack.slice(0, 4).join(" · ")}</span>
            {project.stack.length > 4 ? (
              <span>+{project.stack.length - 4}</span>
            ) : null}
          </div>
        </div>
      </div>
    </Link>
  );
}
