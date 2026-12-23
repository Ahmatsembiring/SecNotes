"use client";

import { createContext, useCallback, useContext, useState } from "react";
import dynamic from "next/dynamic";
import { useHotkeys } from "@/hooks/use-hotkeys";

const SearchDialog = dynamic(() => import("./search-dialog").then((m) => m.SearchDialog), { ssr: false });

const Ctx = createContext<{ open: (q?: string) => void } | null>(null);

export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<{ open: boolean; q: string; loaded: boolean }>({ open: false, q: "", loaded: false });
  const open = useCallback((q = "") => setState({ open: true, q, loaded: true }), []);
  useHotkeys({ "mod+k": () => setState((s) => ({ open: !s.open, q: "", loaded: true })), "/": () => open() });
  return (
    <Ctx.Provider value={{ open }}>
      {children}
      {state.loaded && <SearchDialog open={state.open} initialQuery={state.q} onOpenChange={(o) => setState((s) => ({ ...s, open: o }))} />}
    </Ctx.Provider>
  );
}

export function useSearchDialog() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useSearchDialog di luar SearchProvider");
  return v;
}
