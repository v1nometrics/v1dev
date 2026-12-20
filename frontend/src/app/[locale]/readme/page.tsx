import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n";
import { getAllProjects } from "@/lib/content";
import { loadGithubYear } from "@/lib/github";
import { indexMetadata } from "@/lib/metadata";
import { V3ReadmePage } from "@/v3/pages/readme-page";

export const generateMetadata = indexMetadata("readme");

export default async function ReadmePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  setRequestLocale(loc);

  const [github, projects] = await Promise.all([loadGithubYear(), Promise.resolve(getAllProjects(loc))]);
  return <V3ReadmePage locale={loc} projects={projects} github={github} />;
}
