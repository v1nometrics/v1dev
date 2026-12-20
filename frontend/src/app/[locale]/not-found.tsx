"use client";

import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import { copyFor } from "@/v3/copy";
import { pageHref } from "@/v3/helpers";

export default function LocaleNotFound() {
  const { locale } = useLocale();
  const c = copyFor(locale);
  return (
    <section className="head band g not-found" data-tone="papel">
      <h1 className="long">404</h1>
      <div className="rail">
        <p>{c.ui.notFound}</p>
      </div>
      <div className="lead">
        <p>{c.ui.notFoundLead}</p>
        <p style={{ marginTop: 18 }}>
          <Link className="link" href={pageHref(locale, "inicio")}>
            ← {c.ui.home}
          </Link>
        </p>
      </div>
    </section>
  );
}
