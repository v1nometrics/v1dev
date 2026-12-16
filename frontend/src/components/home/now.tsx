"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { ScrambleText } from "@/components/ui/scramble-text";
import { nowItems } from "@/lib/profile";

export function Now() {
  const { locale } = useLocale();
  return (
    <ul className="now-list">
      {nowItems[locale].map((item, index) => (
        <li key={index}>
          <ScrambleText text={item} />
        </li>
      ))}
    </ul>
  );
}
