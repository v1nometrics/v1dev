"use client";

import Link from "next/link";
import type { Locale } from "@/i18n";
import type { ContentMeta } from "@/lib/content";
import { useLocale } from "@/components/providers/locale-provider";
import { PageIntro } from "@/components/ui/page-intro";
import { ScrambleText } from "@/components/ui/scramble-text";
import { Section } from "@/components/ui/section";
import { T } from "@/components/ui/t";
import { localPath, rssPath } from "@/config/site";
import { formatDate } from "@/lib/utils";

type LocalizedList = Record<Locale, ContentMeta[]>;

export function BlogContent({
  articlesByLocale,
  notesByLocale,
}: {
  articlesByLocale: LocalizedList;
  notesByLocale: LocalizedList;
}) {
  const { locale } = useLocale();
  const articles = articlesByLocale[locale];
  const notes = notesByLocale[locale];

  return (
    <div className="frame index-page">
      <PageIntro page="blog" count={articles.length + notes.length} />
      <div className="writing-grid">
        <Section
          title={<T k="blog.articles.title" />}
          action={
            <a className="more-link" href={rssPath(locale)}>
              rss <span aria-hidden="true">↗</span>
            </a>
          }
        >
          <Posts posts={articles} />
        </Section>
        <Section title={<T k="blog.notes.title" />}>
          <Posts posts={notes} />
        </Section>
      </div>
    </div>
  );
}

function Posts({ posts }: { posts: ContentMeta[] }) {
  const { locale, t } = useLocale();
  if (!posts.length) return <p className="empty-copy">{t("blog.empty")}</p>;
  return (
    <ul className="posts">
      {posts.map((post) => (
        <li key={post.slug}>
          <Link
            className={"post-link " + post.kind}
            href={localPath(locale, "/blog/" + post.slug)}
            prefetch={false}
          >
            <div className="row-meta">
              <time dateTime={post.date}>{formatDate(post.date, locale)}</time>
              <span>
                {post.readingTime} <T k="common.readingTime" />
              </span>
            </div>
            <h3>
              <ScrambleText text={post.title} />{" "}
              <span aria-hidden="true" className="open-arrow">
                ↗
              </span>
            </h3>
            {post.kind === "blog" && (
              <p>
                <ScrambleText text={post.summary} />
              </p>
            )}
            <div className="row-foot">{post.tags.join(" · ")}</div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
