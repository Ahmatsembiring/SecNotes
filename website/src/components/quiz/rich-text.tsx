import { Fragment } from "react";
import { cn } from "@/lib/utils";

/**
 * Renderer teks sederhana untuk soal kuis & kamus: paragraf (dipisah baris
 * kosong), `inline code`, dan **tebal**. Tidak pernah merender HTML mentah —
 * semua teks di-escape oleh React.
 */
export function InlineText({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p.startsWith("`") && p.endsWith("`") && p.length > 2)
          return (
            <code key={i} className="rounded bg-[var(--inline-code-bg)] px-1 py-0.5 font-mono text-[0.88em]">
              {p.slice(1, -1)}
            </code>
          );
        if (p.startsWith("**") && p.endsWith("**") && p.length > 4)
          return (
            <strong key={i} className="font-semibold">
              {p.slice(2, -2)}
            </strong>
          );
        return <Fragment key={i}>{p}</Fragment>;
      })}
    </>
  );
}

export function RichText({ text, className }: { text: string; className?: string }) {
  const paragraphs = text.trim().split(/\n\s*\n/);
  return (
    <div className={cn("space-y-2", className)}>
      {paragraphs.map((para, i) => {
        const lines = para.split("\n");
        const isList = lines.every((l) => /^\s*[-*]\s+/.test(l));
        if (isList)
          return (
            <ul key={i} className="list-disc space-y-1 pl-5">
              {lines.map((l, j) => (
                <li key={j}>
                  <InlineText text={l.replace(/^\s*[-*]\s+/, "")} />
                </li>
              ))}
            </ul>
          );
        return (
          <p key={i}>
            <InlineText text={lines.join(" ")} />
          </p>
        );
      })}
    </div>
  );
}

/** Blok kode statis (tanpa eksekusi) untuk contoh pesan HTTP di kuis & kamus. */
export function StaticCode({ code, label }: { code: string; label?: string }) {
  return (
    <figure className="overflow-hidden rounded-lg border border-border bg-[var(--code-bg)]">
      {label && <figcaption className="border-b border-border px-3 py-1.5 text-[11px] font-medium uppercase tracking-wider text-muted">{label}</figcaption>}
      <pre className="thin-scroll overflow-x-auto px-3 py-2.5 font-mono text-[12.5px] leading-relaxed">
        <code>{code.replace(/\n$/, "")}</code>
      </pre>
    </figure>
  );
}
