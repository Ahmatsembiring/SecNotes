"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";

export const LEVEL_LABEL: Record<string, string> = { beginner: "Beginner", fundamental: "Fundamental", intermediate: "Intermediate", advanced: "Advanced", expert: "Expert" };

/** Cocok bila setiap kata pencarian ada di teks (tidak peduli huruf besar/kecil). */
export function matches(query: string, hay: string): boolean {
  const h = hay.toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every((w) => h.includes(w));
}

export function SearchBox({ value, onChange, label, placeholder, testId }: { value: string; onChange: (v: string) => void; label: string; placeholder: string; testId: string }) {
  return (
    <label className="relative block min-w-0 flex-1">
      <span className="sr-only">{label}</span>
      <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
      <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="pl-9" data-testid={testId} />
    </label>
  );
}

export function Pills<T extends string>({ label, options, value, onChange }: { label: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn("h-8 rounded-lg border px-3 text-[13px] font-medium transition-colors", value === o.value ? "border-track-os bg-track-os-soft text-track-os" : "border-border text-muted hover:bg-surface-2 hover:text-fg")}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export const selectCls = "h-9 rounded-lg border border-border bg-surface px-2 text-sm focus-visible:outline-2 focus-visible:outline-ring";
