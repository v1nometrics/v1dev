"use client";

import { useState, type RefObject } from "react";
import { Arrow } from "./marks";

const email = "contato@v1torres.dev";
const whatsappNumber = "5581982290877";

export const topics = [
  "Inbox / Quotes → CRM",
  "Document & Finance AI",
  "Custom Internal Tool",
  "Multi-System Automation",
  "Custom Architecture",
];

const windows = [
  "EU / UK Morning (09:30–12:30 CET)",
  "Transatlantic Overlap (14:00–18:00 CET · 08:00–12:00 EST)",
  "US Afternoon (13:00–16:30 EST)",
];

type ConciergeProps = {
  initialTopic?: string;
  idPrefix: string;
};

export function MeetConcierge({ initialTopic, idPrefix }: ConciergeProps) {
  const [topic, setTopic] = useState(initialTopic || topics[0]);
  const [slot, setSlot] = useState(windows[1]);
  const [company, setCompany] = useState("");
  const [task, setTask] = useState("");
  const [status, setStatus] = useState("");

  const cleanCompany = company.trim();
  const cleanTask = task.trim();

  const structuredBody = [
    "Hi Brothers in Arms,",
    "",
    "I'd like to book a 20-minute technical Meet directly with the founders.",
    "",
    `• Focus area: ${topic}`,
    `• Preferred timezone window: ${slot}`,
    cleanCompany ? `• Company / Role: ${cleanCompany}` : null,
    cleanTask ? `• Current bottleneck:\n${cleanTask}` : "• Current bottleneck: [Brief overview on the call]",
    "",
    "Please send over a calendar invite for the window above.",
  ]
    .filter((line) => line !== null)
    .join("\n");

  const subject = cleanCompany
    ? `Brothers in Arms — 20-min Technical Meet (${cleanCompany})`
    : `Brothers in Arms — 20-min Technical Meet (${topic})`;

  const mailto = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(structuredBody)}`;

  const waText = [
    "Hi Brothers in Arms — I'd like to book a 20-min technical Meet.",
    `Focus: ${topic}`,
    `Preferred window: ${slot}`,
    cleanCompany ? `Company: ${cleanCompany}` : null,
    cleanTask ? `Context: ${cleanTask}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(waText)}`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Studio email copied to clipboard.");
    } catch {
      setStatus("Copy contato@v1torres.dev manually.");
    }
  }

  return (
    <div className="bia-concierge">
      <div className="bia-concierge-group">
        <span className="bia-mono" id={`${idPrefix}-topic-label`}>
          01 · Select bottleneck or focus
        </span>
        <div className="bia-chip-row" role="group" aria-labelledby={`${idPrefix}-topic-label`}>
          {topics.map((item) => (
            <button
              key={item}
              type="button"
              className="bia-chip"
              aria-pressed={topic === item}
              onClick={() => setTopic(item)}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="bia-concierge-group">
        <span className="bia-mono" id={`${idPrefix}-slot-label`}>
          02 · Preferred 20-min Meet window
        </span>
        <div className="bia-chip-row" role="group" aria-labelledby={`${idPrefix}-slot-label`}>
          {windows.map((w) => (
            <button
              key={w}
              type="button"
              className="bia-chip"
              aria-pressed={slot === w}
              onClick={() => setSlot(w)}
            >
              {w}
            </button>
          ))}
        </div>
      </div>

      <div className="bia-concierge-inputs">
        <div>
          <label htmlFor={`${idPrefix}-company`} className="bia-mono">
            03 · Your name &amp; company <span>(optional)</span>
          </label>
          <input
            id={`${idPrefix}-company`}
            type="text"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            maxLength={120}
            placeholder="e.g. Claire Vance · North Pier Studio (UK)"
          />
        </div>
        <div>
          <label htmlFor={`${idPrefix}-task`} className="bia-mono">
            04 · What still gets done by hand? <span>(optional)</span>
          </label>
          <textarea
            id={`${idPrefix}-task`}
            value={task}
            onChange={(e) => setTask(e.target.value)}
            maxLength={480}
            rows={3}
            placeholder="Every Friday our ops team copies incoming quotes or reconciles…"
            aria-describedby={`${idPrefix}-hint`}
          />
        </div>
      </div>

      <p id={`${idPrefix}-hint`} className="bia-concierge-hint">
        Zero tracking cookies. Your brief stays local in your browser until you send via email or WhatsApp. We
        reply within 1 business day with a Google Meet calendar invite.
      </p>

      <div className="bia-concierge-actions">
        <a className="bia-cta" href={mailto}>
          <span>Request 20-min Meet invite</span>
          <Arrow angle={-45} />
        </a>
        <a
          className="bia-cta bia-outline"
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Fast-track on WhatsApp</span>
          <Arrow angle={-45} />
        </a>
      </div>

      <div className="bia-copy">
        <span>
          Direct desk: <strong>{email}</strong>
        </span>
        <button type="button" onClick={copy}>
          Copy address
        </button>
      </div>
      <div role="status" className="bia-status">
        {status}
      </div>
    </div>
  );
}

export function ContactDialog({
  dialog,
  initialTopic,
}: {
  dialog: RefObject<HTMLDialogElement | null>;
  initialTopic?: string;
}) {
  return (
    <dialog
      ref={dialog}
      className="bia-dialog"
      aria-labelledby="brief-heading"
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <div className="bia-dialog-inner">
        <div className="bia-dialog-top">
          <div className="bia-label">First Technical Meet · 20 Min</div>
          <button
            type="button"
            aria-label="Close brief"
            className="bia-close bia-round"
            onClick={() => dialog.current?.close()}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden="true"
            >
              <path d="M5 5l14 14m0-14L5 19" />
            </svg>
          </button>
        </div>

        <h2 id="brief-heading">
          Reserve your <em>first Meet.</em>
        </h2>
        <p className="bia-dialog-sub">
          Speak directly with the founders — no sales reps, no slide decks. Walk us through one workflow and leave
          with a concrete architecture &amp; fixed-pilot assessment.
        </p>

        <MeetConcierge key={initialTopic || "default"} initialTopic={initialTopic} idPrefix="modal-brief" />
      </div>
    </dialog>
  );
}
