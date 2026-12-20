import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n";
import { getAllNotes, getAllPosts } from "@/lib/content";
import { indexMetadata } from "@/lib/metadata";
import { V3RefsPage } from "@/v3/pages/refs-page";

export const generateMetadata = indexMetadata("refs");

export default async function RefsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  setRequestLocale(loc);

  const writing = [...getAllPosts(loc), ...getAllNotes(loc)];
  return <V3RefsPage locale={loc} writing={writing} />;
}
