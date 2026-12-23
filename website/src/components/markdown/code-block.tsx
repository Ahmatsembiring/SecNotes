"use client";

import { useState } from "react";
import { Check, Copy, ListOrdered, WrapText } from "lucide-react";
import { cn } from "@/lib/utils";
import { usePrefs } from "@/hooks/use-learning";
import { Tooltip } from "@/components/ui/tooltip";

const LANG_LABEL: Record<string, string> = {
  bash: "Bash", sh: "Shell", javascript: "JavaScript", js: "JavaScript", typescript: "TypeScript", kotlin: "Kotlin", java: "Java", swift: "Swift",
  xml: "XML", html: "HTML", json: "JSON", yaml: "YAML", groovy: "Groovy", http: "HTTP", php: "PHP", python: "Python", sql: "SQL",
  csharp: "C#", nginx: "Nginx", text: "Teks",
};

/**
 * Code block statis (hasil Shiki di server). Kode TIDAK pernah dieksekusi —
 * hanya ditampilkan; tombol salin memakai clipboard API.
 */
export function CodeBlock({ lang, code, children }: { lang: string; code: string; children?: React.ReactNode }) {
  const [prefs] = usePrefs();
  const [wrap, setWrap] = useState<boolean | null>(null);
  const [lines, setLines] = useState<boolean | null>(null);
  const [copied, setCopied] = useState(false);
  const isWrap = wrap ?? prefs.codeWrap;
  const isLines = lines ?? prefs.lineNumbers;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard ditolak */
    }
  };

  const btn = "flex size-7 items-center justify-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-fg aria-pressed:text-primary";
  return (
    <div
      className="code-block overflow-hidden rounded-xl border border-border bg-[var(--code-bg)]"
      data-wrap={isWrap}
      data-line-numbers={isLines}
    >
      <div className="no-print flex h-9 items-center justify-between border-b border-border bg-bg-2/60 pl-3.5 pr-1.5">
        <span className="font-mono text-[11px] font-medium tracking-wide text-muted">{LANG_LABEL[lang] ?? (lang || "Teks")}</span>
        <div className="flex items-center gap-0.5">
          <Tooltip content={isLines ? "Sembunyikan nomor baris" : "Tampilkan nomor baris"}>
            <button type="button" className={btn} aria-pressed={isLines} onClick={() => setLines(!isLines)} aria-label="Nomor baris">
              <ListOrdered className="size-3.5" />
            </button>
          </Tooltip>
          <Tooltip content={isWrap ? "Matikan word wrap" : "Aktifkan word wrap"}>
            <button type="button" className={btn} aria-pressed={isWrap} onClick={() => setWrap(!isWrap)} aria-label="Word wrap">
              <WrapText className="size-3.5" />
            </button>
          </Tooltip>
          <Tooltip content={copied ? "Tersalin" : "Salin kode"}>
            <button type="button" className={cn(btn, copied && "text-success")} onClick={copy} aria-label="Salin kode">
              {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
            </button>
          </Tooltip>
        </div>
      </div>
      <pre className="thin-scroll" tabIndex={0}>
        {children}
      </pre>
    </div>
  );
}
