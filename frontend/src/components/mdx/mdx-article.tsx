import type { ComponentProps } from "react";
import { compileMDX, type MDXRemoteProps } from "next-mdx-remote/rsc";
import type { Root, RootContent } from "hast";
import { type Heading } from "./contents";
import { ReadingSection } from "@/v3/components/reading-section";
import { ScrollArea } from "./scroll-area";
import { CodeSample } from "./code-sample";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { Callout } from "@/components/mdx/callout";
import { Compare, Delta, Diagram, Flow, Shot } from "@/components/mdx/diagrams";
import { researchUrl } from "@/components/lab/pim-scores";
import { PimClusterLevels, PimContributions, PimPath, PimQuestions, PimRhythm } from "@/components/lab/pim-path";
import { PimRevision } from "@/components/lab/pim-revision";
import { PimComparison } from "@/components/lab/pim-comparison";
import { PimAudit } from "@/components/lab/pim-audit";
import { Chapter, Lede, Method, Note, PimFiscal, PimGap, PimPanel, PimPeers, PimVersions, Side, Sources, Split, Visual } from "@/components/lab/pim-study";
import { PimClusters, PimMalmquist } from "@/components/lab/pim-charts";
import type { Locale } from "@/i18n";
import { ClusterStudy } from "@/components/lab/cluster-study";
import { ReportSnapshots } from "@/components/lab/report-snapshots";
import { OutreachInventory } from "@/components/lab/outreach-inventory";
import { OnboardingSchedule } from "@/components/lab/onboarding-schedule";
import { DoorHangerMap } from "@/components/lab/door-hanger-map";
import { SelicFigure } from "@/components/lab/selic-figure";
import { TimbrNotch } from "@/components/lab/timbr-notch";

// Code always sits on dark paper, including in the light theme.
const codeTheme = {
  name: "v1-mono",
  type: "dark",
  colors: { "editor.background": "#181818", "editor.foreground": "#e6e6e6" },
  tokenColors: [
    { scope: "comment", settings: { foreground: "#a9a9a9", fontStyle: "italic" } },
    { scope: ["keyword", "storage"], settings: { foreground: "#ffffff" } },
    { scope: ["string", "constant"], settings: { foreground: "#c5c5c5" } },
  ],
};

function headingText(node: RootContent): string {
  if (node.type === "text") return node.value;
  return "children" in node ? node.children.map(headingText).join("") : "";
}

function optionsFor(headings: Heading[]): MDXRemoteProps["options"] {
  // Extract the actual anchors after rehype-slug, once per language at build time.
  function indexHeadings() {
    return (tree: Root) => {
      for (const node of tree.children) {
        if (node.type === "element" && node.tagName === "h2" && node.properties.id) {
          headings.push({ id: String(node.properties.id), label: headingText(node) });
        }
      }
    };
  }

  return {
    // All MDX sources live in the repository. Diagrams require JSX expressions.
    blockJS: false,
    mdxOptions: {
      remarkPlugins: [remarkGfm],
      rehypePlugins: [
        rehypeSlug,
        indexHeadings,
        [rehypeAutolinkHeadings, { behavior: "wrap" }],
        [rehypePrettyCode, { theme: codeTheme, keepBackground: false, defaultLang: { block: "text" } }],
      ],
    },
  };
}

export async function MdxArticle({
  source,
  locale = "pt-BR",
  kind = "post",
}: {
  source: string;
  locale?: Locale;
  kind?: "work" | "post" | "study";
}) {
  const mdxComponents = {
    Callout: (props: ComponentProps<typeof Callout>) => <Callout {...props} locale={locale} />,
    SelicScores: () => <SelicFigure locale={locale} />,
    Diagram,
    Flow,
    Compare,
    Delta,
    Shot,
    PimPath: () => <PimPath locale={locale} />,
    PimRhythm: () => <PimRhythm locale={locale} />,
    PimQuestions: () => <PimQuestions locale={locale} />,
    PimClusterLevels: () => <PimClusterLevels locale={locale} />,
    PimContributions: () => <PimContributions locale={locale} />,
    PimRevision: () => <PimRevision locale={locale} />,
    PimComparison: () => <PimComparison locale={locale} />,
    PimAudit: () => <PimAudit locale={locale} />,
    PimVersions: () => <PimVersions locale={locale} />,
    PimPeers: () => <PimPeers locale={locale} />,
    PimFiscal: () => <PimFiscal locale={locale} />,
    PimGap: () => <PimGap locale={locale} />,
    PimPanel: () => <PimPanel locale={locale} />,
    Chapter: (props: Omit<ComponentProps<typeof Chapter>, "locale">) => <Chapter {...props} locale={locale} />,
    Split,
    Side,
    Visual,
    Lede,
    Note,
    Sources,
    Method,
    ClusterStudy: () => <ClusterStudy locale={locale} />,
    PimClusters: () => <PimClusters locale={locale} />,
    PimMalmquist: () => <PimMalmquist locale={locale} />,
    ReportSnapshots: () => <ReportSnapshots locale={locale} />,
    OutreachInventory: () => <OutreachInventory locale={locale} />,
    OnboardingSchedule: () => <OnboardingSchedule locale={locale} />,
    DoorHangerMap: () => <DoorHangerMap locale={locale} />,
    TimbrNotch: () => <TimbrNotch locale={locale} />,
    pre: CodeSample,
    ...(kind === "study" && {
      a: ({ href, ...rest }: ComponentProps<"a">) => (
        <a {...rest} href={href && researchUrl(href, locale)} />
      ),
    }),
    // Wide tables scroll inside their own box instead of widening the page.
    table: (props: ComponentProps<"table">) => (
      <ScrollArea className="mdx-table-scroll">
        <table {...props} />
      </ScrollArea>
    ),
  };

  const headings: Heading[] = [];
  const { content } = await compileMDX({
    source,
    components: mdxComponents,
    options: optionsFor(headings),
  });

  // A study carries its own chapter headings, so it skips the reading rail.
  if (kind === "study") return <div className="study">{content}</div>;

  return (
    <ReadingSection locale={locale} kind={kind} headings={headings}>
      {content}
    </ReadingSection>
  );
}
