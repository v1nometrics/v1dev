"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import type { Locale } from "@/i18n";
import { formatDate } from "@/lib/utils";
import { localPath } from "@/config/site";

export type ArticleMeta = {
  title: string;
  date: string;
  tags: string[];
  readingTime: number;
  summary: string;
};

export function BlogArticleContent({
  metaByLocale,
  bodyByLocale,
}: {
  metaByLocale: Record<Locale, ArticleMeta>;
  bodyByLocale: Record<Locale, ReactNode>;
}) {
  const { locale, t } = useLocale();
  const meta = metaByLocale[locale];
  const back = localPath(locale, "/blog");
  return (
    <article className="frame reader">
      <header className="reader-cover">
        <Link className="back-link" href={back}>
          ← blog
        </Link>
        <h1>{meta.title}</h1>
        <div className="row-meta">
          <time dateTime={meta.date}>{formatDate(meta.date, locale)}</time>
          <span>
            {meta.readingTime} {t("common.readingTime")}
          </span>
          <span>{meta.tags.join(" · ")}</span>
        </div>
      </header>
      <div key={locale} className="mdx-locale-body">
        {bodyByLocale[locale]}
      </div>
      <Link href={back} className="back-link">
        ← {t("common.backToBlog")}
      </Link>
    </article>
  );
}
