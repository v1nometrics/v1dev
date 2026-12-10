import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { LabContent } from "@/components/lab/lab-content";
import { getAllProjects } from "@/lib/content";
import { getAbsoluteUrl } from "@/lib/utils";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const en = locale === "en";
  const description = en
    ? "Systems in production, research and collaborations by Vinícius Torres, each with context, decisions and checkable numbers."
    : "Sistemas em produção, pesquisa e colaborações de Vinícius Torres, cada um com contexto, decisões e números conferíveis.";
  return {
    title: "lab",
    description,
    alternates: { canonical: getAbsoluteUrl(en ? "/en/lab" : "/lab") },
  };
}

export default async function LabPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  // Both locales so the language toggle swaps without navigation.
  return (
    <LabContent
      projectsByLocale={{
        "pt-BR": getAllProjects("pt-BR"),
        en: getAllProjects("en"),
      }}
    />
  );
}
