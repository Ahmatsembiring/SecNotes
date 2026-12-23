import Link from "next/link";
import { BookMarked, ExternalLink, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { KIND_LABEL, LIFECYCLE_LABEL, relevanceClass, type HeaderEntry, type StatusEntry } from "@/lib/reference-shared";
import { Badge } from "@/components/ui/badge";

function Specs({ spec }: { spec: { label: string; url: string }[] }) {
  return (
    <span className="flex flex-wrap gap-x-3 gap-y-1">
      {spec.map((s) => (
        <a key={s.url} href={s.url} target="_blank" rel="noreferrer noopener" className="inline-flex items-center gap-1 text-link hover:underline">
          {s.label} <ExternalLink className="size-3" />
        </a>
      ))}
    </span>
  );
}

/** Kartu ringkas di atas artikel status code / header (data dari frontmatter). */
export function ReferenceCard({ status, header }: { status?: StatusEntry; header?: HeaderEntry }) {
  if (!status && !header) return null;
  return (
    <aside className="no-print mb-8 rounded-xl border border-track-http/40 bg-track-http-soft p-4 text-[13.5px]" aria-label="Kartu referensi" data-testid="reference-card">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 font-semibold text-track-http">
          <BookMarked className="size-4" /> Kartu referensi
        </p>
        <Link
          href={status ? `/http-reference/status-codes?code=${status.code}` : `/http-reference/headers?q=${encodeURIComponent(header!.name)}`}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-track-http hover:bg-track-http-soft"
        >
          <Search className="size-3.5" /> Buka di {status ? "Status Code Dictionary" : "Header Dictionary"}
        </Link>
      </div>
      <dl className="grid gap-x-4 gap-y-1.5 sm:grid-cols-[9rem_minmax(0,1fr)]">
        {status && (
          <>
            <dt className="text-muted">Status</dt>
            <dd className="font-mono font-semibold">
              {status.code} {status.name} <Badge variant="http" className="ml-1 font-sans">Kelas {status.cls}</Badge>
            </dd>
            <dt className="text-muted">Spesifikasi</dt>
            <dd>
              <Specs spec={status.spec} />
            </dd>
            {status.compare.length > 0 && (
              <>
                <dt className="text-muted">Bandingkan dengan</dt>
                <dd className="flex flex-wrap gap-1.5">
                  {status.compare.map((c) =>
                    c.href ? (
                      <Link key={c.code} href={c.href} className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-xs hover:border-border-strong">
                        {c.code}
                      </Link>
                    ) : (
                      <span key={c.code} className="rounded border border-border px-1.5 py-0.5 font-mono text-xs">
                        {c.code}
                      </span>
                    ),
                  )}
                </dd>
              </>
            )}
          </>
        )}
        {header && (
          <>
            <dt className="text-muted">Header</dt>
            <dd className="font-mono font-semibold">{header.name}</dd>
            <dt className="text-muted">Kategori</dt>
            <dd className="flex flex-wrap gap-1">
              {header.kinds.map((k) => (
                <Badge key={k} variant="http">
                  {KIND_LABEL[k]}
                </Badge>
              ))}
            </dd>
            <dt className="text-muted">Contoh</dt>
            <dd className="min-w-0">
              <code className="block overflow-x-auto whitespace-pre rounded bg-surface px-2 py-1 font-mono text-xs">{header.example}</code>
            </dd>
            <dt className="text-muted">Relevansi</dt>
            <dd className="flex flex-wrap gap-1.5">
              {(
                [
                  ["Website", header.relevance.web],
                  ["Android native", header.relevance.android],
                  ["WebView", header.relevance.webview],
                ] as const
              ).map(([label, level]) => (
                <span key={label} className={cn("rounded px-1.5 py-0.5 text-xs font-medium", relevanceClass[level])}>
                  {label}: {level}
                </span>
              ))}
            </dd>
            <dt className="text-muted">Status</dt>
            <dd>{LIFECYCLE_LABEL[header.lifecycle]}</dd>
            <dt className="text-muted">Spesifikasi</dt>
            <dd>
              <Specs spec={header.spec} />
            </dd>
          </>
        )}
      </dl>
    </aside>
  );
}
