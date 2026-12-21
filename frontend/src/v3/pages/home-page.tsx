import { Translated } from "../components/translated";
import Link from "next/link";
import { profiles } from "@/config/site";
import type { Locale } from "@/i18n";
import type { ContentMeta, ProjectMeta } from "@/lib/content";
import { groupCopy } from "@/components/lab/lab-shared";
import { featuredProjectSlugs, nowItems } from "@/lib/profile";
import { ProjectMark } from "@/components/identity/project-mark";
import ptMessages from "@/locales/pt-BR.json";
import enMessages from "@/locales/en.json";
import esMessages from "@/locales/es.json";
import { copyFor } from "../copy";
import { areaHref, bind, orderedProjects, pageHref, statusGlyph, workHref } from "../helpers";
import { areas, screens, trail, type WorkSlug } from "../story";
import { LivingPrint } from "../components/living-print";
import { Spoken, WorkStrip, WritingEntry } from "../components/pieces";
import type { ArtKind } from "../client/painters";

const msgByLocale = { "pt-BR": ptMessages, en: enMessages, es: esMessages };

export function V3HomePage({
  locale,
  projects,
  writing,
}: {
  locale: Locale;
  projects: ProjectMeta[];
  writing: ContentMeta[];
}) {
  const c = copyFor(locale);
  const m = msgByLocale[locale];
  const ordered = orderedProjects(projects);
  const bySlug = new Map(ordered.map((p) => [p.slug, p]));
  const artBySlug = new Map(trail.map((t) => [t.slug, t.art]));

  const email = profiles.find((p) => p.label === "email")?.url ?? "mailto:contato@v1torres.dev";
  const linkedin = profiles.find((p) => p.label === "linkedin")?.url ?? "https://www.linkedin.com/in/vin%C3%ADcius-torres-gomes/";
  const github = profiles.find((p) => p.label === "github")?.url ?? "https://github.com/v1nometrics";

  const featuredCards = m.home.projects as Record<string, { title: string; caption: string }>;
  const featured = ordered.filter((p) => featuredProjectSlugs.includes(p.slug) && featuredCards[p.slug]);
  const bulletinLinks = [
    pageHref(locale, "readme"),
    areaHref(locale, "sip"),
    workHref(locale, "prospeccao-proprietarios"),
    workHref(locale, "timbr"),
  ];

  return (
    <>
      <section className="hero" data-tone="papel" data-stop={c.ui.home}>
        <div className="g band">
          <div className="hero-text">
            <p><Translated text={m.home.greeting} /></p>
            <h1 aria-label={m.home.name}>
              {m.home.name.split(" ").map((w) => (
                <span key={w} aria-hidden="true">
                  {w}
                </span>
              ))}
            </h1>
            <p className="lead">
              <span className="line"><Translated text={m.home.bio} /></span>{" "}
              <span className="line">
                <Translated text={m.home.move} />
                <Link href={pageHref(locale, "readme")}><Translated text={m.home.degree} /></Link>
                <Translated text={m.home.abroad} />
              </span>{" "}
              <span className="line">
                <Translated text={m.home.leading} />
                <Link href={areaHref(locale, "sip")}>{bind("santana inteligência política")}</Link>.
              </span>{" "}
              <span className="line"><Translated text={bind(m.home.team)} /></span>
            </p>
            <div className="links">
              <Link className="link" href={pageHref(locale, "lab")}>
                <Translated text={c.ui.projects} />
              </Link>
              <Link className="link" href={pageHref(locale, "readme")}>
                <Translated text={c.ui.path} />
              </Link>
              <a className="link" href={email}>
                email
              </a>
              <a className="link" href={linkedin} target="_blank" rel="noopener noreferrer">
                linkedin
              </a>
              <a className="link" href={github} target="_blank" rel="noopener noreferrer">
                github
              </a>
            </div>
          </div>

          <LivingPrint
            id="atlas"
            art="atlantic"
            alt={c.ui.atlas}
            locale={locale}
            backPhoto="/portrait.webp"
            backAlt={c.ui.portrait}
            clocks
          />
        </div>
        <WorkStrip locale={locale} projects={ordered} />
      </section>

      <section className="thesis" data-tone="papel" data-stop={c.ui.question}>
        <div className="hold">
          <div className="g band">
            <Spoken as="h2" text={c.story.thesis} />
            <p className="lead">
              {c.story.promise}{" "}
              <Link className="link" href={pageHref(locale, "readme")}>
                {c.story.mine} →
              </Link>
            </p>
          </div>
        </div>
        <div className="g band">
          <div className="highlights">
            <h3>{c.ui.selectedProjects}</h3>
            {featured.map((p) => {
              const card = featuredCards[p.slug];
              const idx = p.slug === "sip-central-pesquisas" || p.slug === "tcc-pim" ? 1 : 0;
              const metricValue = p.metrics[idx]?.value ?? p.metrics[0]?.value ?? "";
              const areaName = c.areas[p.group].name;
              const whose = p.group === "academico" ? "ufpb" : areaName;
              return (
                <Link key={p.slug} href={workHref(locale, p.slug)} data-work={p.slug}>
                  <span data-morph="">
                    <ProjectMark slug={p.slug} />
                  </span>
                  <span>
                    <strong>{card.title}</strong>
                    <small>{card.caption.replace("{value}", metricValue)}</small>
                  </span>
                  <span className="whose">
                    <span aria-hidden="true">{statusGlyph[p.status]}</span> {whose}
                  </span>
                  <span className="arrow" aria-hidden="true">
                    →
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {areas.map((a) => {
        const lead = bySlug.get(a.lead);
        if (!lead) return null;
        const w = c.works[lead.slug as WorkSlug];
        const kin = ordered.filter((q) => q.group === a.key && q.slug !== lead.slug);
        const areaInfo = c.areas[a.key];
        const art = (artBySlug.get(lead.slug as WorkSlug) ?? "manaus") as ArtKind;
        const beats: [string, string][] = [
          [c.ui.beats[0], w.ask],
          [c.ui.beats[1], c.chapters[lead.slug] ?? lead.summary],
          [c.ui.beats[2], w.rule],
        ];
        return (
          <section
            key={a.key}
            className="chapter"
            data-tone={a.tone}
            data-work={lead.slug}
            data-stop={areaInfo.name}
          >
            <div className="pin g band">
              <div className="chapter-text">
                <p className="kicker">
                  <span className="who-mark">
                    {groupCopy[locale][a.key].mark && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img className="org" src={`/marks/${groupCopy[locale][a.key].mark}.png`} alt="" width={18} height={18} />
                    )}
                    {areaInfo.name}
                  </span>
                  <span>{groupCopy[locale][a.key].period}</span>
                </p>
                <p className="intro">{areaInfo.intro}</p>
                <div className="word-wrap">
                  <h2 className="word" style={{ ["--n" as string]: w.word.length }}>
                    {w.word}
                  </h2>
                </div>
                <ol className="beats">
                  {beats.map(([label, text]) => (
                    <li key={label}>
                      <span>{label}</span>
                      <p>{text}</p>
                    </li>
                  ))}
                </ol>
                <div className="doors">
                  <Link className="link" href={workHref(locale, lead.slug)} aria-label={`${c.ui.open} ${w.word}`}>
                    {c.ui.open}&nbsp;<span className="wide">{w.word}&nbsp;</span>→
                  </Link>
                  {kin.length > 0 && (
                    <nav className="kin" aria-label={`${c.ui.also} ${areaInfo.at}`}>
                      <span className="also">
                        {c.ui.also} {areaInfo.at}
                      </span>
                      {kin.map((q) => {
                        const qw = c.works[q.slug as WorkSlug].word;
                        return (
                          <Link key={q.slug} data-work={q.slug} href={workHref(locale, q.slug)}>
                            <span className="thumb" data-morph="">
                              <ProjectMark slug={q.slug} />
                            </span>
                            <span>{qw}</span>
                          </Link>
                        );
                      })}
                    </nav>
                  )}
                </div>
              </div>

              <LivingPrint
                art={art}
                alt={w.alt}
                locale={locale}
                backSlug={lead.slug}
                href={workHref(locale, lead.slug)}
                flippable={false}
              />
            </div>
          </section>
        );
      })}

      <div className="after">
        <section className="open band" data-tone={screens.blog} data-stop={c.ui.texts}>
          <h2 className="big">{c.ui.learned}</h2>
          {writing.slice(0, 3).map((item) => (
            <WritingEntry key={item.slug} locale={locale} item={item} />
          ))}
          <div className="links">
            <Link className="link" href={pageHref(locale, "blog")}>
              {c.ui.allTexts}
            </Link>
          </div>
        </section>

        <section className="open band" data-tone={screens.agora} data-stop={c.ui.now}>
          <h2 className="big">{c.ui.nowHere}</h2>
          <ol className="bulletin">
            {nowItems[locale].map((text, i) => (
              <li key={i} className="rise">
                <div className="thumb">
                  {i === 0 ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img className="org" src="/marks/ua.png" alt="" width={60} height={60} />
                  ) : i === 1 ? (
                    <ProjectMark slug="sip-stance" />
                  ) : i === 2 ? (
                    <ProjectMark slug="prospeccao-proprietarios" />
                  ) : (
                    <ProjectMark slug="timbr" />
                  )}
                </div>
                <div className="what">
                  <p className="big">{text}</p>
                  <Link className="link" href={bulletinLinks[i]}>
                    {c.now.actions[i]} →
                  </Link>
                </div>
              </li>
            ))}
          </ol>
          <div className="links">
            <Link className="link" href={pageHref(locale, "agora")}>
              {c.ui.moreNow}
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
