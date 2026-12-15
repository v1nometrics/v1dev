"use client";

import { useEffect, useRef, useState, type ElementType } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { scrambleFrame } from "@/lib/scramble";

interface ScrambleTextProps {
  text: string;
  className?: string;
  duration?: number;
  as?: ElementType;
}

export function ScrambleText({ text, className, duration = 420, as: Tag = "span" }: ScrambleTextProps) {
  const { locale } = useLocale();
  const [frame, setFrame] = useState<string | null>(null);
  const previous = useRef({ text, locale });

  useEffect(() => {
    const from = previous.current;
    previous.current = { text, locale };
    if (
      from.locale === locale ||
      from.text === text ||
      duration <= 0 ||
      text.length > 64 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    // Keep word boundaries and line breaks stable through the language change.
    const start = performance.now();
    let id: number;
    function draw(now: number) {
      const t = Math.min(1, (now - start) / duration);
      setFrame(t < 1 ? scrambleFrame(text, text, 1 - (1 - t) ** 2) : null);
      if (t < 1) id = requestAnimationFrame(draw);
    }
    id = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(id);
      setFrame(null);
    };
  }, [text, locale, duration]);

  return (
    <Tag className={className}>
      {frame === null ? (
        text
      ) : (
        <>
          <span aria-hidden="true">{frame}</span>
          <span className="sr-only">{text}</span>
        </>
      )}
    </Tag>
  );
}
