import Link from "next/link";
import { ArrowLeft, ArrowRight, ChevronRight, Clock, Code2, FileText, Hash, Link2, Table2, Workflow } from "lucide-react";
import { groupLabels } from "@/config/site";
import type { DocRecord, DocSummary, TrackNav } from "@/types/content";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { trackStyle } from "@/components/layout/track-style";

export function Breadcrumb({ doc, track }: { doc: DocRecord; track: TrackNav }) {
  return (
    <nav aria-label="Breadcrumb" className="no-print mb-4 text-[13px] text-muted">
      <ol className="flex flex-wrap items-center gap-1">
        <li>
          <Link href="/" className="hover:text-fg">
            Beranda
          </Link>
        </li>
        <ChevronRight className="size-3.5" aria-hidden />
        <li>
          <Link href={`/${track.slug}`} className="hover:text-fg">
            {track.shortTitle}
          </Link>
        </li>
        <ChevronRight className="size-3.5" aria-hidden />
        <li>{groupLabels[doc.group]}</li>
        <ChevronRight className="size-3.5" aria-hidden />
        <li aria-current="page" className="max-w-[16rem] truncate text-fg">
          {doc.code ?? doc.title}
        </li>
      </ol>
    </nav>
  );
}

export function DocMeta({ doc, track }: { doc: DocRecord; track: TrackNav }) {
  const s = doc.stats;
  const style = trackStyle[doc.track];
  const items = [
    { icon: Clock, label: `${s.readingMinutes} menit baca` },
    { icon: FileText, label: `${s.words.toLocaleString("id-ID")} kata` },
    { icon: Hash, label: `${s.headings} heading` },
    s.tables ? { icon: Table2, label: `${s.tables} tabel` } : null,
    s.codeBlocks ? { icon: Code2, label: `${s.codeBlocks} code block` } : null,
    s.diagrams ? { icon: Workflow, label: `${s.diagrams} diagram` } : null,
  ].filter(Boolean) as { icon: typeof Clock; label: string }[];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        <Badge variant={style.badge}>
          <style.icon className="size-3" /> {track.shortTitle}
        </Badge>
        {doc.code && <Badge variant={style.badge}>{doc.code}</Badge>}
        {doc.edition && <Badge>Edisi {doc.edition}</Badge>}
        {!doc.edition && track.standard && doc.group !== "supporting" && <Badge>{track.standard}</Badge>}
        <Badge>{groupLabels[doc.group]}</Badge>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted">
        {items.map((i) => (
          <li key={i.label} className="flex items-center gap-1.5">
            <i.icon className="size-3.5" /> {i.label}
          </li>
        ))}
        <li className="flex items-center gap-1.5" title={`Sumber: ${doc.relPath}`}>
          <FileText className="size-3.5" /> <span className="font-mono text-xs">{doc.relPath}</span>
        </li>
        <li>Berkas diubah {formatDate(doc.mtimeMs)}</li>
      </ul>
    </div>
  );
}

export function PrevNext({ prev, next, track }: { prev?: DocSummary; next?: DocSummary; track: TrackNav }) {
  const card = "group flex min-w-0 flex-1 flex-col gap-1 rounded-xl border border-border p-4 transition-colors hover:border-border-strong hover:bg-surface";
  return (
    <nav aria-label="Artikel sebelum dan sesudah" className="no-print flex flex-col gap-3 sm:flex-row">
      {prev ? (
        <Link href={prev.href} className={card} rel="prev">
          <span className="flex items-center gap-1 text-xs text-muted">
            <ArrowLeft className="size-3.5 transition-transform group-hover:-translate-x-0.5" /> Sebelumnya
          </span>
          <span className="truncate text-sm font-medium">{prev.title}</span>
        </Link>
      ) : (
        <Link href={`/${track.slug}`} className={card}>
          <span className="flex items-center gap-1 text-xs text-muted">
            <ArrowLeft className="size-3.5" /> Learning path
          </span>
          <span className="truncate text-sm font-medium">{track.title}</span>
        </Link>
      )}
      {next ? (
        <Link href={next.href} className={cn(card, "sm:items-end sm:text-right")} rel="next">
          <span className="flex items-center gap-1 text-xs text-muted">
            Berikutnya <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
          </span>
          <span className="max-w-full truncate text-sm font-medium">{next.title}</span>
        </Link>
      ) : (
        <Link href={`/${track.slug}`} className={cn(card, "sm:items-end sm:text-right")}>
          <span className="flex items-center gap-1 text-xs text-muted">
            Selesai jalur ini <ArrowRight className="size-3.5" />
          </span>
          <span className="truncate text-sm font-medium">Kembali ke {track.shortTitle}</span>
        </Link>
      )}
    </nav>
  );
}

function RelatedList({ title, docs, testId }: { title: string; docs: DocSummary[]; testId?: string }) {
  if (!docs.length) return null;
  return (
    <div data-testid={testId}>
      <p className="mb-2 text-xs font-medium text-muted">{title}</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {docs.map((d) => {
          const st = trackStyle[d.track];
          return (
            <li key={d.id}>
              <Link href={d.href} className="flex items-start gap-2.5 rounded-lg border border-border p-3 text-sm transition-colors hover:border-border-strong hover:bg-surface">
                <st.icon className={cn("mt-0.5 size-4 shrink-0", st.text)} />
                <span className="min-w-0">
                  <span className="line-clamp-2 font-medium leading-snug">{d.title}</span>
                  <span className="text-xs text-muted">{d.stats.readingMinutes} menit baca</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function RelatedDocs({ outgoing, incoming, meta = [] }: { outgoing: DocSummary[]; incoming: DocSummary[]; meta?: DocSummary[] }) {
  if (!outgoing.length && !incoming.length && !meta.length) return null;
  return (
    <section aria-labelledby="related-heading" className="no-print space-y-4">
      <h2 id="related-heading" className="flex items-center gap-2 text-base font-semibold">
        <Link2 className="size-4 text-muted" /> Dokumentasi terkait
      </h2>
      <RelatedList title="Materi terkait lintas jalur (Web · Android · API · HTTP)" docs={meta} testId="related-meta" />
      <RelatedList title="Dirujuk oleh dokumen ini" docs={outgoing} />
      <RelatedList title="Dokumen yang merujuk ke sini" docs={incoming} />
    </section>
  );
}
