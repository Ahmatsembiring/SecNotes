"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Loader2 } from "lucide-react";

/**
 * Diagram Mermaid dirender di client (lazy import). securityLevel "strict"
 * → label HTML/skrip di dalam diagram tidak dieksekusi.
 */
export function MermaidDiagram({ code }: { code: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const { resolvedTheme } = useTheme();
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const mermaid = (await import("mermaid")).default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "strict",
          theme: resolvedTheme === "light" ? "default" : "dark",
          fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif",
          themeVariables: { fontSize: "14px" },
        });
        // label sumber memakai "\n" untuk baris baru
        const { svg } = await mermaid.render(`mmd-${id}-${resolvedTheme}`, code.replace(/\\n/g, "<br/>"));
        if (!cancelled && ref.current) {
          ref.current.innerHTML = svg;
          setState("ok");
        }
      } catch {
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [code, id, resolvedTheme]);

  return (
    <figure className="mermaid-diagram rounded-xl border border-border bg-surface p-4" aria-label="Diagram">
      {state === "loading" && (
        <div className="flex items-center justify-center gap-2 py-10 text-sm text-muted">
          <Loader2 className="size-4 animate-spin" /> Merender diagram…
        </div>
      )}
      {state === "error" && (
        <>
          <p className="mb-2 text-sm text-warning">Diagram gagal dirender — ditampilkan sebagai teks sumber.</p>
          <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-muted">{code}</pre>
        </>
      )}
      <div ref={ref} className={state === "ok" ? "overflow-x-auto" : "hidden"} />
    </figure>
  );
}
