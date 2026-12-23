"use client";

import { cn } from "@/lib/utils";

export interface ChipOption<T extends string> {
  id: T;
  label: string;
  count?: number;
}

/** Grup tombol radio berbentuk chip (dipakai filter kamus). */
export function ChipGroup<T extends string>({
  label,
  value,
  options,
  onChange,
  testId,
}: {
  label: string;
  value: T;
  options: ChipOption<T>[];
  onChange: (v: T) => void;
  testId?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1.5" data-testid={testId}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          data-value={o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
            value === o.id ? "border-track-http bg-track-http-soft text-fg" : "border-border text-muted hover:bg-surface-2 hover:text-fg",
          )}
        >
          {o.label}
          {o.count !== undefined && <span className="ml-1 tabular-nums opacity-70">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function SpecLinks({ spec }: { spec: { label: string; url: string }[] }) {
  return (
    <ul className="space-y-1 text-[13px]">
      {spec.map((s) => (
        <li key={s.url}>
          <a href={s.url} target="_blank" rel="noreferrer noopener" className="text-link hover:underline">
            {s.label}
          </a>
        </li>
      ))}
    </ul>
  );
}
