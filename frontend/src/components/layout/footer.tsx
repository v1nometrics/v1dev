"use client";

import { rssPath } from "@/config/site";
import { useLocale } from "@/components/providers/locale-provider";

export function Footer() {
  const { locale, t } = useLocale();
  return (
    <footer className="site-foot frame">
      <span>{t("footer.copyright").replace("{year}", String(new Date().getFullYear()))}</span>
      <div>
        <a href="https://github.com/v1nometrics/v1dev" target="_blank" rel="noopener noreferrer">
          {t("footer.source")} <span aria-hidden="true">↗</span>
        </a>
        <a href={rssPath(locale)}>rss</a>
        <a
          href="#top"
          className="to-top"
          aria-label={t("common.backToTop")}
          title={t("common.backToTop")}
        >
          ↑
        </a>
      </div>
    </footer>
  );
}
