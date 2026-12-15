import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { BlogArticleContent, type ArticleMeta } from "@/components/blog/blog-article-content";
import { MdxArticle } from "@/components/mdx/mdx-article";
import type { Locale } from "@/i18n";
import { getAllContentSlugs, getContentBySlug, type ContentEntry } from "@/lib/content";
import { publicMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return getAllContentSlugs().map((slug) => ({ slug }));
}

function toMeta(entry: ContentEntry): ArticleMeta {
  return {
    title: entry.title,
    date: entry.date,
    tags: entry.tags,
    readingTime: entry.readingTime,
    summary: entry.summary,
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const entry = getContentBySlug(slug, locale as Locale);

  if (!entry) {
    return { title: locale === "en" ? "Post not found" : "Post não encontrado" };
  }

  return publicMetadata({
    locale: locale as Locale,
    path: "/blog/" + slug,
    title: entry.title,
    description: entry.summary,
    article: { publishedTime: entry.date, tags: entry.tags },
  });
}

export default async function WritingSlugPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const entryPt = getContentBySlug(slug, "pt-BR");
  const entryEn = getContentBySlug(slug, "en");

  if (!entryPt && !entryEn) {
    notFound();
  }

  const pt = entryPt ?? entryEn!;
  const en = entryEn ?? entryPt!;

  return (
    <BlogArticleContent
      metaByLocale={{
        "pt-BR": toMeta(pt),
        en: toMeta(en),
      }}
      bodyByLocale={{
        "pt-BR": <MdxArticle source={pt.content} locale="pt-BR" />,
        en: <MdxArticle source={en.content} locale="en" />,
      }}
    />
  );
}
