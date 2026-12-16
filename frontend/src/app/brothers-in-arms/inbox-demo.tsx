"use client";

import { useState } from "react";
import { Arrow } from "./marks";

const steps = ["Inbox", "Review", "CRM"];
const message = {
  id: "quote-001",
  sender: "Jo",
  company: "North Pier Studio",
  subject: "Quote for our Leeds office",
  text: "Hi, we need 12 desks for our new office in Leeds. Could you send us a quote?",
};

// A fixed example, with local review and deduplication. No CRM or model call.
const draft = { item: "12 desks", city: "Leeds", deadline: null };
type RecordEntry = typeof draft & { messageId: string; owner: string };

export function InboxDemo() {
  const [review, setReview] = useState(false);
  const [owner, setOwner] = useState("Alex");
  const [records, setRecords] = useState<RecordEntry[]>([]);
  const [duplicate, setDuplicate] = useState(false);
  const saved = records.find((item) => item.messageId === message.id);
  const step = saved ? 2 : review ? 1 : 0;

  function reset() {
    setReview(false);
    setOwner("Alex");
    setRecords([]);
    setDuplicate(false);
  }

  function next() {
    if (duplicate) return reset();
    if (saved) return setDuplicate(true);
    if (!review) return setReview(true);
    setRecords([...records, { ...draft, messageId: message.id, owner }]);
  }

  return (
    <div className="bia-demo">
      <div className="bia-demo-copy">
        <span className="bia-mono">Interactive demo</span>
        <h3>From inbox to CRM.</h3>
        <p>
          Follow a quote request from email to a reviewed sales record. Choose who takes it, then try
          sending it twice.
        </p>
        <span className="bia-note">Sample data · Runs in your browser</span>
      </div>
      <div className="bia-desk">
        <ol>
          {steps.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined}>
              0{i + 1} {s}
            </li>
          ))}
        </ol>
        <div className="bia-sheet" aria-live="polite">
          {saved ? (
            <>
              <span className="bia-mono">CRM · {records.length} record</span>
              <h4>{duplicate ? "Duplicate prevented." : "Request saved."}</h4>
              <p>
                {duplicate
                  ? "The message ID already exists. The original request is unchanged."
                  : `${message.company}’s request for ${saved.item} in ${saved.city} is now with ${saved.owner}.`}
              </p>
            </>
          ) : review ? (
            <>
              <span className="bia-mono">Draft · {message.company}</span>
              <h4>
                {draft.item} for {draft.city}
              </h4>
              <p>No deadline mentioned. We’ll leave it blank.</p>
              <label>
                Assign to{" "}
                <select value={owner} onChange={(e) => setOwner(e.target.value)}>
                  <option>Alex</option>
                  <option>Sam</option>
                  <option>Jamie</option>
                </select>
              </label>
            </>
          ) : (
            <>
              <span className="bia-mono">
                {message.sender} · {message.company}
              </span>
              <h4>{message.subject}</h4>
              <p>{message.text}</p>
            </>
          )}
        </div>
        <div className="bia-desk-actions">
          <button type="button" className="bia-text" onClick={next}>
            {duplicate ? "Try again" : ["Review draft", "Approve & save", "Resend email"][step]} <Arrow />
          </button>
          {step > 0 && !duplicate && (
            <button className="bia-reset" type="button" onClick={reset}>
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
