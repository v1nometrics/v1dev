import { BlogContent } from "@/components/blog/blog-content";
import { getAllNotes, getAllPosts } from "@/lib/content";
import { indexMetadata } from "@/lib/metadata";

export const generateMetadata = indexMetadata("blog");

export default async function WritingPage() {
  // All locales so LanguageToggle can swap client-side without refresh
  // (same pattern as lab/refs — LocaleProvider does not navigate).
  const articlesByLocale = {
    "pt-BR": getAllPosts("pt-BR"),
    en: getAllPosts("en"), es: getAllPosts("es"),
  };
  const notesByLocale = {
    "pt-BR": getAllNotes("pt-BR"),
    en: getAllNotes("en"), es: getAllNotes("es"),
  };

  return <BlogContent articlesByLocale={articlesByLocale} notesByLocale={notesByLocale} />;
}
