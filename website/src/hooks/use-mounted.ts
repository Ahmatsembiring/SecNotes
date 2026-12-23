"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** true setelah hydration — untuk UI yang bergantung pada data LocalStorage. */
export function useMounted(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
