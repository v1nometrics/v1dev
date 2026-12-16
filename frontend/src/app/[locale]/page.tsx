import { HomeContent } from "@/components/home/home-content";
import { getAllPosts, getAllProjects } from "@/lib/content";
import { featuredProjectSlugs } from "@/lib/profile";
import type { Locale } from "@/i18n";
import { indexMetadata } from "@/lib/metadata";

export const generateMetadata = indexMetadata("home");

function featured(locale: Locale) {
  const all = getAllProjects(locale);
  return featuredProjectSlugs
    .map((slug) => all.find((p) => p.slug === slug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));
}

export default async function HomePage() {
  // All locales so LanguageToggle can swap titles without refresh
  const recentPostsByLocale = {
    "pt-BR": getAllPosts("pt-BR").slice(0, 3),
    en: getAllPosts("en").slice(0, 3), es: getAllPosts("es").slice(0, 3),
  };
  const featuredByLocale = { "pt-BR": featured("pt-BR"), en: featured("en"), es: featured("es") };
  return <HomeContent recentPostsByLocale={recentPostsByLocale} featuredByLocale={featuredByLocale} />;
}
