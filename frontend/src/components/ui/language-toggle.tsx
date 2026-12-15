"use client";

import { useLocale } from "@/components/providers/locale-provider";

export function LanguageToggle() {
  const { locale, toggleLocale } = useLocale();
  const pt = locale === "pt-BR";
  const label = pt ? "Switch to English" : "Mudar para português";
  return (
    <button
      type="button"
      className="lang-toggle"
      onClick={toggleLocale}
      aria-label={"pt / en · " + label}
      title={label}
    >
      <span className={pt ? "selected" : ""}>pt</span>
      <span aria-hidden="true">/</span>
      <span className={pt ? "" : "selected"}>en</span>
    </button>
  );
}
