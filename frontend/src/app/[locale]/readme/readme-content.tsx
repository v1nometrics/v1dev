"use client";

import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import { pathItems, stack } from "@/lib/profile";
import { localPath } from "@/config/site";
import { ContactLinks } from "@/components/identity/contact-links";
import { Now } from "@/components/home/now";
import { PageIntro } from "@/components/ui/page-intro";
import { Section } from "@/components/ui/section";
import { T } from "@/components/ui/t";

export function ReadmeContent() {
  const { locale, t, messages } = useLocale();
  const { languages, principles } = messages.readme;

  return (
    <div className="frame index-page">
      <PageIntro page="readme" />
      <div className="profile-grid">
        <div className="profile-story">
          <Section title={<T k="readme.bio.title" />}>
            <div className="bio-copy">
              <p>{t("readme.bio.content")}</p>
              <p>{t("readme.bio.contentMore")}</p>
              <p>{t("readme.bio.engineering")}</p>
            </div>
          </Section>

          <Section id="path" title={<T k="readme.path.title" />}>
            <ol className="timeline">
              {pathItems[locale].map(({ period, org, role, note, href }) => (
                <li key={period + org}>
                  <span>{period}</span>
                  <div>
                    <h3>
                      {href ? (
                        <Link href={localPath(locale, href)}>
                          {org} <span aria-hidden="true">↗</span>
                        </Link>
                      ) : (
                        org
                      )}
                    </h3>
                    <p>{role}</p>
                    {note && <p className="timeline-note">{note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Section title="stack">
            <dl className="stack-index">
              {stack.map((group) => (
                <div key={group.key}>
                  <dt>{group.label[locale]}</dt>
                  <dd>
                    {group.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </Section>
        </div>
        <aside className="profile-aside">
          <Section
            title={<T k="readme.now.title" />}
            action={<span className="profile-date">{t("readme.now.edition")}</span>}
          >
            <Now />
          </Section>
          <Section id="contact" title={<T k="readme.contact.title" />}>
            <div className="contact-links">
              <ContactLinks extended />
            </div>
            <a className="download-cv" href="/cv.pdf" download="Vinicius_Torres_CV.pdf">
              {t("readme.contact.downloadCV")} <span aria-hidden="true">↓</span>
            </a>
          </Section>
          <Section title={<T k="readme.languages.title" />}>
            <ul className="now-list">
              {languages.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Section>
          <Section title={<T k="readme.principles.title" />}>
            <ul className="now-list">
              {principles.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Section>
        </aside>
      </div>
    </div>
  );
}
