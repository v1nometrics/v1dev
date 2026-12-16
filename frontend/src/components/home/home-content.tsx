"use client";

import Link from "next/link";
import type { Locale } from "@/i18n";
import type { ContentMeta } from "@/lib/content";
import type { ProjectMeta } from "@/lib/project-meta";
import { localPath } from "@/config/site";
import { useLocale } from "@/components/providers/locale-provider";
import { Atlantic } from "@/components/identity/atlantic";
import { ContactLinks } from "@/components/identity/contact-links";
import { ProjectMark } from "@/components/identity/project-mark";
import { labHref, statusGlyph, statusLabel } from "@/components/lab/lab-shared";
import { Section } from "@/components/ui/section";
import { ScrambleText } from "@/components/ui/scramble-text";
import { T } from "@/components/ui/t";
import { Now } from "./now";

export function HomeContent({
  recentPostsByLocale,
  featuredByLocale,
}: {
  recentPostsByLocale: Record<Locale, ContentMeta[]>;
  featuredByLocale: Record<Locale, ProjectMeta[]>;
}) {
  const { locale, t, messages } = useLocale();
  const captions: Record<string, { title: string; caption: string }> = messages.home.projects;
  const recent = recentPostsByLocale[locale];
  const featured = featuredByLocale[locale];

  return (
    <div className="frame home">
      <section className="intro" aria-labelledby="name">
        <div className="intro-copy">
          <p className="greeting">
            <T k="home.greeting" />
          </p>
          <h1 id="name">{t("home.name")}</h1>
          <p className="intro-bio">
            <T k="home.bio" />
            <Link href={localPath(locale, "/readme")}>
              <T k="home.degree" />
            </Link>
            <T k="home.abroad" />
            <Link href={labHref(locale) + "#lab-sip"}>santana inteligência política</Link>
            <T k="home.team" />
          </p>
          <div className="contact-links">
            <ContactLinks />
          </div>
        </div>
        <Atlantic />
      </section>

      <div className="home-grid">
        <Section
          title={<T k="home.featured.title" />}
          action={
            <Link className="more-link" href={labHref(locale)}>
              <T k="home.featured.viewAll" /> <span aria-hidden="true">→</span>
            </Link>
          }
        >
          <ul className="selections">
            {featured.map((project) => {
              const { slug, title, status, metrics } = project;
              const copy = captions[slug];
              const metric = metrics[slug === "tcc-pim" || slug === "sip-central-pesquisas" ? 1 : 0];
              const caption = copy?.caption ?? project.summary;
              return (
                <li key={slug}>
                  <Link
                    href={labHref(locale, slug)}
                    prefetch={false}
                    className="work-link"
                    title={title}
                  >
                    <ProjectMark slug={slug} />
                    <span className="work-type">
                      <span className="work-name">
                        <ScrambleText text={copy?.title ?? title} />
                      </span>
                      <span className="work-description">
                        <ScrambleText
                          text={
                            caption.includes("{value}") && !metric
                              ? project.summary
                              : caption.replace("{value}", metric?.value ?? "")
                          }
                        />
                      </span>
                    </span>
                    <span className="work-org" title={statusLabel[locale][status]}>
                      <span aria-hidden="true">{statusGlyph[status]}</span>{" "}
                      {project.org.split(" · ")[0]}
                    </span>
                    <span aria-hidden="true" className="open-arrow">
                      ↗
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Section>

        <div className="home-side">
          <Section
            title={<T k="home.now.title" />}
            action={
              <Link className="more-link" href={localPath(locale, "/readme")}>
                readme <span aria-hidden="true">→</span>
              </Link>
            }
          >
            <Now />
          </Section>
          <Section
            title={<T k="home.recent.title" />}
            action={
              <Link className="more-link" href={localPath(locale, "/blog")}>
                blog <span aria-hidden="true">→</span>
              </Link>
            }
          >
            {recent.length ? (
              recent.map((post) => (
                <Link
                  className="recent-post"
                  key={post.slug}
                  href={localPath(locale, "/blog/" + post.slug)}
                  prefetch={false}
                >
                  <span>
                    <ScrambleText text={post.title} />
                  </span>
                  <span>
                    <time dateTime={post.date}>{post.date}</time> · {post.readingTime}{" "}
                    <T k="common.readingTime" />
                  </span>
                </Link>
              ))
            ) : (
              <p>{t("blog.empty")}</p>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}
