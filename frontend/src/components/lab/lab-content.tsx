"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { PageIntro } from "@/components/ui/page-intro";
import { ScrambleText } from "@/components/ui/scramble-text";
import { ProjectMark } from "@/components/identity/project-mark";
import type { Locale } from "@/i18n";
import {
  projectGroups,
  projectStatuses,
  type ProjectGroup,
  type ProjectMeta,
} from "@/lib/project-meta";
import { groupCopy, labHref, statusGlyph, statusLabel } from "./lab-shared";

type Filter = "all" | ProjectGroup;

export function LabContent({ projectsByLocale }: { projectsByLocale: Record<Locale, ProjectMeta[]> }) {
  const { locale, t } = useLocale();
  const [filter, setFilter] = useState<Filter>("all");
  const projects = projectsByLocale[locale];
  const copy = groupCopy[locale];
  const groups = projectGroups.filter((key) => projects.some((project) => project.group === key));
  const visible = filter === "all" ? groups : groups.filter((key) => key === filter);

  return (
    <div className="frame index-page lab">
      <PageIntro page="lab" count={projects.length} />
      <div
        className="filters"
        role="group"
        aria-label={locale === "es" ? "Filtrar proyectos" : locale === "en" ? "Filter projects" : "Filtrar projetos"}
      >
        {(["all", ...groups] as Filter[]).map((key) => (
          <button key={key} type="button" aria-pressed={filter === key} onClick={() => setFilter(key)}>
            <ScrambleText text={key === "all" ? t("common.all") : copy[key].name} />
            <span>
              {key === "all" ? projects.length : projects.filter((p) => p.group === key).length}
            </span>
          </button>
        ))}
      </div>
      {!visible.length && <p className="empty-copy">{t("lab.empty")}</p>}
      {visible.map((key) => (
        <section
          key={key}
          className="split lab-group"
          id={"lab-" + key}
          aria-labelledby={"group-" + key}
        >
          <div className="side-label">
            <h2 id={"group-" + key}>
              {copy[key].mark && (
                <Image
                  className="org-mark"
                  src={`/marks/${copy[key].mark}.png`}
                  alt=""
                  width={22}
                  height={22}
                  loading="eager"
                  unoptimized
                />
              )}
              <ScrambleText text={copy[key].name} />
            </h2>
            <p className="side-role">
              <ScrambleText text={copy[key].role} />
            </p>
            <p className="side-period">
              <ScrambleText text={copy[key].period} />
            </p>
            <p className="side-note">
              <ScrambleText text={copy[key].note} />
            </p>
          </div>
          <ul>
            {projects
              .filter((project) => project.group === key)
              .map((project) => (
                <li key={project.slug}>
                  <ProjectRow project={project} locale={locale} />
                </li>
              ))}
          </ul>
        </section>
      ))}
      <div className="lab-key">
        {projectStatuses.map((status) => (
          <span key={status}>
            {statusGlyph[status]} <ScrambleText text={statusLabel[locale][status]} />
          </span>
        ))}
      </div>
    </div>
  );
}

function ProjectRow({ project, locale }: { project: ProjectMeta; locale: Locale }) {
  const { slug, title, summary, period, status, metrics, stack } = project;
  const [lead] = metrics;
  return (
    <Link href={labHref(locale, slug)} prefetch={false} className="project-row">
      <ProjectMark slug={slug} />
      <div className="row-body">
        <div className="row-meta">
          <span title={statusLabel[locale][status]}>
            {statusGlyph[status]} <ScrambleText text={statusLabel[locale][status]} />
          </span>
          <span>
            <ScrambleText text={period} />
          </span>
        </div>
        <h3>
          <ScrambleText text={title} />
        </h3>
        <p>
          <ScrambleText text={summary} />
        </p>
        <div className="row-foot">
          {lead && (
            <span>
              {lead.value} <ScrambleText text={lead.label} />
            </span>
          )}
          <span>
            {stack.slice(0, 4).join(" · ")}
            {stack.length > 4 && " +" + (stack.length - 4)}
          </span>
        </div>
      </div>
      <span className="open-arrow" aria-hidden="true">
        ↗
      </span>
    </Link>
  );
}
