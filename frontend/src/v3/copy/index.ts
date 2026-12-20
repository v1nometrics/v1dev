import type { Locale } from "@/i18n";
import pt, { type Copy } from "./pt";
import en from "./en";
import es from "./es";

export type { Copy };

const byLocale: Record<Locale, Copy> = {
  "pt-BR": pt,
  en,
  es,
};

export function copyFor(locale: Locale): Copy {
  return byLocale[locale];
}
