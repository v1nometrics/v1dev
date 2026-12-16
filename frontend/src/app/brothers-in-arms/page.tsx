import { Clocks } from "./clocks";
import { StartProject, StudioExperience } from "./experience";
import { InboxDemo } from "./inbox-demo";
import { Arrow, Mark, PillarDiagram, Wordmark } from "./marks";
import { MeetConcierge } from "./project";

const pillars = [
  {
    index: "01",
    kind: 0 as const,
    name: "Custom Software & Internal Tools",
    summary:
      "We design and ship the operational software off-the-shelf SaaS never gets right — quoting desks, review consoles, client portals, and spatial or financial dashboards.",
    tags: ["Operator Consoles", "Role-Based Access & Audit", "Next.js · TypeScript · Postgres"],
  },
  {
    index: "02",
    kind: 1 as const,
    name: "Applied AI with Human Guardrails",
    summary:
      "We turn messy emails, PDFs, and field records into structured drafts where every suggestion cites its exact source passage and halts safely when data is missing.",
    tags: ["Source-Grounded Extraction", "Human-in-the-Loop Queues", "Predictable Token Economics"],
  },
  {
    index: "03",
    kind: 2 as const,
    name: "Data Pipelines & Resilient Automation",
    summary:
      "We connect your inbox, CRM, ERP, and messaging channels with deterministic rules, idempotency keys, and dead-letter recovery so nothing gets copied twice or lost silently.",
    tags: ["Idempotent Webhooks", "CRM & ERP Integration", "Observable Error Recovery"],
  },
];

const methodSteps = [
  {
    step: "STEP 01 · DAY 1",
    title: "20-Minute Technical Meet",
    detail:
      "No sales deck and no account managers. Show our founders the spreadsheet, inbox, or workflow that breaks every Friday. If a deterministic script beats AI, we tell you on the call.",
    output: "Output: Honest architecture read & fixed-pilot fit check",
  },
  {
    step: "STEP 02 · WEEKS 1–3",
    title: "Fixed-Scope Production Pilot",
    detail:
      "We take on one pilot at a time and ship a single high-leverage workflow end-to-end into your real stack — complete with human review gates, replay protection, and live telemetry.",
    output: "Output: Production system running on your infrastructure",
  },
  {
    step: "STEP 03 · HANDOVER OR SCALE",
    title: "Full Ownership, Zero Lock-In",
    detail:
      "Everything lives in your repository and cloud with clean runbooks and team training. Run it independently forever, or keep us on retainer for your next operational bottleneck.",
    output: "Output: 100% IP & code ownership + operational runbook",
  },
];

const streams = [
  {
    code: "STREAM I · ALICANTE, SPAIN",
    role: "Systems Architecture & Applied AI",
    focus:
      "Data pipelines, LLM grounding & evaluation, unit-economics modeling, and direct technical discovery across European timezones.",
  },
  {
    code: "STREAM II · JOÃO PESSOA, BRAZIL",
    role: "Product & Interface Engineering",
    focus:
      "High-craft operator interfaces, design systems, local & edge AI tooling, and sub-second web and desktop applications.",
  },
  {
    code: "STREAM III · JOÃO PESSOA, BRAZIL",
    role: "Workflow & Revenue Infrastructure",
    focus:
      "CRM, messaging, and API orchestration, resilient event queues, outbound data engines, and end-to-end process automation.",
  },
];

function LiveSpecimen() {
  return (
    <section className="bia-work bia-shell" id="work" aria-labelledby="work-heading">
      <div className="bia-section-meta">
        <div className="bia-label">01 // Live System Specimen</div>
        <span className="bia-mono">INTERACTIVE ARCHITECTURE · RUNS IN BROWSER</span>
      </div>

      <div className="bia-split-head">
        <h2 id="work-heading">
          Don’t buy a slide deck.
          <br />
          <em>Test the architecture.</em>
        </h2>
        <p>
          Most AI demos look magical until a customer omits a deadline or a webhook fires twice. Switch between
          three operational bottlenecks below to inspect how we combine deterministic rules, source-span
          grounding, and human approval gates.
        </p>
      </div>

      <InboxDemo />
    </section>
  );
}

function Capabilities() {
  return (
    <section className="bia-capabilities bia-shell" id="capabilities" aria-labelledby="cap-heading">
      <div className="bia-section-meta">
        <div className="bia-label">02 // Capabilities</div>
        <span className="bia-mono">RULES WHERE STRUCTURED · AI WHERE AMBIGUOUS</span>
      </div>

      <div className="bia-split-head">
        <h2 id="cap-heading">
          Software for the
          <br />
          <em>work in between.</em>
        </h2>
        <p>
          Every growing company has critical glue work living in inboxes, PDFs, and Friday spreadsheets. We
          replace fragile manual handoffs with calm, auditable software tailored to your team.
        </p>
      </div>

      <div className="bia-pillar-grid">
        {pillars.map((pillar) => (
          <article key={pillar.index} className="bia-pillar-card">
            <div className="bia-pillar-top">
              <span className="bia-index">{pillar.index}</span>
              <PillarDiagram kind={pillar.kind} />
            </div>
            <h3>{pillar.name}</h3>
            <p>{pillar.summary}</p>
            <ul className="bia-tag-list" aria-label={`${pillar.name} deliverables`}>
              {pillar.tags.map((t) => (
                <li key={t} className="bia-mono">
                  {t}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}

function Method() {
  return (
    <section className="bia-method bia-shell" id="method" aria-labelledby="method-heading">
      <div className="bia-section-meta">
        <div className="bia-label">03 // Engagement Model</div>
        <span className="bia-mono">FIXED SCOPE · ONE ACTIVE PILOT AT A TIME</span>
      </div>

      <div className="bia-split-head">
        <h2 id="method-heading">
          Start small.
          <br />
          <em>Ship in 21 days.</em>
        </h2>
        <p>
          No bloated six-month retainers or open-ended hourly billing. We prove value on a single, sharply bounded
          operational bottleneck first — with fixed terms and direct founder accountability.
        </p>
      </div>

      <div className="bia-method-grid">
        {methodSteps.map((m) => (
          <article key={m.step} className="bia-method-card">
            <span className="bia-mono bia-step-kicker">{m.step}</span>
            <h3>{m.title}</h3>
            <p>{m.detail}</p>
            <div className="bia-method-out bia-mono">{m.output}</div>
          </article>
        ))}
      </div>

      <div className="bia-guarantees">
        <div className="bia-guarantee-items">
          <span>
            <strong>50 / 50 Milestone Split</strong> — Kickoff &amp; verified acceptance
          </span>
          <span>
            <strong>Your Cloud &amp; Git</strong> — Zero vendor lock-in
          </span>
          <span>
            <strong>NDA Ready</strong> — Strict data &amp; credential hygiene
          </span>
        </div>
        <StartProject label="Book your 20-min Meet" />
      </div>
    </section>
  );
}

function Studio() {
  return (
    <section className="bia-studio" id="studio" aria-labelledby="studio-heading">
      <div className="bia-shell">
        <div className="bia-section-meta bia-meta-light">
          <div className="bia-label">04 // The Studio</div>
          <span className="bia-mono">SPAIN &amp; BRAZIL · DIRECT FOUNDER PARTNERSHIP</span>
        </div>

        <div className="bia-studio-layout">
          <div>
            <h2 id="studio-heading">
              Two by blood.
              <br />
              <em>Three by choice.</em>
            </h2>
            <p>
              Two of us grew up together; the third is a lifelong friend. We founded Brothers in Arms to build
              software with the rigor of an engineering lab and the care of an independent studio.
            </p>
            <p>
              When you hire a large agency, seniors pitch and juniors build. With us, the three engineers on your
              first 20-minute Meet are the exact hands designing your schema, testing edge cases, and shipping to
              production.
            </p>
          </div>
          <div className="bia-signature">
            <div className="bia-emblem-frame">
              <Mark />
              <span className="bia-mono">THREE EQUAL STREAMS · EST. 2026</span>
            </div>
          </div>
        </div>

        <div className="bia-streams-grid">
          {streams.map((s) => (
            <article key={s.code} className="bia-stream-card">
              <span className="bia-mono">{s.code}</span>
              <h3>{s.role}</h3>
              <p>{s.focus}</p>
            </article>
          ))}
        </div>

        <Clocks />
      </div>
    </section>
  );
}

function Contact() {
  return (
    <footer id="contact" className="bia-footer bia-shell">
      <div className="bia-section-meta">
        <div className="bia-label">06 // Book Your First Meet</div>
        <span className="bia-mono">DIRECT WITH FOUNDERS · REPLY &lt; 1 BUSINESS DAY</span>
      </div>

      <div className="bia-contact-grid">
        <div className="bia-contact-pitch">
          <h2>
            What still gets
            <br />
            <em>done by hand?</em>
          </h2>
          <p>
            Reserve a 20-minute technical Meet. Walk us through one workflow your team dreads every week — you’ll
            leave with an honest architectural direction, whether you build it with us or internally.
          </p>

          <ul className="bia-meet-checklist">
            <li>
              <strong>20 minutes, zero fluff</strong> — Live workflow diagnosis with the engineers who build.
            </li>
            <li>
              <strong>Fixed-pilot clarity</strong> — Know within 48h if it fits a 2–3 week fixed-scope build.
            </li>
            <li>
              <strong>EU &amp; US friendly</strong> — Morning and afternoon slots across CET, GMT, and EST.
            </li>
          </ul>
        </div>

        <MeetConcierge idPrefix="inline-brief" />
      </div>

      <div className="bia-end">
        <Wordmark />
        <span>Independent Software &amp; AI Engineering Studio · Spain &amp; Brazil</span>
        <a href="#top">
          Back to top <Arrow angle={-90} />
        </a>
      </div>
    </footer>
  );
}

export default function BrothersInArms() {
  return (
    <StudioExperience footer={<Contact />}>
      <LiveSpecimen />
      <Capabilities />
      <Method />
      <Studio />
    </StudioExperience>
  );
}
