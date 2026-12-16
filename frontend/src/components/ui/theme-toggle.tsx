"use client";

import { useTheme } from "next-themes";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/providers/locale-provider";

const choices = ["light", "dark", "system"] as const;

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const { locale, t } = useLocale();
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const label = locale === "es" ? "Cambiar tema" : locale === "en" ? "Change theme" : "Mudar tema";

  useEffect(() => {
    if (!open) return;
    function close(e: PointerEvent) {
      if (!container.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  function dismiss() {
    setOpen(false);
    toggle.current?.focus();
  }

  return (
    <div
      ref={container}
      className="theme-picker"
      onKeyDown={(e) => {
        if (e.key === "Escape") dismiss();
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={toggle}
        type="button"
        onClick={() => setOpen(!open)}
        className="theme-button"
        aria-expanded={open}
        aria-label={label}
        title={label}
      >
        <svg viewBox="0 0 20 20" height="19" width="19" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7.6" stroke="currentColor" strokeWidth="1.25" />
          <path d="M10 2.4a7.6 7.6 0 0 0 0 15.2Z" fill="currentColor" />
        </svg>
      </button>
      {open && (
        <div className="theme-menu" role="group" aria-label={label}>
          {choices.map((value, i) => (
            <button
              type="button"
              key={value}
              aria-pressed={theme === value}
              onClick={() => {
                setTheme(value);
                dismiss();
              }}
            >
              <span aria-hidden="true">{["○", "●", "◐"][i]}</span>
              {t("common.theme." + value)}
              {theme === value && <span aria-hidden="true">‹</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
