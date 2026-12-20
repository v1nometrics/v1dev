import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n";
import { getAllNotes, getAllPosts } from "@/lib/content";
import { indexMetadata } from "@/lib/metadata";
import { V3BlogPage } from "@/v3/pages/blog-page";

export const generateMetadata = indexMetadata("blog");

export default async function WritingPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  setRequestLocale(loc);

  return <V3BlogPage locale={loc} posts={getAllPosts(loc)} notes={getAllNotes(loc)} />;
}
