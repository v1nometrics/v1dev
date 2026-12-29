"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// A direct #demo link can land here while the browser is still loading React.
// Keep the server-rendered results readable without offering inactive controls.
export function useDemoReady() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}
