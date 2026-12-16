import { setRequestLocale } from "next-intl/server";
import { LabContent } from "@/components/lab/lab-content";
import { getAllProjects } from "@/lib/content";
import { indexMetadata } from "@/lib/metadata";

export const generateMetadata = indexMetadata("lab");

export default async function LabPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);

  // All locales so the language toggle swaps without navigation.
  return (
    <LabContent
      projectsByLocale={{
        "pt-BR": getAllProjects("pt-BR"),
        en: getAllProjects("en"), es: getAllProjects("es"),
      }}
    />
  );
}
