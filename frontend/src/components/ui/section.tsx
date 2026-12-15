"use client";

import { useId, useState, type ReactNode } from "react";

export function Section({
  id,
  title,
  action,
  children,
}: {
  id?: string;
  title: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  const bodyId = useId();
  const [open, setOpen] = useState(true);
  return (
    <section id={id} className="fold">
      <div className="fold-bar">
        <h2>
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            aria-controls={bodyId}
          >
            <span className="fold-marker" aria-hidden="true">
              ›
            </span>
            {title}
          </button>
        </h2>
        {action}
      </div>
      <div id={bodyId} className="fold-body" inert={!open}>
        <div>{children}</div>
      </div>
    </section>
  );
}
