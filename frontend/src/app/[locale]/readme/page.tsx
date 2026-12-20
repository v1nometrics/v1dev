import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n";
import { loadGithubYear } from "@/lib/github";
import { indexMetadata } from "@/lib/metadata";
import { V3ReadmePage } from "@/v3/pages/readme-page";

export const generateMetadata = indexMetadata("readme");

export default async function ReadmePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  setRequestLocale(loc);

  const github = await loadGithubYear();
  return <V3ReadmePage locale={loc} github={github} />;
}
