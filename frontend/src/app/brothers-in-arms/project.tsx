"use client";

import { useState, type RefObject } from "react";
import { Arrow } from "./marks";

const email = "contato@v1torres.dev";

export function ContactDialog({ dialog }: { dialog: RefObject<HTMLDialogElement | null> }) {
  const [task, setTask] = useState("");
  const [status, setStatus] = useState("");
  const body = task.trim()
    ? "Hi Brothers in Arms,\n\n" + task.trim() + "\n\n"
    : "Hi Brothers in Arms,\n\nWe could use help with…\n\n";
  const mailto =
    "mailto:" +
    email +
    "?subject=" +
    encodeURIComponent("Brothers in Arms — Project enquiry") +
    "&body=" +
    encodeURIComponent(body);

  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setStatus("Address copied");
    } catch {
      setStatus("Select the email address to copy it manually.");
    }
  }
  return (
    <dialog
      ref={dialog}
      className="bia-dialog"
      aria-labelledby="brief-heading"
      onClose={() => setStatus("")}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <div>
        <div className="bia-label">Start a project</div>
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
        <h2 id="brief-heading">
          What takes <em>too long?</em>
        </h2>
        <label htmlFor="brief-task">
          Describe one task or idea <span>(optional)</span>
        </label>
        <textarea
          id="brief-task"
          value={task}
          onChange={(e) => setTask(e.target.value)}
          maxLength={420}
          rows={4}
          placeholder="Every Friday, we copy orders from…"
          aria-describedby="brief-hint"
        />
        <p id="brief-hint">
          Keep client data out. Your note stays here until you open your email app and send it yourself.
        </p>
        <a className="bia-cta" href={mailto}>
          Open email draft <Arrow angle={-45} />
        </a>
        <div className="bia-copy">
          <span>{email}</span>
          <button type="button" onClick={copy}>
            Copy address
          </button>
        </div>
        <div role="status" className="bia-status">
          {status}
        </div>
      </div>
    </dialog>
  );
}
