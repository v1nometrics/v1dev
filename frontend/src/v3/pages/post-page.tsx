import type { ReactNode } from "react";
import Link from "next/link";
import type { Locale } from "@/i18n";
import type { ContentMeta } from "@/lib/content";
import { copyFor } from "../copy";
import { formatDay, pageHref, postHref } from "../helpers";
import { reads, screens } from "../story";
import { NearLink, NextBand, NextPageBand, PageHead, Section } from "../components/pieces";

export function V3PostPage({
  locale,
  entry,
  allWriting,
  body,
}: {
  locale: Locale;
  entry: ContentMeta;
  allWriting: ContentMeta[];
  body: ReactNode;
}) {
  const c = copyFor(locale);
  const idx = allWriting.findIndex((w) => w.slug === entry.slug);
  const after = idx >= 0 ? allWriting[idx + 1] : undefined;
  const relatedWork = reads[entry.slug];
  const relatedWhy = c.reads[entry.slug] ?? "";
  const bridge = after ? (c.bridges[after.slug] ?? c.bridges.fallback) : "";

  return (
    <>
      <article>
        <PageHead
          long
          hue={screens.blog}
          title={entry.title}
          lead={entry.summary}
          rail={
            <>
              <p>
                {entry.kind === "notes" ? c.ui.note : c.ui.article} · {formatDay(entry.date, locale)}
              </p>
              <p>
                {entry.readingTime} {c.ui.readingMinutes}
              </p>
              {entry.tags.length > 0 && <p>{entry.tags.join(" · ")}</p>}
              <Link className="link" href={pageHref(locale, "blog")}>
                ← {c.ui.allWriting}
              </Link>
            </>
          }
        />

        {body}

        {relatedWork && (
          <Section label={c.ui.linked} cls="close">
            <NearLink locale={locale} slug={relatedWork} why={relatedWhy} />
          </Section>
        )}
      </article>

      {after ? (
        <NextBand
          href={postHref(locale, after.slug)}
          why={bridge}
          hue={screens.blog}
          title={after.title}
          sub={`${after.readingTime} ${c.ui.readingMinutes}`}
          spoken={false}
        />
      ) : (
        <NextPageBand locale={locale} page="refs" why={c.onward.blog} />
      )}
    </>
  );
}
