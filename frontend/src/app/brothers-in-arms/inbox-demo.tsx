"use client";

import { useState } from "react";
import { Arrow } from "./marks";
import { useOpenBrief } from "./brief-context";

type SpanPart = { text: string; fieldId?: string };

type ExtractedField = {
  id: string;
  label: string;
  value: string;
  method: string;
  safeNull?: boolean;
};

type Scenario = {
  id: string;
  tab: string;
  sector: string;
  briefTopic: string;
  sourceMeta: string;
  sourceTitle: string;
  messageId: string;
  parts: SpanPart[];
  fields: ExtractedField[];
  owners: string[];
  commitSummary: (owner: string) => string;
  latency: string;
  cost: string;
};

const scenarios: Scenario[] = [
  {
    id: "quotes",
    tab: "01 · Quote Intake → CRM",
    sector: "B2B Operations & Wholesale",
    briefTopic: "Inbox / Quotes → CRM",
    sourceMeta: "INBOUND EMAIL · j.mercer@northpier.co.uk · MSG #quote-001",
    sourceTitle: "Quote request — Leeds studio fit-out",
    messageId: "msg_np_001",
    parts: [
      { text: "Hi team — " },
      { text: "North Pier Studio", fieldId: "account" },
      { text: " is fitting out our new workspace in " },
      { text: "Leeds", fieldId: "region" },
      { text: ". Could you send a formal quote for " },
      { text: "12 acoustic sit-stand desks and cable trays", fieldId: "items" },
      { text: "? Let us know lead times and next steps. — Jo Mercer" },
    ],
    fields: [
      { id: "account", label: "Account", value: "North Pier Studio", method: "SPAN #1 · 0.99" },
      { id: "items", label: "Line items", value: "12× Acoustic Desks + Trays", method: "SPAN #3 · 0.98" },
      { id: "region", label: "Territory", value: "Leeds, United Kingdom", method: "RULE · UK-NORTH" },
      {
        id: "deadline",
        label: "Target delivery",
        value: "NULL — Not stated in email (never invented)",
        method: "GUARDRAIL HELD",
        safeNull: true,
      },
    ],
    owners: ["Alex · UK North", "Sam · Enterprise", "Jamie · Ops Desk"],
    commitSummary: (owner) =>
      `Draft Deal #CRM-8841 created for North Pier Studio (12× Acoustic Desks, Leeds) and routed to ${owner}.`,
    latency: "290 ms",
    cost: "€0.0034 / run",
  },
  {
    id: "finance",
    tab: "02 · Invoice & Contract Audit",
    sector: "Finance & Procurement Ops",
    briefTopic: "Document & Finance AI",
    sourceMeta: "PDF ATTACHMENT · Baltica Logistics GmbH · INV-2026-884",
    sourceTitle: "Monthly freight & customs settlement — Rotterdam → Madrid",
    messageId: "inv_bl_884",
    parts: [
      { text: "Carrier: " },
      { text: "Baltica Logistics GmbH", fieldId: "vendor" },
      { text: " · Corridor: Rotterdam–Madrid (14 pallets). Base freight: €9,800.00. Applied " },
      { text: "fuel surcharge at 14.5% (€1,421.00)", fieldId: "variance" },
      { text: " under Master Agreement " },
      { text: "MSA-2025-EU §4.2", fieldId: "clause" },
      { text: ". Net due in 14 days." },
    ],
    fields: [
      { id: "vendor", label: "Vendor entity", value: "Baltica Logistics GmbH", method: "VAT MATCH · DE" },
      { id: "clause", label: "Governing clause", value: "MSA-2025-EU §4.2 (Cap: 9.0%)", method: "CLAUSE · 0.99" },
      {
        id: "variance",
        label: "Rate discrepancy",
        value: "+5.5% above cap (€539.00 overcharge)",
        method: "DIFF FLAGGED",
        safeNull: true,
      },
      { id: "action", label: "Payout gate", value: "Auto-payout paused · Hold for review", method: "POLICY RULE" },
    ],
    owners: ["Elena · AP Controller", "Marcus · Logistics", "Sam · Legal Ops"],
    commitSummary: (owner) =>
      `Exception #AP-419 logged with €539.00 surcharge variance cited to §4.2 and assigned to ${owner}.`,
    latency: "340 ms",
    cost: "€0.0049 / run",
  },
  {
    id: "reconcile",
    tab: "03 · Multi-System Ops Sync",
    sector: "Property & Field Operations",
    briefTopic: "Multi-System Automation",
    sourceMeta: "WEBHOOK + REGISTRY · Packet #VLC-9912 · Valencia Marina",
    sourceTitle: "New asset onboarding & municipal registry verification",
    messageId: "pkt_vlc_9912",
    parts: [
      { text: "Onboarding submission: " },
      { text: "Marina Quays Unit 4B, Valencia", fieldId: "asset" },
      { text: " · Municipal license " },
      { text: "VT-49912-V", fieldId: "permit" },
      { text: ". Spatial cadastre returned " },
      { text: "2 adjacent parcel candidates (Lot 14A / Lot 14B)", fieldId: "parcel" },
      { text: ". Existing portfolio check: 0 active duplicates." },
    ],
    fields: [
      { id: "asset", label: "Asset record", value: "Marina Quays · Unit 4B", method: "NORMALIZED" },
      { id: "permit", label: "Permit status", value: "VT-49912-V · Active & verified", method: "REGISTRY API" },
      { id: "portfolio", label: "Portfolio collision", value: "False · Safe to onboard", method: "DB CHECK · 4ms" },
      {
        id: "parcel",
        label: "Spatial ambiguity",
        value: "2 parcels matched — queued for human pick",
        method: "HUMAN GATE",
        safeNull: true,
      },
    ],
    owners: ["Jamie · Onboarding", "Alex · Regional Ops", " Sofia · Compliance"],
    commitSummary: (owner) =>
      `Onboarding #OPS-9912 synced to CRM & Slack with parcel confirmation assigned to ${owner}.`,
    latency: "410 ms",
    cost: "€0.0061 / run",
  },
];

const stages = ["01 Raw Input", "02 Grounded Review", "03 Committed", "04 Replay Shield"];

export function InboxDemo() {
  const openBrief = useOpenBrief();
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [stage, setStage] = useState<0 | 1 | 2 | 3>(0);
  const [ownerIdx, setOwnerIdx] = useState(0);
  const [activeField, setActiveField] = useState<string | null>(null);

  const current = scenarios[scenarioIdx];
  const owner = current.owners[ownerIdx]?.trim() || current.owners[0];

  function selectScenario(idx: number) {
    setScenarioIdx(idx);
    setStage(1);
    setOwnerIdx(0);
    setActiveField(null);
  }

  function advance() {
    if (stage === 0) setStage(1);
    else if (stage === 1) setStage(2);
    else if (stage === 2) setStage(3);
    else setStage(0);
  }

  function reset() {
    setStage(0);
    setOwnerIdx(0);
    setActiveField(null);
  }

  const actionLabel = [
    "Extract & ground draft",
    "Approve & commit record",
    "Simulate duplicate webhook",
    "Reset specimen",
  ][stage];

  return (
    <div className="bia-workbench">
      <div className="bia-wb-topbar">
        <div className="bia-wb-tabs" role="tablist" aria-label="Industry workflow scenarios">
          {scenarios.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={scenarioIdx === idx}
              className="bia-wb-tab"
              data-active={scenarioIdx === idx}
              onClick={() => selectScenario(idx)}
            >
              <span>{s.tab}</span>
              <small>{s.sector}</small>
            </button>
          ))}
        </div>
        <div className="bia-wb-telemetry">
          <span className="bia-mono">LATENCY {current.latency}</span>
          <span className="bia-mono">{current.cost}</span>
          <span className="bia-badge-live">SYNTHETIC SPECIMEN</span>
        </div>
      </div>

      <ol className="bia-wb-steps" aria-label="Pipeline execution stages">
        {stages.map((label, idx) => (
          <li
            key={label}
            data-done={idx < stage}
            aria-current={idx === stage ? "step" : undefined}
          >
            <button type="button" onClick={() => setStage(idx as 0 | 1 | 2 | 3)}>
              {label}
            </button>
          </li>
        ))}
      </ol>

      <div className="bia-wb-grid">
        {/* Left Pane: Unstructured Input with Interactive Grounding Spans */}
        <div className="bia-wb-pane bia-wb-source">
          <div className="bia-pane-head">
            <span className="bia-mono">{current.sourceMeta}</span>
            <span className="bia-mono">SHA-256: {current.messageId}</span>
          </div>
          <h3>{current.sourceTitle}</h3>
          <p className="bia-source-body">
            {current.parts.map((part, i) =>
              part.fieldId ? (
                <mark
                  key={i}
                  data-lit={stage >= 1}
                  data-focus={activeField === part.fieldId}
                  onMouseEnter={() => setActiveField(part.fieldId ?? null)}
                  onMouseLeave={() => setActiveField(null)}
                >
                  {part.text}
                </mark>
              ) : (
                <span key={i}>{part.text}</span>
              )
            )}
          </p>
          <div className="bia-source-hint">
            {stage === 0
              ? "Click “Extract & ground draft” to parse source spans and apply deterministic guardrails."
              : "Hover any extracted field to verify its exact grounding span in the raw payload."}
          </div>
        </div>

        {/* Right Pane: Grounded Draft, Human Gate & Audit Trace */}
        <div className="bia-wb-pane bia-wb-output" aria-live="polite">
          {stage === 0 && (
            <div className="bia-stage-empty">
              <span className="bia-mono">QUEUE STATUS · AWAITING EXTRACTION</span>
              <h4>Unstructured payload received.</h4>
              <p>
                Our pipelines combine deterministic business rules for known identifiers with source-grounded AI
                only where language is ambiguous — pausing for a human check before writing to your system of
                record.
              </p>
            </div>
          )}

          {stage === 1 && (
            <div className="bia-fields-wrap">
              <div className="bia-pane-head">
                <span className="bia-mono">EXTRACTED DRAFT · HUMAN REVIEW GATE</span>
                <span className="bia-mono">0 HALLUCINATIONS</span>
              </div>
              <div className="bia-fields">
                {current.fields.map((f) => (
                  <div
                    key={f.id}
                    className="bia-field-row"
                    data-guardrail={f.safeNull}
                    data-focus={activeField === f.id}
                    onMouseEnter={() => setActiveField(f.id)}
                    onMouseLeave={() => setActiveField(null)}
                  >
                    <div>
                      <span className="bia-field-label">{f.label}</span>
                      <strong>{f.value}</strong>
                    </div>
                    <span className="bia-method-tag">{f.method}</span>
                  </div>
                ))}
              </div>
              <div className="bia-routing-bar">
                <label htmlFor="wb-owner-select" className="bia-mono">
                  Route to operator
                </label>
                <select
                  id="wb-owner-select"
                  value={ownerIdx}
                  onChange={(e) => setOwnerIdx(Number(e.target.value))}
                >
                  {current.owners.map((o, idx) => (
                    <option key={o} value={idx}>
                      {o.trim()}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {stage === 2 && (
            <div className="bia-commit-card">
              <span className="bia-mono bia-ok-tag">COMMITTED TO PRODUCTION RECORD · 1 WRITE</span>
              <h4>Approved &amp; synced cleanly.</h4>
              <p>{current.commitSummary(owner)}</p>
              <div className="bia-trace-log">
                <code>[00:14ms] Schema &amp; business rules validated</code>
                <code>[02:18ms] Source spans linked to payload {current.messageId}</code>
                <code>[02:90ms] Human approval signed by {owner}</code>
              </div>
            </div>
          )}

          {stage === 3 && (
            <div className="bia-commit-card bia-shield-card">
              <span className="bia-mono bia-shield-tag">IDEMPOTENCY SHIELD · 0.4ms BLOCK</span>
              <h4>Duplicate write prevented.</h4>
              <p>
                A retried webhook or forwarded email carrying fingerprint <code>{current.messageId}</code> was
                intercepted before hitting the model or database. Existing record remains untouched.
              </p>
              <div className="bia-trace-log">
                <code>[00:00ms] Inbound key {current.messageId} matched ledger</code>
                <code>[00:00ms] LLM tokens spent on retry: 0 (€0.0000)</code>
                <code>[00:01ms] Returned existing record pointer safely</code>
              </div>
            </div>
          )}

          <div className="bia-wb-actions">
            <button type="button" className="bia-cta bia-cta-copper" onClick={advance}>
              <span>{actionLabel}</span>
              <Arrow />
            </button>
            {stage > 0 && (
              <button type="button" className="bia-reset-btn" onClick={reset}>
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="bia-wb-convert">
        <p>
          <strong>Running a similar workflow by hand every week?</strong> We scope and ship a production pilot
          like this into your stack in 2–3 weeks.
        </p>
        <button
          type="button"
          className="bia-cta bia-outline"
          onClick={() => openBrief(current.briefTopic)}
        >
          <span>Scope this in a 20-min Meet</span>
          <Arrow angle={-45} />
        </button>
      </div>
    </div>
  );
}
