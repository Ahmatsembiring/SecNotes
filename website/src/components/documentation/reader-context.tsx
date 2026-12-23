"use client";

import { createContext, useContext } from "react";

export interface ReaderCtx {
  openNotes: () => void;
  openToc: () => void;
  openShortcuts: () => void;
  focusMode: boolean;
  toggleFocus: () => void;
  toggleFullscreen: () => void;
}

export const ReaderContext = createContext<ReaderCtx | null>(null);

export function useReader(): ReaderCtx {
  const v = useContext(ReaderContext);
  if (!v) throw new Error("useReader di luar ReaderShell");
  return v;
}
