"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/components/providers/locale-provider";
import { pathItems, stack } from "@/lib/profile";
import type { GithubYear } from "@/lib/github";
import { localPath } from "@/config/site";
import { ContactLinks } from "@/components/identity/contact-links";
import { Now } from "@/components/home/now";
import { GithubYearGraph } from "@/components/readme/github-year";
import { PageIntro } from "@/components/ui/page-intro";
import { ScrambleText } from "@/components/ui/scramble-text";
import { Section } from "@/components/ui/section";
import { T } from "@/components/ui/t";

export function ReadmeContent({ github }: { github: GithubYear }) {
  const { locale, messages } = useLocale();
  const { languages, principles } = messages.readme;

  return (
    <div className="frame index-page">
      <PageIntro page="readme" />
      <div className="profile-grid">
        <div className="profile-story">
          <Section title={<T k="readme.bio.title" />}>
            <div className="bio-copy">
              <p>
                <T k="readme.bio.content" />
              </p>
              <p>
                <T k="readme.bio.contentMore" />
              </p>
              <p>
                <T k="readme.bio.engineering" />
              </p>
              <p>
                <T k="readme.bio.method" />{" "}
                <Link href={localPath(locale, "/lab/sip-stance")}>
                  <T k="readme.bio.case" /> <span aria-hidden="true">→</span>
                </Link>
              </p>
            </div>
          </Section>

          <Section id="path" title={<T k="readme.path.title" />}>
            <ol className="timeline">
              {pathItems[locale].map(({ period, org, role, note, href, mark }, index) => (
                <li key={index}>
                  <span>
                    <ScrambleText text={period} />
                  </span>
                  <div>
                    <h3>
                      {mark && (
                        <Image className="org-mark" src={`/marks/${mark}.png`} alt="" width={22} height={22} unoptimized />
                      )}
                      {href ? (
                        href.startsWith("http") ? (
                          <a href={href} target="_blank" rel="noopener noreferrer">
                            <ScrambleText text={org} /> <span aria-hidden="true">↗</span>
                          </a>
                        ) : (
                          <Link href={localPath(locale, href)}>
                            <ScrambleText text={org} /> <span aria-hidden="true">↗</span>
                          </Link>
                        )
                      ) : (
                        <ScrambleText text={org} />
                      )}
                    </h3>
                    <p>
                      <ScrambleText text={role} />
                    </p>
                    {note && (
                      <p className="timeline-note">
                        <ScrambleText text={note} />
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </Section>

          <Section title="stack">
            <dl className="stack-index">
              {stack.map((group) => (
                <div key={group.key}>
                  <dt>
                    <ScrambleText text={group.label[locale]} />
                  </dt>
                  <dd>
                    {group.items.map((item) => (
                      <span key={item}>{item}</span>
                    ))}
                  </dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section title={<T k="readme.github.title" />}>
            <GithubYearGraph data={github} locale={locale} />
          </Section>
        </div>
        <aside className="profile-aside">
          <figure className="portrait-card">
            <Image
              className="portrait"
              src="/portrait.webp"
              width={640}
              height={800}
              alt="vinícius torres"
              priority
              unoptimized
            />
            <figcaption>
              <span>vinícius torres</span>
              <span>joão pessoa → alicante</span>
            </figcaption>
          </figure>
          <Section
            title={<T k="readme.now.title" />}
            action={
              <span className="profile-date">
                <T k="readme.now.edition" />
              </span>
            }
          >
            <Now />
          </Section>
          <Section id="contact" title={<T k="readme.contact.title" />}>
            <div className="contact-links">
              <ContactLinks extended />
            </div>
            <a className="download-cv" href="/cv.pdf" download="Vinicius_Torres_CV.pdf">
              <T k="readme.contact.downloadCV" /> <span aria-hidden="true">↓</span>
            </a>
          </Section>
          <Section title={<T k="readme.languages.title" />}>
            <ul className="now-list">
              {languages.items.map((item, index) => (
                <li key={index}>
                  <ScrambleText text={item} />
                </li>
              ))}
            </ul>
            <a className="certificate" href="/cambridge-fce-b2.webp" target="_blank" rel="noopener noreferrer">
              <Image src="/cambridge-fce-b2.webp" width={72} height={102} alt="" unoptimized loading="lazy" />
              <span>
                <strong>{languages.certificate.title}</strong>
                <span>
                  {languages.certificate.issuer} · <ScrambleText text={languages.certificate.issued} />
                </span>
                <span>
                  <ScrambleText text={languages.certificate.code} />
                </span>
                <span className="certificate-open">
                  <ScrambleText text={languages.certificate.open} /> <span aria-hidden="true">↗</span>
                </span>
              </span>
            </a>
          </Section>
          <Section id="workflow" title={<T k="readme.principles.title" />}>
            <ul className="now-list">
              {principles.items.map((item, index) => (
                <li key={index}>
                  <ScrambleText text={item} />
                </li>
              ))}
            </ul>
            <Link className="more-link workflow-link" href={localPath(locale, "/blog/agentes-e-testes")}>
              <T k="readme.principles.link" /> <span aria-hidden="true">→</span>
            </Link>
          </Section>
        </aside>
      </div>
    </div>
  );
}
