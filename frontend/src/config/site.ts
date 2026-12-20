import { defaultLocale, type Locale } from "@/i18n";

export const sections = ["readme", "lab", "blog", "refs", "now"] as const;

export const profiles = [
  { label: "github", url: "https://github.com/v1nometrics" },
  { label: "linkedin", url: "https://www.linkedin.com/in/vin%C3%ADcius-torres-gomes/" },
  { label: "email", url: "mailto:contato@v1torres.dev" },
];

export function plainPath(path: string) {
  return path.replace(/^\/(pt-BR|en|es)(?=\/|$)/, "") || "/";
}

export function localPath(locale: Locale, path: string) {
  if (locale === defaultLocale) return path;
  return path === "/" ? `/${locale}` : `/${locale}${path}`;
}

export function rssPath(locale: Locale) {
  return locale === defaultLocale ? "/rss.xml" : "/rss.xml?lang=" + locale;
}
