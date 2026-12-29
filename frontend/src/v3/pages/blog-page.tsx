import type { Locale } from "@/i18n";
import type { ContentMeta } from "@/lib/content";
import ptMessages from "@/locales/pt-BR.json";
import enMessages from "@/locales/en.json";
import esMessages from "@/locales/es.json";
import { copyFor } from "../copy";
import { NextPageBand, PageHead, Section, WritingEntry } from "../components/pieces";

const msgByLocale = { "pt-BR": ptMessages, en: enMessages, es: esMessages };

export function V3BlogPage({
  locale,
  posts,
  notes,
}: {
  locale: Locale;
  posts: ContentMeta[];
  notes: ContentMeta[];
}) {
  const c = copyFor(locale);
  const m = msgByLocale[locale].blog;

  return (
    <>
      <PageHead
        title="blog"
        lead={m.description}
        rail={
          <>
            <p>
              {posts.length} {c.ui.articlesCount}
            </p>
            <p>
              {notes.length} {notes.length === 1 ? c.ui.note : c.ui.notesCount}
            </p>
          </>
        }
      />

      <Section label={m.articles.title} rail={<p>{c.ui.articlesRail}</p>}>
        {posts.map((p) => (
          <WritingEntry key={p.slug} locale={locale} item={p} />
        ))}
      </Section>

      <Section label={m.notes.title} rail={<p>{c.ui.notesRail}</p>}>
        {notes.map((p) => (
          <WritingEntry key={p.slug} locale={locale} item={p} />
        ))}
      </Section>

      <NextPageBand locale={locale} page="refs" why={c.onward.blog} />
    </>
  );
}
