"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Search, SearchX } from "lucide-react";
import { cn } from "@/lib/utils";
import { HEADER_KINDS, KIND_LABEL, LIFECYCLE_LABEL, relevanceClass, type HeaderEntry, type HeaderKind } from "@/lib/reference-shared";
import { useQueryParam } from "@/hooks/use-query-param";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineText } from "@/components/quiz/rich-text";
import { ChipGroup } from "./chips";

type KindFilter = "all" | HeaderKind;
type Platform = "all" | "web" | "android" | "webview";

const PLATFORM_LABEL: Record<Exclude<Platform, "all">, string> = { web: "Website", android: "Android native", webview: "WebView" };

export function HeaderDictionary({ headers }: { headers: HeaderEntry[] }) {
  const [qParam, setQParam] = useQueryParam("q");
  const [kParam, setKParam] = useQueryParam("kategori");
  const [platform, setPlatform] = useState<Platform>("all");
  const query = qParam ?? "";
  const kind: KindFilter = kParam && (HEADER_KINDS as readonly string[]).includes(kParam) ? (kParam as HeaderKind) : "all";

  const counts = useMemo(() => {
    const c: Partial<Record<HeaderKind, number>> = {};
    for (const h of headers) for (const k of h.kinds) c[k] = (c[k] ?? 0) + 1;
    return c;
  }, [headers]);

  const list = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return headers.filter((h) => {
      if (kind !== "all" && !h.kinds.includes(kind)) return false;
      if (platform !== "all" && h.relevance[platform] !== "tinggi") return false;
      if (!words.length) return true;
      const hay = `${h.name} ${h.description} ${h.example} ${h.kinds.map((k) => KIND_LABEL[k]).join(" ")}`.toLowerCase();
      return words.every((w) => hay.includes(w));
    });
  }, [headers, query, kind, platform]);

  return (
    <div className="space-y-4">
      <label className="relative block max-w-xl">
        <span className="sr-only">Cari header</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
        <Input value={query} onChange={(e) => setQParam(e.target.value)} placeholder="Cari nama atau fungsi, mis. cache / origin / cookie" className="pl-9" data-testid="header-search" />
      </label>
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Kategori</p>
        <ChipGroup
          label="Kategori header"
          value={kind}
          onChange={(v) => setKParam(v === "all" ? null : v)}
          testId="header-kind-filter"
          options={[{ id: "all", label: "Semua", count: headers.length }, ...HEADER_KINDS.map((k) => ({ id: k, label: KIND_LABEL[k], count: counts[k] ?? 0 }))]}
        />
      </div>
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">Relevansi tinggi untuk</p>
        <ChipGroup
          label="Relevansi platform"
          value={platform}
          onChange={setPlatform}
          testId="header-platform-filter"
          options={[
            { id: "all", label: "Semua platform" },
            { id: "web", label: "Website (browser)" },
            { id: "android", label: "Android native" },
            { id: "webview", label: "Android WebView" },
          ]}
        />
      </div>
      <p className="text-sm text-muted" aria-live="polite" data-testid="header-count">
        {list.length} dari {headers.length} header
      </p>
      {list.length === 0 ? (
        <EmptyState icon={SearchX} title="Tidak ada header yang cocok" description="Ubah kata kunci atau filter kategori/platform." />
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" data-testid="header-list">
          {list.map((h) => (
            <li key={h.name} className="flex min-w-0 flex-col rounded-xl border border-border bg-surface p-4" data-testid="header-item" data-header={h.name}>
              <div className="mb-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                <h2 className="font-mono text-[15px] font-semibold">{h.name}</h2>
                {h.lifecycle !== "standard" && (
                  <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase", h.lifecycle === "deprecated" ? "bg-danger/12 text-danger" : "bg-warning/12 text-warning")}>
                    {LIFECYCLE_LABEL[h.lifecycle]}
                  </span>
                )}
              </div>
              <div className="mb-2 flex flex-wrap gap-1">
                {h.kinds.map((k) => (
                  <span key={k} className="rounded bg-track-http-soft px-1.5 py-0.5 text-[11px] font-medium text-track-http">
                    {KIND_LABEL[k]}
                  </span>
                ))}
              </div>
              <p className="mb-3 text-[13.5px] leading-relaxed text-muted">
                <InlineText text={h.description} />
              </p>
              <code className="mb-3 block overflow-x-auto whitespace-pre rounded-md bg-surface-2 px-2.5 py-1.5 font-mono text-xs">{h.example}</code>
              <div className="mb-3 flex flex-wrap gap-1.5">
                {(Object.keys(PLATFORM_LABEL) as (keyof typeof PLATFORM_LABEL)[]).map((p) => (
                  <span key={p} className={cn("rounded px-1.5 py-0.5 text-[11px] font-medium", relevanceClass[h.relevance[p]])}>
                    {PLATFORM_LABEL[p]}: {h.relevance[p]}
                  </span>
                ))}
              </div>
              <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <span className="truncate text-[11px] text-muted">{h.spec.map((s) => s.label).join(" · ")}</span>
                <Link href={h.href} className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-track-http hover:underline">
                  Detail <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
