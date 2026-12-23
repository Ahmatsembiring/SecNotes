"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, Search, SearchX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GlossaryTerm } from "@/lib/reference-shared";
import { useQueryParam } from "@/hooks/use-query-param";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineText } from "@/components/quiz/rich-text";

function initial(term: string) {
  const c = term.trim()[0]?.toUpperCase() ?? "#";
  return /[A-Z]/.test(c) ? c : "#";
}

export function GlossaryClient({ terms }: { terms: GlossaryTerm[] }) {
  const [query, setQuery] = useState("");
  const [openParam, setOpenParam] = useQueryParam("istilah");
  const [letter, setLetter] = useState<string | null>(null);

  const lookup = useMemo(() => {
    const m = new Map<string, GlossaryTerm>();
    for (const t of terms) {
      m.set(t.term.toLowerCase(), t);
      for (const a of t.aliases) m.set(a.toLowerCase(), t);
    }
    return m;
  }, [terms]);

  const letters = useMemo(() => [...new Set(terms.map((t) => initial(t.term)))].sort(), [terms]);
  const list = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return terms.filter((t) => {
      if (letter && initial(t.term) !== letter) return false;
      if (!words.length) return true;
      const hay = `${t.term} ${t.aliases.join(" ")} ${t.summary}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [terms, query, letter]);

  const open = (id: string | null) => {
    if (id && !list.some((t) => t.id === id)) {
      setQuery("");
      setLetter(null);
    }
    setOpenParam(id);
    if (id) requestAnimationFrame(() => document.getElementById(`istilah-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
  };

  return (
    <div className="space-y-4">
      <label className="relative block max-w-xl">
        <span className="sr-only">Cari istilah</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <Input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setLetter(null);
          }}
          placeholder="Cari istilah, mis. idempotency / origin / token"
          className="pl-9"
          data-testid="glossary-search"
        />
      </label>
      <nav aria-label="Indeks huruf" className="flex flex-wrap gap-1">
        <button
          type="button"
          onClick={() => setLetter(null)}
          className={cn("h-7 rounded-md border px-2 text-xs font-medium", letter === null ? "border-track-http bg-track-http-soft" : "border-border text-muted hover:bg-surface-2")}
        >
          Semua
        </button>
        {letters.map((l) => (
          <button
            key={l}
            type="button"
            onClick={() => setLetter(letter === l ? null : l)}
            aria-pressed={letter === l}
            className={cn("size-7 rounded-md border text-xs font-semibold", letter === l ? "border-track-http bg-track-http-soft" : "border-border text-muted hover:bg-surface-2")}
          >
            {l}
          </button>
        ))}
      </nav>
      <p className="text-sm text-muted" aria-live="polite">
        {list.length} dari {terms.length} istilah
      </p>
      {list.length === 0 ? (
        <EmptyState icon={SearchX} title="Istilah tidak ditemukan" description="Coba kata kunci lain atau hapus filter huruf." />
      ) : (
        <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface" data-testid="glossary-list">
          {list.map((t) => {
            const isOpen = openParam === t.id;
            return (
              <li key={t.id} id={`istilah-${t.id}`} className="scroll-mt-24" data-testid="glossary-item" data-term={t.id}>
                <button
                  type="button"
                  onClick={() => open(isOpen ? null : t.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start gap-3 px-4 py-3 text-left hover:bg-surface-2"
                  data-testid="glossary-toggle"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">{t.term}</span>
                    {t.aliases.length > 0 && <span className="block text-xs text-muted">juga: {t.aliases.join(", ")}</span>}
                    {!isOpen && (
                      <span className="mt-0.5 line-clamp-2 block text-[13.5px] text-muted">
                        <InlineText text={t.summary} />
                      </span>
                    )}
                  </span>
                  <ChevronDown className={cn("mt-1 size-4 shrink-0 text-muted transition-transform", isOpen && "rotate-180")} />
                </button>
                {isOpen && (
                  <div className="space-y-3 px-4 pb-4" data-testid="glossary-detail">
                    <dl className="space-y-3">
                      {t.fields.map((f) => (
                        <div key={f.label}>
                          <dt className="text-xs font-semibold uppercase tracking-wider text-track-http">{f.label}</dt>
                          <dd className="mt-0.5 text-[14px] leading-relaxed">
                            {/^terkait$/i.test(f.label) ? <Related text={f.text} lookup={lookup} onOpen={open} /> : <InlineText text={f.text} />}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    {t.links.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-track-http">Materi lengkap</p>
                        <ul className="mt-1 flex flex-wrap gap-1.5">
                          {t.links.map((l) => (
                            <li key={l.href}>
                              <Link href={l.href} className="inline-block rounded border border-border px-1.5 py-0.5 text-[13px] text-link hover:border-border-strong" data-testid="glossary-link">
                                {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <Link href={t.href} className="inline-flex items-center gap-1 text-sm text-track-http hover:underline">
                      Lihat di halaman glosarium <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Related({ text, lookup, onOpen }: { text: string; lookup: Map<string, GlossaryTerm>; onOpen: (id: string) => void }) {
  const items = text
    .split(/[,;]/)
    .map((s) => s.replace(/`/g, "").trim().replace(/\.$/, "").trim())
    .filter(Boolean);
  return (
    <span className="flex flex-wrap gap-1.5">
      {items.map((it) => {
        const t = lookup.get(it.toLowerCase());
        return t ? (
          <button key={it} type="button" onClick={() => onOpen(t.id)} className="rounded border border-border px-1.5 py-0.5 text-[13px] text-link hover:border-border-strong" data-testid="glossary-related">
            {it}
          </button>
        ) : (
          <span key={it} className="rounded border border-dashed border-border px-1.5 py-0.5 text-[13px] text-muted">
            {it}
          </span>
        );
      })}
    </span>
  );
}
