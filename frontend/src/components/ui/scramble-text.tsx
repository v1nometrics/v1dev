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

export function ScrambleText({ text, className, duration = 900, as: Tag = "span" }: ScrambleTextProps) {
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
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;

    const fromText = from.text;
    const start = performance.now();
    let id: number;
    function draw(now: number) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setFrame(t < 1 ? scrambleFrame(fromText, text, eased) : null);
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
