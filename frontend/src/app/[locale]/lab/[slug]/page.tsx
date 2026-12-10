import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";
import { ProjectCaseContent } from "@/components/lab/project-case-content";
import { MdxArticle } from "@/components/mdx/mdx-article";
import type { Locale } from "@/i18n";
import { getAllProjects, getProjectBySlug, type ProjectEntry } from "@/lib/content";
import type { ProjectMeta } from "@/lib/project-meta";
import { getAbsoluteUrl } from "@/lib/utils";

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
    return { title: locale === "en" ? "Project not found" : "Projeto não encontrado" };
  }
  const url = getAbsoluteUrl(locale === "en" ? `/en/lab/${slug}` : `/lab/${slug}`);
  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: url },
    openGraph: {
      title: project.title,
      description: project.summary,
      url,
      type: "article",
      locale: locale === "en" ? "en_US" : "pt_BR",
    },
  };
}

function toMeta({ content: _content, ...meta }: ProjectEntry): ProjectMeta {
  return meta;
}

export default async function LabProjectPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);

  const pt = getProjectBySlug(slug, "pt-BR");
  const en = getProjectBySlug(slug, "en");
  if (!pt || !en) notFound();

  return (
    <ProjectCaseContent
      metaByLocale={{ "pt-BR": toMeta(pt), en: toMeta(en) }}
      bodyByLocale={{
        "pt-BR": <MdxArticle source={pt.content} locale="pt-BR" />,
        en: <MdxArticle source={en.content} locale="en" />,
      }}
    />
  );
}
