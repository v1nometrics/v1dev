"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import { ScrambleText } from "@/components/ui/scramble-text";
import type { Locale } from "@/i18n";
import type { ProjectMeta } from "@/lib/project-meta";
import { groupCopy, labHref, statusGlyph, statusLabel } from "./lab-shared";

const labels = {
  "pt-BR": {
    back: "lab",
    status: "status",
    period: "período",
    role: "papel",
    org: "para",
    stack: "stack",
    links: "links",
  },
  en: {
    back: "lab",
    status: "status",
    period: "period",
    role: "role",
    org: "for",
    stack: "stack",
    links: "links",
  },
} as const;

/**
 * Client shell for /lab/[slug]. Both locales are preloaded so the language
 * toggle swaps the case without navigation, like blog posts.
 */
export function ProjectCaseContent({
  metaByLocale,
  bodyByLocale,
}: {
  metaByLocale: Record<Locale, ProjectMeta>;
  bodyByLocale: Record<Locale, ReactNode>;
}) {
  const { locale } = useLocale();
  const meta = metaByLocale[locale];
  const l = labels[locale];
  const group = groupCopy[locale][meta.group];

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:py-16">
      <article>
        <header className="mb-10">
          <Link
            href={labHref(locale)}
            className="text-xs text-fg-muted hover:text-fg-primary border-none inline-flex items-center gap-1 mb-6"
          >
            <span>‹</span>
            <span>{l.back}</span>
            <span className="text-fg-subtle">/ {group.name}</span>
          </Link>

          <h1 className="text-2xl font-medium mb-3 leading-tight">
            <ScrambleText text={meta.title} />
          </h1>
          <p className="text-fg-muted leading-relaxed">{meta.summary}</p>

          <dl className="mt-8 grid grid-cols-1 sm:grid-cols-[7rem_1fr] gap-x-4 gap-y-2 text-sm border-t border-dotted border-border-default pt-5">
            <Field label={l.status}>
              {statusGlyph[meta.status]} {statusLabel[locale][meta.status]}
            </Field>
            <Field label={l.period}>{meta.period}</Field>
            <Field label={l.org}>{meta.org}</Field>
            <Field label={l.role}>{meta.role}</Field>
            {meta.stack.length > 0 ? (
              <Field label={l.stack}>
                <span className="flex flex-wrap gap-1.5">
                  {meta.stack.map((tech) => (
                    <span key={tech} className="badge">
                      {tech}
                    </span>
                  ))}
                </span>
              </Field>
            ) : null}
            {meta.links.length > 0 ? (
              <Field label={l.links}>
                <span className="flex flex-wrap gap-x-4 gap-y-1">
                  {meta.links.map((link) => (
                    <a
                      key={link.href}
                      href={link.href}
                      target={link.href.startsWith("http") ? "_blank" : undefined}
                      rel={link.href.startsWith("http") ? "noreferrer" : undefined}
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </span>
              </Field>
            ) : null}
          </dl>

          {meta.metrics.length > 0 ? (
            <ul
              className={`mt-8 grid grid-cols-2 ${meta.metrics.length === 4 ? "sm:grid-cols-4" : "sm:grid-cols-3"} gap-px bg-border-subtle border border-border-subtle`}
            >
              {meta.metrics.map((m) => (
                <li key={m.label} className="bg-bg-primary p-4">
                  <div className="text-xl font-medium tabular-nums leading-tight">
                    {m.value}
                  </div>
                  <div className="text-xs text-fg-muted mt-1 leading-snug">
                    {m.label}
                  </div>
                </li>
              ))}
            </ul>
          ) : null}
        </header>

        <div key={locale} className="mdx-locale-body">
          {bodyByLocale[locale]}
        </div>
      </article>
    </div>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-xs text-fg-subtle sm:pt-0.5">{label}</dt>
      <dd className="text-fg-secondary mb-2 sm:mb-0">{children}</dd>
    </>
  );
}
