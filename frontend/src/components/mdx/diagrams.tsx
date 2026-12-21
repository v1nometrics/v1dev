import type { ReactNode } from "react";
import type { CSSProperties } from "react";
import { Reveal } from "./reveal";
import { ScrollArea } from "./scroll-area";

const step = (i: number) => ({ "--i": i }) as CSSProperties;

/**
 * Terminal-style figure for ASCII or structured diagrams in MDX.
 * Keeps the mono aesthetic without Mermaid chrome.
 */
export function Diagram({
  caption,
  children,
}: {
  caption?: string;
  children: ReactNode;
}) {
  return (
    <Reveal>
      <ScrollArea className="mdx-diagram-frame">
        <pre className="mdx-diagram-pre">{children}</pre>
      </ScrollArea>
      {caption ? (
        <figcaption className="mdx-diagram-caption">
          <span className="mdx-diagram-caption-mark">›</span>
          {caption}
        </figcaption>
      ) : null}
    </Reveal>
  );
}

type FlowStep = {
  label: string;
  note?: string;
};

/**
 * Vertical step flow with dotted connectors — pipeline / cascade visuals.
 */
export function Flow({
  caption,
  steps,
}: {
  caption?: string;
  steps: FlowStep[];
}) {
  return (
    <Reveal>
      <div className="mdx-flow">
        {steps.map((item, i) => (
          <div key={`${item.label}-${i}`} className="mdx-flow-step" style={step(i)}>
            <div className="mdx-flow-rail">
              <span className="mdx-flow-dot" aria-hidden>
                {i === steps.length - 1 ? "●" : "○"}
              </span>
              {i < steps.length - 1 ? (
                <span className="mdx-flow-line" aria-hidden style={step(i)} />
              ) : null}
            </div>
            <div className="mdx-flow-body">
              <div className="mdx-flow-label">{item.label}</div>
              {item.note ? (
                <div className="mdx-flow-note">{item.note}</div>
              ) : null}
            </div>
          </div>
        ))}
      </div>
      {caption ? (
        <figcaption className="mdx-diagram-caption">
          <span className="mdx-diagram-caption-mark">›</span>
          {caption}
        </figcaption>
      ) : null}
    </Reveal>
  );
}

type CompareSide = {
  title: string;
  items: string[];
};

/**
 * Side-by-side comparison panels (demo vs system, before vs after).
 */
export function Compare({
  caption,
  left,
  right,
}: {
  caption?: string;
  left: CompareSide;
  right: CompareSide;
}) {
  return (
    <Reveal>
      <div className="mdx-compare">
        <div className="mdx-compare-side" style={step(0)}>
          <div className="mdx-compare-title">{left.title}</div>
          <ul className="mdx-compare-list">
            {left.items.map((item, n) => (
              <li key={item} style={{ "--n": n } as CSSProperties}>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="mdx-compare-divider" aria-hidden>
          <span>vs</span>
        </div>
        <div className="mdx-compare-side mdx-compare-side-emphasis" style={step(2)}>
          <div className="mdx-compare-title">{right.title}</div>
          <ul className="mdx-compare-list">
            {right.items.map((item, n) => (
              <li key={item} style={{ "--n": n } as CSSProperties}>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
      {caption ? (
        <figcaption className="mdx-diagram-caption">
          <span className="mdx-diagram-caption-mark">›</span>
          {caption}
        </figcaption>
      ) : null}
    </Reveal>
  );
}

/**
 * Compact before → after metric strip (e.g. latency under contention).
 */
export function Delta({
  caption,
  from,
  to,
  unit,
  label,
  fromHint = "isolado",
  toHint = "sob contenção",
}: {
  caption?: string;
  from: string;
  to: string;
  unit?: string;
  label?: string;
  fromHint?: string;
  toHint?: string;
}) {
  return (
    <Reveal>
      <div className="mdx-delta">
        {label ? <div className="mdx-delta-label">{label}</div> : null}
        <div className="mdx-delta-row">
          <div className="mdx-delta-value" style={step(0)}>
            <div className="mdx-delta-main">
              <span className="mdx-delta-num">{from}</span>
              {unit ? <span className="mdx-delta-unit">{unit}</span> : null}
            </div>
            <span className="mdx-delta-hint">{fromHint}</span>
          </div>
          <span className="mdx-delta-arrow" aria-hidden style={step(1)}>
            →
          </span>
          <div className="mdx-delta-value mdx-delta-value-bad" style={step(2)}>
            <div className="mdx-delta-main">
              <span className="mdx-delta-num">{to}</span>
              {unit ? <span className="mdx-delta-unit">{unit}</span> : null}
            </div>
            <span className="mdx-delta-hint">{toHint}</span>
          </div>
        </div>
      </div>
      {caption ? (
        <figcaption className="mdx-diagram-caption">
          <span className="mdx-diagram-caption-mark">›</span>
          {caption}
        </figcaption>
      ) : null}
    </Reveal>
  );
}

/**
 * A real screenshot at its native CSS size. Narrow screens scroll it
 * sideways instead of shrinking UI text below legibility.
 */
export function Shot({
  src,
  alt,
  width,
  height,
  caption,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
}) {
  return (
    <Reveal>
      <ScrollArea className="mdx-diagram-frame mdx-shot-frame">
        {/* eslint-disable-next-line @next/next/no-img-element -- static file at a fixed size */}
        <img className="mdx-shot" src={src} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
      </ScrollArea>
      {caption ? (
        <figcaption className="mdx-diagram-caption">
          <span className="mdx-diagram-caption-mark">›</span>
          {caption}
        </figcaption>
      ) : null}
    </Reveal>
  );
}
