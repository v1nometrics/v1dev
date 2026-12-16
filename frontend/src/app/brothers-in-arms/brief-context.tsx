"use client";

import { createContext, useContext } from "react";

export const BriefContext = createContext<(topic?: string) => void>(() => {});

export function useOpenBrief() {
  return useContext(BriefContext);
}
