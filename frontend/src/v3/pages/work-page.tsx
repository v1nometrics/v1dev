import { Translated } from "../components/translated";
import type { ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n";
import type { ContentMeta, ProjectMeta } from "@/lib/content";
import { groupCopy, statusLabel } from "@/components/lab/lab-shared";
import { copyFor } from "../copy";
import { areaForProject, areaHref, orderedProjects, plain, resolveHref, workHref } from "../helpers";
import { trail, type WorkSlug } from "../story";
import { LivingPrint } from "../components/living-print";
import { NearLink, NextBand, NextPageBand, Section, Spoken, WorkStrip } from "../components/pieces";
import type { ArtKind } from "../client/painters";

export function V3WorkPage({
  locale,
  project,
  readingMinutes,
  allProjects,
  allWriting,
  body,
}: {
  locale: Locale;
  project: ProjectMeta;
  readingMinutes: number;
  allProjects: ProjectMeta[];
  allWriting: ContentMeta[];
  body: ReactNode;
}) {
  const c = copyFor(locale);
  // The study's four chapters, as on the research panel.
  const chapters = {
    "pt-BR": ["eficiência", "perfis", "produtividade", "dados"],
    en: ["efficiency", "profiles", "productivity", "data"],
    es: ["eficiencia", "perfiles", "productividad", "datos"],
  }[locale];
  const chapterIds = ["eficiencia", "perfis", "produtividade", "dados"];
  const slug = project.slug as WorkSlug;
  const w = c.works[slug];
  const area = areaForProject(project);
  const areaInfo = c.areas[area.key];
  const ordered = orderedProjects(allProjects);
  const idx = trail.findIndex((t) => t.slug === slug);
  const trailEntry = trail[idx];
  const nextTrail = trail[idx + 1];
  const nextWork = nextTrail ? ordered.find((p) => p.slug === nextTrail.slug) : undefined;
  const art = (trailEntry?.art ?? "manaus") as ArtKind;
  const postTitleBySlug = new Map(allWriting.map((wItem) => [wItem.slug, wItem.title]));

  return (
    <>
      <article>
        <section className="cover" data-tone={area.tone} data-work={project.slug}>
          <div className="g band">
            <div className="cover-text">
              <p className="kicker">
                <span className="who-mark">
                  {groupCopy[locale][project.group].mark && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="org" src={`/marks/${groupCopy[locale][project.group].mark}.png`} alt="" width={18} height={18} />
                  )}
                  <Link href={areaHref(locale, project.group)}>{areaInfo.name}</Link>
                </span>
                <span>{plain(project.org) === plain(areaInfo.name) ? project.role : project.org}</span>
              </p>
              <h1>
                <span className="word" style={{ ["--n" as string]: w.word.length }}>
                  {w.word}
                </span>{" "}
                <span className="full"><Translated text={w.ask} /></span>
              </h1>
              <p className="lead"><Translated text={project.summary} /></p>
              {project.layout === "study" && (
                <nav className="ch-index" aria-label={c.ui.chaptersNav}>
                  {chapters.map((label, i) => (
                    <a key={label} href={`#${chapterIds[i]}`}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      {label}
                    </a>
                  ))}
                </nav>
              )}
            </div>

            <LivingPrint
              art={art}
              alt={w.alt}
              locale={locale}
              backSlug={project.slug}
              captionRest={project.period}
              autoPlay
            />
          </div>
          <WorkStrip locale={locale} projects={ordered} currentSlug={project.slug} />
        </section>

        <Section
          label={c.ui.sheet}
          hue={area.tone}
          rail={
            <>
              <p>
                {readingMinutes} {c.ui.readingMinutes}
              </p>
              <p className="plate-note">
                <strong>{c.ui.cover}</strong>
                <br />
                {w.caption}
              </p>
              <Link className="link" href={areaHref(locale, project.group)}>
                ← {c.ui.backArea}
              </Link>
            </>
          }
        >
          <p className="big name">{project.title}</p>
          {project.metrics.length > 0 && (
            <dl className="metrics">
              {project.metrics.map((met, i) => (
                <div key={i} className="rise">
                  <dt>{met.label}</dt>
                  <dd>{met.value}</dd>
                </div>
              ))}
            </dl>
          )}
          <dl className="sheet">
            <div>
              <dt>{c.ui.for}</dt>
              <dd>{project.org}</dd>
            </div>
            <div>
              <dt>{c.ui.role}</dt>
              <dd>{project.role}</dd>
            </div>
            <div>
              <dt>{c.ui.period}</dt>
              <dd>{project.period}</dd>
            </div>
            <div>
              <dt>{c.ui.state}</dt>
              <dd>{statusLabel[locale][project.status]}</dd>
            </div>
            <div>
              <dt>stack</dt>
              <dd>{project.stack.join(", ")}</dd>
            </div>
            {project.links.length > 0 && (
              <div>
                <dt>{c.ui.links}</dt>
                <dd className="links">
                  {project.links.map((l) => {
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
                </dd>
              </div>
            )}
          </dl>
        </Section>

        {body}

        <Section label={c.ui.criterion} cls="close">
          <Spoken className="big" text={w.rule} />
          <h3 className="tag">{c.ui.linked}</h3>
          {(trailEntry?.near ?? []).map((nearSlug, i) => (
            <NearLink
              key={nearSlug}
              locale={locale}
              slug={nearSlug}
              why={w.near[i] ?? ""}
              postTitle={postTitleBySlug.get(nearSlug)}
            />
          ))}
        </Section>
      </article>

      {nextWork && nextTrail ? (
        <NextBand
          href={workHref(locale, nextWork.slug)}
          why={w.then}
          hue={areaForProject(nextWork).tone}
          title={c.works[nextWork.slug as WorkSlug].word}
          sub={c.works[nextWork.slug as WorkSlug].ask}
          workSlug={nextWork.slug}
        />
      ) : (
        <NextPageBand locale={locale} page="agora" why={w.then} />
      )}
    </>
  );
}
