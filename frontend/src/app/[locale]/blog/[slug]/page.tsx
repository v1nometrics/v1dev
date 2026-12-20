import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { MdxArticle } from "@/components/mdx/mdx-article";
import type { Locale } from "@/i18n";
import { getAllContentSlugs, getAllNotes, getAllPosts, getContentBySlug } from "@/lib/content";
import { publicMetadata } from "@/lib/metadata";
import { V3PostPage } from "@/v3/pages/post-page";

export function generateStaticParams() {
  return getAllContentSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const entry = getContentBySlug(slug, locale as Locale);

  if (!entry) {
    return {
      title:
        locale === "es"
          ? "Artículo no encontrado"
          : locale === "en"
            ? "Post not found"
            : "Post não encontrado",
    };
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
  const loc = locale as Locale;
  setRequestLocale(loc);

  const entry = getContentBySlug(slug, loc);
  if (!entry) notFound();

  const allWriting = [...getAllPosts(loc), ...getAllNotes(loc)];
  const { content, ...meta } = entry;

  return (
    <V3PostPage
      locale={loc}
      entry={meta}
      allWriting={allWriting}
      body={<MdxArticle source={content} locale={loc} kind="post" />}
    />
  );
}
