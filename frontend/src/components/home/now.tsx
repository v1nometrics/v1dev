"use client";

import { useLocale } from "@/components/providers/locale-provider";
import { nowItems } from "@/lib/profile";

export function Now() {
  const { locale } = useLocale();
  return (
    <ul className="now-list">
      {nowItems[locale].map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
