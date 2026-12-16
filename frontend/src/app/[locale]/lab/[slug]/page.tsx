import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ProjectCaseContent } from "@/components/lab/project-case-content";
import { MdxArticle } from "@/components/mdx/mdx-article";
import type { Locale } from "@/i18n";
import { getAllProjects, getProjectBySlug, projectMetadata } from "@/lib/content";
import { publicMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return getAllProjects("pt-BR").map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProjectBySlug(slug, locale as Locale);
  if (!project) {
    return { title: locale === "es" ? "Proyecto no encontrado" : locale === "en" ? "Project not found" : "Projeto não encontrado" };
  }
  return publicMetadata({
    locale: locale as Locale,
    path: "/lab/" + slug,
    title: project.title,
    description: project.summary,
    article: {},
  });
}

export default async function LabProjectPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const pt = getProjectBySlug(slug, "pt-BR");
  const es = getProjectBySlug(slug, "es");
  const en = getProjectBySlug(slug, "en");
  if (!pt || !en || !es) notFound();

  return (
    <ProjectCaseContent
      metaByLocale={{ "pt-BR": projectMetadata(pt), en: projectMetadata(en), es: projectMetadata(es) }}
      bodyByLocale={{
        "pt-BR": <MdxArticle source={pt.content} locale="pt-BR" />,
        es: <MdxArticle source={es.content} locale="es" />,
        en: <MdxArticle source={en.content} locale="en" />,
      }}
    />
  );
}
