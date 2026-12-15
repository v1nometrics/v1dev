"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Figure that marks itself seen once it scrolls in, and live while it is on screen. */
export function Reveal({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.setAttribute("data-seen", "");
        el.toggleAttribute("data-live", entry.isIntersecting);
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <figure ref={ref} className="mdx-diagram reveal">
      {children}
    </figure>
  );
}
