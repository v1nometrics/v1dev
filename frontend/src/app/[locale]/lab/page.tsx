import { setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n";
import { getAllProjects } from "@/lib/content";
import { indexMetadata } from "@/lib/metadata";
import { V3LabPage } from "@/v3/pages/lab-page";

export const generateMetadata = indexMetadata("lab");

export default async function LabPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as Locale;
  setRequestLocale(loc);

  return <V3LabPage locale={loc} projects={getAllProjects(loc)} />;
}
