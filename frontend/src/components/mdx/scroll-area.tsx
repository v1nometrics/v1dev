"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/** Give wide figures a keyboard stop only when there's more to scroll to. */
export function ScrollArea({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [overflow, setOverflow] = useState(false);

  useEffect(() => {
    const area = ref.current;
    if (!area) return;
    const observer = new ResizeObserver(() => setOverflow(area.scrollWidth > area.clientWidth));
    observer.observe(area);
    if (area.firstElementChild) observer.observe(area.firstElementChild);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className} tabIndex={overflow ? 0 : undefined}>
      {children}
    </div>
  );
}
