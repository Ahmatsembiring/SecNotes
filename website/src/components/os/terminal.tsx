"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Eraser, RotateCcw } from "lucide-react";
import { MAX_INPUT, type Shell } from "@/lib/os/sim/core";
import { Button } from "@/components/ui/button";

interface Line {
  id: number;
  prompt: string;
  input: string;
  out: string;
}

const TITLE = { bash: "Bash (Linux)", cmd: "Command Prompt", powershell: "PowerShell" } as const;

/**
 * Tampilan terminal. Output dirender sebagai teks biasa oleh React, dan input
 * hanya diteruskan ke parser simulator di memori.
 */
export function Terminal({ shell, onReset, onRun, docHref }: { shell: Shell; onReset: () => void; onRun?: (input: string, out: string) => void; docHref: (name: string) => string | undefined }) {
  const [log, setLog] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const [prompt, setPrompt] = useState(() => shell.prompt());
  const [cursor, setCursor] = useState<number | null>(null);
  const [doc, setDoc] = useState<{ name: string; href: string } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (box.current) box.current.scrollTop = box.current.scrollHeight;
  }, [log]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const before = shell.prompt();
    const r = shell.run(value);
    setLog((l) => (r.clear ? [] : [...l.slice(-80), { id: (l.at(-1)?.id ?? 0) + 1, prompt: before, input: value, out: r.out }]));
    const name = r.unknown ?? value.trim().replace(/^(sudo|man|help|get-help)\s+/i, "").split(/[\s|/]+/)[0]!;
    const href = docHref(name.toLowerCase());
    setDoc(href ? { name, href } : null);
    if (value.trim()) onRun?.(value.trim(), r.out);
    setPrompt(shell.prompt());
    setValue("");
    setCursor(null);
  };
  const recall = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
    e.preventDefault();
    const h = shell.history;
    const next = e.key === "ArrowUp" ? Math.max(0, (cursor ?? h.length) - 1) : Math.min(h.length, (cursor ?? h.length) + 1);
    setCursor(next);
    setValue(h[next] ?? "");
  };

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-border bg-[#0d1117] text-[#e6edf3]" data-testid="terminal">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-3 py-2">
          <p className="text-[13px] font-medium">
            {TITLE[shell.id]} <span className="ml-1 rounded bg-[#f2cc60] px-1.5 py-0.5 text-[11px] font-semibold text-[#1c1c1c]">SIMULASI</span>
          </p>
          <div className="flex gap-1">
            <Button variant="ghost" size="sm" className="text-[#c9d1d9] hover:bg-white/10 hover:text-white" onClick={() => setLog([])}><Eraser /> Bersihkan</Button>
            <Button variant="ghost" size="sm" className="text-[#c9d1d9] hover:bg-white/10 hover:text-white" onClick={onReset} data-testid="terminal-reset"><RotateCcw /> Ulangi</Button>
          </div>
        </div>
        <div ref={box} className="h-96 overflow-auto p-3 font-mono text-[13px] leading-relaxed" onClick={() => !window.getSelection()?.toString() && input.current?.focus()}>
          <div role="log" aria-label="Output terminal simulasi" data-testid="terminal-log">
            {!log.length && <p className="text-[#8b949e]">Ketik help untuk melihat command yang tersedia. Panah atas memanggil command sebelumnya.</p>}
            {log.map((l) => (
              <div key={l.id}>
                <p className="whitespace-pre-wrap break-words"><span className="text-[#7ee787]">{l.prompt}</span>{l.input}</p>
                {l.out && <pre className="overflow-x-auto whitespace-pre">{l.out}</pre>}
              </div>
            ))}
          </div>
          <form onSubmit={submit} className="flex items-baseline">
            <label htmlFor={`term-${shell.id}`} className="shrink-0 whitespace-pre text-[#7ee787]">{prompt}</label>
            <input
              id={`term-${shell.id}`}
              ref={input}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              onKeyDown={recall}
              maxLength={MAX_INPUT}
              autoCapitalize="off"
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              className="min-w-24 flex-1 bg-transparent caret-[#7ee787] outline-none"
              data-testid="terminal-input"
            />
          </form>
        </div>
      </div>
      <p className="mt-2 text-[13px] text-muted">
        Simulasi pembelajaran, bukan terminal sistem operasi asli. Semua berjalan di memori browser dengan command terbatas dan data sintetis.
        {doc && <> Dokumentasi: <Link href={doc.href} className="font-mono text-link hover:underline" data-testid="terminal-doc">{doc.name}</Link>.</>}
      </p>
    </div>
  );
}
