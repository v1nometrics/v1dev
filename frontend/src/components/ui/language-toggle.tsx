"use client";

import { useLocale } from "@/components/providers/locale-provider";
import type { Locale } from "@/i18n";

const languages = [
  ["pt-BR", "pt", "Português"],
  ["en", "en", "English"],
  ["es", "es", "Español"],
] as const;

export function LanguageToggle() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div className="lang-toggle" role="group" aria-label={t("common.language")}>
      {languages.map(([id, code, name]) => (
        <button key={id} type="button" lang={id} aria-label={name} title={name}
          aria-pressed={id === locale} className={id === locale ? "selected" : ""}
          onClick={() => setLocale(id)}>{code}</button>
      ))}
      <span className="current" aria-hidden="true">{locale === "pt-BR" ? "pt" : locale}</span>
      <select aria-label={t("common.language")} value={locale}
        onChange={(event) => setLocale(event.target.value as Locale)}>
        {languages.map(([id, , name]) => <option key={id} value={id} lang={id}>{name}</option>)}
      </select>
    </div>
  );
}
