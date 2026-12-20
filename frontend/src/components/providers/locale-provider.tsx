"use client";

import { createContext, useContext, useCallback, useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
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

export function LocaleProvider({ children, initialLocale }: LocaleProviderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const locale: Locale = !pathname ? initialLocale : /^\/es(?:\/|$)/.test(pathname) ? "es" : /^\/pt-BR(?:\/|$)/.test(pathname) ? "pt-BR" : "en";
  const messages = MESSAGES[locale];

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      localStorage.setItem("v1-locale", locale);
    } catch {
      // The URL still records the language if the browser blocks storage.
    }
  }, [locale]);

  const setLocale = useCallback(
    (target: Locale) => {
      if (target === locale) return;
      const hash = typeof window !== "undefined" ? window.location.hash : "";
      router.push(localPath(target, plainPath(pathname || "/")) + hash);
    },
    [locale, pathname, router],
  );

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
