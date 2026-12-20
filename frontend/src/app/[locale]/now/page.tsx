import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n";
import { getAllPosts, getAllProjects } from "@/lib/content";
import { indexMetadata } from "@/lib/metadata";
import { V3NowPage } from "@/v3/pages/now-page";

export const generateMetadata = indexMetadata("now");

export default async function NowPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  setRequestLocale(loc);

  return <V3NowPage locale={loc} projects={getAllProjects(loc)} posts={getAllPosts(loc)} />;
}
