import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { localPath, rssPath, sections } from "@/config/site";
import type { Locale } from "@/i18n";
import { getAbsoluteUrl } from "./utils";

export function languageUrls(path: string) {
  return {
    "pt-BR": getAbsoluteUrl(localPath("pt-BR", path)),
    en: getAbsoluteUrl(localPath("en", path)),
    es: getAbsoluteUrl(localPath("es", path)),
    "x-default": getAbsoluteUrl(localPath("en", path)),
  };
}

export function publicMetadata({
  locale,
  path,
  title,
  description,
  article,
}: {
  locale: Locale;
  path: string;
  title: string;
  description: string;
  article?: { publishedTime?: string; tags?: string[] };
}): Metadata {
  const languages = languageUrls(path);
  const url = languages[locale];
  const images = [
    {
      url: getAbsoluteUrl("/v1torres-card.png"),
      width: 1200,
      height: 630,
      alt:
        locale === "es" ? "Vinícius Torres · de João Pessoa a Alicante" : locale === "en"
          ? "Vinícius Torres · João Pessoa to Alicante"
          : "Vinícius Torres · de João Pessoa a Alicante",
    },
  ];
  return {
    title: path === "/" ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages, types: { "application/rss+xml": rssPath(locale) } },
    openGraph: {
      title,
      description,
      url,
      images,
      siteName: "v1 torres",
      locale: locale === "es" ? "es_ES" : locale === "en" ? "en_US" : "pt_BR",
      ...(article ? { type: "article" as const, ...article } : { type: "website" as const }),
    },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

export function indexMetadata(page: "home" | (typeof sections)[number]) {
  return async ({ params }: { params: Promise<{ locale: string }> }) => {
    const { locale } = await params;
    const t = await getTranslations({ locale });
    return publicMetadata({
      locale: locale as Locale,
      path: page === "home" ? "/" : "/" + page,
      title: page === "home" ? t("home.name") : t(page + ".title"),
      description: page === "home" ? t("meta.description") : t(page + ".description"),
    });
  };
}
