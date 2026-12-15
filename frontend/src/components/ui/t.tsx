"use client";

import { type ElementType } from "react";
import { useLocale } from "@/components/providers/locale-provider";
import { ScrambleText } from "./scramble-text";

interface TProps {
  k: string;
  className?: string;
  duration?: number;
  as?: ElementType;
}

export function T({ k, className, duration, as }: TProps) {
  const { t } = useLocale();
  return <ScrambleText text={t(k)} className={className} duration={duration} as={as} />;
}
