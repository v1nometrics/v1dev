import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n";
import { getAllNotes, getAllPosts, getAllProjects } from "@/lib/content";
import { indexMetadata } from "@/lib/metadata";
import { V3HomePage } from "@/v3/pages/home-page";

export const generateMetadata = indexMetadata("home");

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  setRequestLocale(loc);

  const projects = getAllProjects(loc);
  const writing = [...getAllPosts(loc), ...getAllNotes(loc)];

  return <V3HomePage locale={loc} projects={projects} writing={writing} />;
}
