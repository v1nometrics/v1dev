"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LanguageToggle } from "@/components/ui/language-toggle";
import { Wordmark } from "@/components/identity/wordmark";
import { useLocale } from "@/components/providers/locale-provider";
import { localPath, plainPath, sections } from "@/config/site";
import type { Locale } from "@/i18n";
import type { SearchItem } from "@/lib/search";
import { Search } from "./search";

export function Header({ index }: { index: Record<Locale, SearchItem[]> }) {
  const { locale, t } = useLocale();
  const path = plainPath(usePathname());

  return (
    <header className="site-head" id="top">
      <a href="#main" className="skip-link">
        {t("nav.skip")}
      </a>
      <div className="frame head-inner">
        <Link
          href={localPath(locale, "/")}
          prefetch={path === "/" ? false : null}
          className="brand-link"
          aria-label={"v1 torres · " + t("nav.home")}
        >
          <Wordmark />
        </Link>
        <nav className="main-nav" aria-label={t("nav.label")}>
          {sections.map((name) => {
            const active = path.split("/")[1] === name;
            return (
              <Link
                key={name}
                href={localPath(locale, "/" + name)}
                aria-current={active ? "page" : undefined}
              >
                {name}
              </Link>
            );
          })}
        </nav>
        <div className="tools">
          <Search items={index[locale]} />
          <LanguageToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
