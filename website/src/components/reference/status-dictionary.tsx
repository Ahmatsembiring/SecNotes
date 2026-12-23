"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, Info, Lightbulb, MonitorSmartphone, Search, SearchX, Scale } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RegistryEntry, StatusEntry } from "@/lib/reference-shared";
import { STATUS_CLASS_LABEL } from "@/lib/reference-shared";
import { useQueryParam } from "@/hooks/use-query-param";
import { Input } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { StaticCode, InlineText } from "@/components/quiz/rich-text";
import { ChipGroup, SpecLinks } from "./chips";

type ClassFilter = "all" | "1xx" | "2xx" | "3xx" | "4xx" | "5xx";
type Scope = "fokus" | "registry";

const CLASS_TONE: Record<string, string> = {
  "1xx": "text-muted",
  "2xx": "text-success",
  "3xx": "text-link",
  "4xx": "text-warning",
  "5xx": "text-danger",
};

function matches(q: string, code: number, name: string, extra: string) {
  if (!q) return true;
  if (/^\d{1,3}$/.test(q)) return String(code).startsWith(q);
  if (/^\dxx$/i.test(q)) return String(code)[0] === q[0];
  const hay = `${code} ${name} ${extra}`.toLowerCase();
  return q
    .toLowerCase()
    .split(/\s+/)
    .every((w) => hay.includes(w));
}

export function StatusDictionary({ statuses, registry }: { statuses: StatusEntry[]; registry: RegistryEntry[] }) {
  const [query, setQuery] = useState("");
  const [cls, setCls] = useState<ClassFilter>("all");
  const [scope, setScope] = useState<Scope>("fokus");
  const [codeParam, setCodeParam] = useQueryParam("code");
  const detailRef = useRef<HTMLDivElement>(null);

  const byCode = useMemo(() => new Map(statuses.map((s) => [s.code, s])), [statuses]);
  const regByCode = useMemo(() => new Map(registry.map((r) => [r.code, r])), [registry]);
  const selectedCode = codeParam && /^\d{3}$/.test(codeParam) ? Number(codeParam) : null;
  const selected = selectedCode !== null ? byCode.get(selectedCode) : undefined;
  const selectedReg = selectedCode !== null && !selected ? regByCode.get(selectedCode) : undefined;

  const q = query.trim();
  const list = useMemo(() => {
    const base =
      scope === "fokus"
        ? statuses.map((s) => ({ code: s.code, name: s.name, cls: s.cls, focused: true, extra: s.description + " " + s.analogy }))
        : registry.map((r) => ({ code: r.code, name: r.name, cls: r.cls, focused: r.focused, extra: r.summary }));
    return base.filter((e) => (cls === "all" || e.cls === cls) && matches(q, e.code, e.name, e.extra));
  }, [scope, statuses, registry, cls, q]);

  const classCounts = useMemo(() => {
    const src = scope === "fokus" ? statuses : registry;
    const c: Record<string, number> = {};
    for (const e of src) c[e.cls] = (c[e.cls] ?? 0) + 1;
    return c;
  }, [scope, statuses, registry]);

  const select = (code: number) => {
    setCodeParam(String(code));
    if (window.matchMedia("(max-width: 1023px)").matches) requestAnimationFrame(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-3">
        <label className="relative block">
          <span className="sr-only">Cari status code</span>
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nomor atau nama, mis. 403 / forbidden"
            className="pl-9"
            data-testid="status-search"
            inputMode="search"
          />
        </label>
        <ChipGroup
          label="Cakupan"
          value={scope}
          onChange={setScope}
          testId="status-scope"
          options={[
            { id: "fokus", label: "Kode fokus", count: statuses.length },
            { id: "registry", label: "Seluruh registry IANA", count: registry.length },
          ]}
        />
        <ChipGroup
          label="Kelas status"
          value={cls}
          onChange={setCls}
          testId="status-class-filter"
          options={[
            { id: "all", label: "Semua" },
            ...(["1xx", "2xx", "3xx", "4xx", "5xx"] as const).map((c) => ({ id: c, label: c, count: classCounts[c] ?? 0 })),
          ]}
        />
        {list.length === 0 ? (
          <EmptyState icon={SearchX} title="Tidak ada status code yang cocok" description="Coba nomor (mis. 40), nama (mis. conflict), atau ubah filter kelas/cakupan." />
        ) : (
          <ul className="max-h-[32rem] space-y-1 overflow-y-auto rounded-xl border border-border bg-surface p-1.5 lg:max-h-[calc(100vh-16rem)]" data-testid="status-list">
            {list.map((e) => (
              <li key={e.code}>
                <button
                  type="button"
                  onClick={() => select(e.code)}
                  data-testid="status-item"
                  data-code={e.code}
                  aria-current={selectedCode === e.code ? "true" : undefined}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left text-sm transition-colors",
                    selectedCode === e.code ? "bg-track-http-soft" : "hover:bg-surface-2",
                  )}
                >
                  <span className={cn("w-10 shrink-0 font-mono font-semibold tabular-nums", CLASS_TONE[e.cls])}>{e.code}</span>
                  <span className="min-w-0 flex-1 truncate">{e.name}</span>
                  {scope === "registry" && e.focused && <span className="shrink-0 rounded bg-track-http-soft px-1.5 py-0.5 text-[10px] font-semibold text-track-http">artikel</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div ref={detailRef} className="min-w-0 scroll-mt-20">
        {selected ? (
          <StatusDetail entry={selected} onSelect={select} known={byCode} registry={regByCode} />
        ) : selectedReg ? (
          <RegistryDetail entry={selectedReg} />
        ) : (
          <div className="rounded-2xl border border-border bg-surface p-6 text-[14.5px] leading-relaxed" data-testid="status-intro">
            <p className="mb-2 flex items-center gap-2 font-semibold">
              <Info className="size-4 text-track-http" /> Cara memakai kamus
            </p>
            <p className="text-muted">
              Pilih status code di daftar atau ketik nomornya. Setiap entri menampilkan definisi resmi, makna sederhana, analogi, contoh response statis, perbandingan dengan kode yang sering
              tertukar, cara client menanganinya, serta tautan ke RFC.
            </p>
            <p className="mt-3 rounded-lg border border-warning/40 bg-warning/[0.07] p-3 text-[13.5px]">
              <strong>Penting:</strong> status code hanyalah ringkasan hasil pemrosesan menurut server. Status code saja <strong>tidak dapat</strong> dipakai untuk menyimpulkan ada atau
              tidaknya kerentanan — keputusan keamanan selalu memerlukan pemahaman logika otorisasi, data yang dikembalikan, dan konteks bisnisnya.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

function Section({ icon: Icon, title, children }: { icon: React.ComponentType<{ className?: string }>; title: string; children: React.ReactNode }) {
  return (
    <section className="border-t border-border pt-4">
      <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold">
        <Icon className="size-4 text-track-http" /> {title}
      </h3>
      {children}
    </section>
  );
}

function StatusDetail({
  entry,
  onSelect,
  known,
  registry,
}: {
  entry: StatusEntry;
  onSelect: (c: number) => void;
  known: Map<number, StatusEntry>;
  registry: Map<number, RegistryEntry>;
}) {
  const nameOf = (code: number) => known.get(code)?.name ?? registry.get(code)?.name;
  return (
    <article className="space-y-4 rounded-2xl border border-border bg-surface p-5 sm:p-6" data-testid="status-detail" data-code={entry.code} aria-live="polite">
      <header>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          Kelas {entry.cls} · {STATUS_CLASS_LABEL[entry.cls]}
        </p>
        <h2 className="mt-1 flex flex-wrap items-baseline gap-x-3 text-2xl font-semibold tracking-tight">
          <span className={cn("font-mono", CLASS_TONE[entry.cls])}>{entry.code}</span> {entry.name}
        </h2>
      </header>
      <p className="text-[14.5px] leading-relaxed">
        <InlineText text={entry.description} />
      </p>
      <Section icon={Lightbulb} title="Analogi">
        <p className="text-[14px] leading-relaxed text-muted">
          <InlineText text={entry.analogy} />
        </p>
      </Section>
      {entry.example && (
        <Section icon={ArrowRight} title="Contoh response (statis, fiktif)">
          <StaticCode code={entry.example} label="HTTP" />
        </Section>
      )}
      {entry.compare.length > 0 && (
        <Section icon={Scale} title="Perbedaan dengan kode yang sering tertukar">
          <ul className="space-y-2" data-testid="status-compare">
            {entry.compare.map((c) => (
              <li key={c.code} className="rounded-lg border border-border p-3 text-[13.5px] leading-relaxed">
                {nameOf(c.code) ? (
                  <button type="button" onClick={() => onSelect(c.code)} className="mr-2 font-mono font-semibold text-link hover:underline">
                    {c.code} {nameOf(c.code)}
                  </button>
                ) : (
                  <span className="mr-2 font-mono font-semibold">{c.code}</span>
                )}
                <span className="text-muted">
                  <InlineText text={c.note} />
                </span>
              </li>
            ))}
          </ul>
        </Section>
      )}
      <Section icon={MonitorSmartphone} title="Penanganan di sisi client (website & Android)">
        <p className="text-[14px] leading-relaxed text-muted">
          <InlineText text={entry.client} />
        </p>
      </Section>
      <Section icon={Info} title="Referensi resmi">
        <SpecLinks spec={entry.spec} />
      </Section>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
        <p className="text-xs text-muted">Status code tidak cukup untuk menyimpulkan kerentanan.</p>
        <Link href={entry.href} className="inline-flex items-center gap-1.5 rounded-lg border border-track-http/40 bg-track-http-soft px-3 py-2 text-sm font-medium text-track-http hover:border-track-http" data-testid="status-open-article">
          Baca artikel lengkap <ArrowRight className="size-4" />
        </Link>
      </div>
    </article>
  );
}

function RegistryDetail({ entry }: { entry: RegistryEntry }) {
  return (
    <article className="space-y-3 rounded-2xl border border-border bg-surface p-5 sm:p-6" data-testid="status-detail" data-code={entry.code}>
      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
        Kelas {entry.cls} · {STATUS_CLASS_LABEL[entry.cls]} · entri registry
      </p>
      <h2 className="flex flex-wrap items-baseline gap-x-3 text-2xl font-semibold tracking-tight">
        <span className={cn("font-mono", CLASS_TONE[entry.cls])}>{entry.code}</span> {entry.name}
      </h2>
      <p className="text-[14.5px] leading-relaxed">
        <InlineText text={entry.summary} />
      </p>
      <p className="text-[13px] text-muted">
        Didefinisikan di: <span className="font-mono">{entry.spec}</span>
      </p>
      <p className="text-[13px] text-muted">
        Kode ini tidak termasuk kode fokus sehingga dibahas ringkas di halaman kelasnya.{" "}
        <Link href={entry.href} className="text-link hover:underline">
          Buka penjelasan kelas {entry.cls}
        </Link>
        .
      </p>
    </article>
  );
}
