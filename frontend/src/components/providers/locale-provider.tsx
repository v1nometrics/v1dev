"use client";

import { createContext, useContext, useRef, useCallback, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { localPath, plainPath } from "@/config/site";
import type { Locale } from "@/i18n";

// Import all locale files for instant client-side switching
import ptBR from "@/locales/pt-BR.json";
import es from "@/locales/es.json";
import en from "@/locales/en.json";

type Messages = typeof ptBR;

interface LocaleContextValue {
  locale: Locale;
  messages: Messages;
  setLocale: (target: Locale) => void;
  t: (key: string) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

const MESSAGES: Record<Locale, Messages> = {
  "pt-BR": ptBR,
  en, es,
};

interface LocaleProviderProps {
  children: ReactNode;
  initialLocale: Locale;
}

const chapterLinks = ".mdx-content :is(h2,h3,h4)[id] > a[href^='#']";

/** URL-backed, including browser history. All translations are already on the page. */
export function LocaleProvider({ children, initialLocale }: LocaleProviderProps) {
  const pathname = usePathname();
  const locale: Locale = !pathname ? initialLocale : /^\/es(?:\/|$)/.test(pathname) ? "es" : /^\/pt-BR(?:\/|$)/.test(pathname) ? "pt-BR" : "en";
  const messages = MESSAGES[locale];
  const chapter = useRef(-1);

  useEffect(() => {
    // Translation changes the heading ids. Unlike :target, a.hash works after replaceState.
    if (chapter.current >= 0) {
      const links = document.querySelectorAll<HTMLAnchorElement>(chapterLinks);
      const url = new URL(window.location.href);
      url.hash = links[chapter.current]?.hash ?? "";
      chapter.current = -1;
      window.history.replaceState(null, "", url);
    }
    const title = document.querySelector(".reader h1")?.textContent;
    if (title) document.title = title + " — v1 torres";
    document.documentElement.lang = locale;
    try {
      localStorage.setItem("v1-locale", locale);
    } catch {
      // The URL still records the language if the browser blocks storage.
    }
  }, [locale]);

  const setLocale = useCallback((target: Locale) => {
    if (target === locale) return;
    const url = new URL(window.location.href);
    const links = document.querySelectorAll<HTMLAnchorElement>(chapterLinks);
    chapter.current = Array.from(links).findIndex((link) => link.hash === url.hash);
    url.pathname = localPath(target, plainPath(url.pathname));
    window.history.replaceState(null, "", url);
  }, [locale]);

  // Helper to get nested translation by dot notation
  const t = useCallback(
    (key: string): string => {
      const keys = key.split(".");
      let value: unknown = messages;

      for (const k of keys) {
        if (value && typeof value === "object" && k in value) {
          value = (value as Record<string, unknown>)[k];
        } else {
          return key;
        }
      }

      return typeof value === "string" ? value : key;
    },
    [messages],
  );

  return (
    <LocaleContext.Provider value={{ locale, messages, setLocale, t }}>
      {children}
    </LocaleContext.Provider>
  );
}

export function useLocale() {
  const context = useContext(LocaleContext);
  if (!context) {
    throw new Error("useLocale must be used within a LocaleProvider");
  }
  return context;
}
