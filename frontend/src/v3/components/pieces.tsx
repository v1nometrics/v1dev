import { Translated } from "../components/translated";
import type { ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n";
import type { ContentMeta, ProjectMeta } from "@/lib/content";
import { ProjectMark } from "@/components/identity/project-mark";
import { copyFor } from "../copy";
import { areaHref, formatDay, orderedProjects, pageHref, pageLabel, postHref, workHref } from "../helpers";
import { areas, reads, screens, type PageKey, type Tone, type WorkSlug } from "../story";

/** A sentence whose words light up one by one as it scrolls into view (driven by v3-shell). */
export function Spoken({ text, as: Tag = "p", className = "" }: { text: string; as?: "p" | "h2"; className?: string }) {
  const lines = text.split("\n");
  const total = text.split(/\s+/).length;
  return (
    <Tag className={`spoken ${className}`.trim()} aria-label={text.replace(/\s+/g, " ")} style={{ ["--words" as string]: total }}>
      {lines.map((line, row) => {
        const offset = lines.slice(0, row).reduce((n, l) => n + l.split(" ").length, 0);
        return (
          <span key={row} aria-hidden="true">
            {line.split(" ").map((word, i) => (
              <span key={i} style={{ ["--i" as string]: offset + i }}>
                {word}{" "}
              </span>
            ))}
          </span>
        );
      })}
    </Tag>
  );
}

export function Section({
  label,
  id,
  cls = "",
  rail,
  hue,
  children,
}: {
  label: string;
  id?: string;
  cls?: string;
  rail?: ReactNode;
  hue?: Tone;
  children: ReactNode;
}) {
  return (
    <section className={`sec g ${cls}`.trim()} id={id} data-tone={hue}>
      <div className="rail">
        <h2><Translated text={label} /></h2>
        {rail}
      </div>
      <div className="body">{children}</div>
    </section>
  );
}

export function PageHead({
  title,
  lead,
  rail,
  hue,
  long = false,
}: {
  title: string;
  lead: string;
  rail?: ReactNode;
  hue?: Tone;
  long?: boolean;
}) {
  return (
    <header className="head band g" data-tone={hue}>
      <h1 className={long ? "long" : undefined}><Translated text={title} /></h1>
      <div className="rail">{rail}</div>
      <p className="lead"><Translated text={lead} /></p>
    </header>
  );
}

export function WorkStrip({
  locale,
  projects,
  currentSlug,
}: {
  locale: Locale;
  projects: ProjectMeta[];
  currentSlug?: string;
}) {
  const c = copyFor(locale);
  const list = orderedProjects(projects);
  const current = currentSlug ? list.find((p) => p.slug === currentSlug) : undefined;
  const prefetch = current?.layout === "study" ? false : undefined;

  return (
    <nav className="strip" aria-label={c.ui.strip}>
      <div className="track">
        {areas.map((a) => {
          const own = list.filter((p) => p.group === a.key);
          return (
            <div
              key={a.key}
              className="group"
              style={{ ["--c" as string]: own.length, ["--ch" as string]: c.areas[a.key].name.length }}
              data-hue={a.tone}
              data-here={current?.group === a.key ? "" : undefined}
            >
              <Link className="area" href={areaHref(locale, a.key)} prefetch={prefetch}>
                {c.areas[a.key].name}
              </Link>
              {own.map((p) => {
                const w = c.works[p.slug as WorkSlug].word;
                return (
                  <Link
                    key={p.slug}
                    className="stamp"
                    prefetch={prefetch}
                    href={workHref(locale, p.slug)}
                    aria-label={w}
                    aria-current={p.slug === currentSlug ? "page" : undefined}
                  >
                    <ProjectMark slug={p.slug} />
                    <span aria-hidden="true">{w}</span>
                  </Link>
                );
              })}
            </div>
          );
        })}
      </div>
    </nav>
  );
}

export function WritingEntry({ locale, item }: { locale: Locale; item: ContentMeta }) {
  const c = copyFor(locale);
  const workSlug = reads[item.slug];
  const workWord = workSlug ? c.works[workSlug].word : null;
  return (
    <Link className="entry rise" href={postHref(locale, item.slug)}>
      <span className="when">
        <time dateTime={item.date}>{formatDay(item.date, locale)}</time>
        <br />
        {item.readingTime} {c.ui.minutes}
        {workWord ? ` · ${workWord}` : ""}
      </span>
      <div className="what">
        <h3>{item.title}</h3>
        <p>{item.summary}</p>
        {item.tags.length > 0 && <small className="metadata">{item.tags.join(" · ")}</small>}
      </div>
      <span className="arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );
}

export function NearLink({
  locale,
  slug,
  why,
  postTitle,
}: {
  locale: Locale;
  slug: string;
  why: string;
  postTitle?: string;
}) {
  const c = copyFor(locale);
  const isWork = slug in c.works;
  const href = isWork ? workHref(locale, slug) : postHref(locale, slug);
  const label = isWork ? c.works[slug as WorkSlug].word : (postTitle ?? slug);

  return (
    <Link className="near rise" data-work={isWork ? slug : undefined} href={href}>
      <span className="thumb" data-morph={isWork ? "" : undefined}>
        {isWork ? <ProjectMark slug={slug} /> : c.ui.textThumb}
      </span>
      <span className="what">
        <b>{label}</b>
        <small>{why}</small>
      </span>
      <span className="arrow" aria-hidden="true">
        →
      </span>
    </Link>
  );
}

export function NextBand({
  href,
  why,
  hue,
  title,
  sub,
  workSlug,
  manySlugs,
  spoken = true,
}: {
  href: string;
  why: string;
  hue: Tone;
  title: string;
  sub: string;
  workSlug?: string;
  manySlugs?: string[];
  spoken?: boolean;
}) {
  return (
    <Link className="next" data-way="next" data-tone={hue} data-work={workSlug} href={href}>
      <div className="g band">
        <p className="why">{why}</p>
        <h2
          className={spoken ? "word" : "title"}
          style={spoken ? { ["--n" as string]: title.length } : undefined}
        >
          {title}
        </h2>
        {workSlug ? (
          <div className="thumb" data-morph="">
            <ProjectMark slug={workSlug} />
          </div>
        ) : manySlugs ? (
          <div className="thumb many" aria-hidden="true">
            {manySlugs.map((s) => (
              <ProjectMark key={s} slug={s} />
            ))}
          </div>
        ) : null}
        <p className="sub">
          <span>{sub}</span>
          <span className="arrow" aria-hidden="true">
            →
          </span>
        </p>
      </div>
    </Link>
  );
}

export function NextPageBand({
  locale,
  page,
  why,
  allWorkSlugs,
}: {
  locale: Locale;
  page: Exclude<PageKey, "inicio">;
  why: string;
  allWorkSlugs?: string[];
}) {
  const c = copyFor(locale);
  const sub = c.about[page];
  return (
    <NextBand
      href={pageHref(locale, page)}
      why={why}
      hue={screens[page]}
      title={pageLabel(locale, page)}
      sub={sub}
      manySlugs={page === "lab" ? allWorkSlugs : undefined}
    />
  );
}
