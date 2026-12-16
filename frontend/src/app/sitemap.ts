import type { MetadataRoute } from "next";
import { locales } from "@/i18n";
import { sections } from "@/config/site";
import { getAllContentSlugs, getAllProjects } from "@/lib/content";
import { languageUrls } from "@/lib/metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    ...sections.map((name) => "/" + name),
    ...getAllContentSlugs().map((slug) => "/blog/" + slug),
    ...getAllProjects().map(({ slug }) => "/lab/" + slug),
  ];

  return paths.flatMap((path) => {
    const languages = languageUrls(path);
    return locales.map((locale) => ({ url: languages[locale], alternates: { languages } }));
  });
}
