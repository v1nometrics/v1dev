import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { MdxArticle } from "@/components/mdx/mdx-article";
import type { Locale } from "@/i18n";
import { getAllNotes, getAllPosts, getAllProjects, getProjectBySlug, projectMetadata } from "@/lib/content";
import { publicMetadata } from "@/lib/metadata";
import { calculateReadingTime, studyReadingTime } from "@/lib/utils";
import { V3WorkPage } from "@/v3/pages/work-page";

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
    return {
      title:
        locale === "es"
          ? "Proyecto no encontrado"
          : locale === "en"
            ? "Project not found"
            : "Projeto não encontrado",
    };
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
  const loc = locale as Locale;
  setRequestLocale(loc);

  const project = getProjectBySlug(slug, loc);
  if (!project) notFound();

  const allProjects = getAllProjects(loc);
  const allWriting = [...getAllPosts(loc), ...getAllNotes(loc)];
  const readingMinutes = project.layout === "study" ? studyReadingTime(project.content) : calculateReadingTime(project.content);

  return (
    <V3WorkPage
      locale={loc}
      project={projectMetadata(project)}
      readingMinutes={readingMinutes}
      allProjects={allProjects}
      allWriting={allWriting}
      body={<MdxArticle source={project.content} locale={loc} kind={project.layout === "study" ? "study" : "work"} />}
    />
  );
}
