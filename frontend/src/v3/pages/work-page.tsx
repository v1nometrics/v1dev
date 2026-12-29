import { PimCover } from "@/components/lab/pim-cover";
import { researchUrl } from "@/components/lab/pim-scores";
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
  const study = project.layout === "study";
  const chapters = {
    "pt-BR": ["eficiência", "perfis", "produtividade", "incentivos", "conclusões", "método"],
    en: ["efficiency", "profiles", "productivity", "incentives", "conclusions", "method"],
    es: ["eficiencia", "perfiles", "productividad", "incentivos", "conclusiones", "método"],
  }[locale];
  const chapterIds = ["eficiencia", "perfis", "produtividade", "dados", "conclusoes", "metodo"];
  const chartHint = {
    "pt-BR": "selecione um ano para comparar",
    en: "select a year to compare",
    es: "elige un año para comparar",
  }[locale];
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
                  <Link href={areaHref(locale, project.group)} prefetch={study ? false : undefined}>
                    {areaInfo.name}
                  </Link>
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
              {"demo" in w && (
                <a className="link demo-link" href="#demo">{w.demo} ↓</a>
              )}
              {study && (
                <>
                  <nav id="capitulos" className="ch-index" aria-label={c.ui.chaptersNav}>
                    {chapters.map((label, i) => (
                      <a key={label} href={`#${chapterIds[i]}`}>
                        <span>{String(i + 1).padStart(2, "0")}</span>
                        {label}
                      </a>
                    ))}
                  </nav>
                  <div className="study-access">
                    <a className="link" href="#debate">
                      {{ "pt-BR": "o debate", en: "the debate", es: "el debate" }[locale]} ↓
                    </a>
                    <a className="link" href="#trajetoria">
                      {{ "pt-BR": "pesquisa até 2025", en: "research through 2025", es: "estudio hasta 2025" }[locale]} ↓
                    </a>
                    {project.links.slice(0, 2).map(({ href, label }) => (
                      <a className="link" key={href} href={researchUrl(href, locale)}
                        target="_blank" rel="noopener noreferrer">{label} ↗</a>
                    ))}
                  </div>
                </>
              )}
            </div>

            <LivingPrint
              art={art}
              alt={w.alt}
              locale={locale}
              backSlug={project.slug}
              front={study ? <PimCover locale={locale} /> : undefined}
              captionRest={study ? chartHint : project.period}
              autoPlay
            />
          </div>
          <WorkStrip locale={locale} projects={ordered} currentSlug={project.slug} />
        </section>

        {study ? (
          <div className="study-credit band">
            <div>
              <p>{project.title}</p>
              <p>Vinícius Torres Nóbrega Gomes · UFPB · 2026 · {readingMinutes} {c.ui.readingMinutes}</p>
            </div>
            <div className="links">
              {project.links.slice(2).map(({ href, label }) => (
                <a className="link" key={href} href={researchUrl(href, locale)}
                  target="_blank" rel="noopener noreferrer">{label} ↗</a>
              ))}
            </div>
          </div>
        ) : (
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
        )}

        {body}

        <Section label={study ? c.ui.linked : c.ui.criterion} cls="close">
          {!study && (
            <>
              <Spoken className="big" text={w.rule} />
              <h3 className="tag">{c.ui.linked}</h3>
            </>
          )}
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
