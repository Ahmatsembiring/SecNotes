import { AlertOctagon, AlertTriangle, BookMarked, BookOpenText, Info, Lightbulb, MessageSquareWarning, StickyNote, type LucideIcon } from "lucide-react";
import type { CalloutType } from "@/types/content";
import { cn } from "@/lib/utils";

const STYLES: Record<CalloutType, { icon: LucideIcon; label: string; cls: string; iconCls: string }> = {
  note: { icon: StickyNote, label: "Catatan", cls: "border-primary/45 bg-primary/[0.06]", iconCls: "text-primary" },
  info: { icon: Info, label: "Informasi", cls: "border-primary/45 bg-primary/[0.06]", iconCls: "text-primary" },
  important: { icon: MessageSquareWarning, label: "Penting", cls: "border-secondary/50 bg-secondary/[0.07]", iconCls: "text-secondary" },
  warning: { icon: AlertTriangle, label: "Peringatan", cls: "border-warning/50 bg-warning/[0.07]", iconCls: "text-warning" },
  caution: { icon: AlertOctagon, label: "Hati-hati", cls: "border-danger/50 bg-danger/[0.06]", iconCls: "text-danger" },
  tip: { icon: Lightbulb, label: "Tip", cls: "border-success/50 bg-success/[0.06]", iconCls: "text-success" },
  definition: { icon: BookOpenText, label: "Definisi", cls: "border-track-general/45 bg-track-general-soft", iconCls: "text-track-general" },
  reference: { icon: BookMarked, label: "Referensi", cls: "border-border-strong bg-surface", iconCls: "text-muted" },
};

export function Blockquote({ children, ...props }: React.BlockquoteHTMLAttributes<HTMLQuoteElement> & { "data-callout"?: string; "data-callout-label"?: string }) {
  const type = props["data-callout"] as CalloutType | undefined;
  if (!type || !STYLES[type]) return <blockquote>{children}</blockquote>;
  const s = STYLES[type];
  const Icon = s.icon;
  return (
    <blockquote
      data-callout={type}
      role="note"
      aria-label={props["data-callout-label"] ?? s.label}
      className={cn("flex gap-3 rounded-lg border-l-[3px] px-4 py-3 text-[0.95em]", s.cls)}
    >
      <Icon className={cn("mt-[0.3em] size-[1.05em] shrink-0", s.iconCls)} aria-hidden />
      <div className="min-w-0 flex-1 [&>*+*]:mt-3">{children}</div>
    </blockquote>
  );
}

/** Paragraf berlabel (mis. **Catatan kejujuran**) di dalam blockquote. */
export function Paragraph({ children, ...props }: React.HTMLAttributes<HTMLParagraphElement> & { "data-callout"?: string; "data-callout-label"?: string }) {
  const type = props["data-callout"] as CalloutType | undefined;
  if (!type || !STYLES[type]) return <p>{children}</p>;
  const s = STYLES[type];
  const Icon = s.icon;
  return (
    <p data-callout={type} className={cn("!mt-3 flex gap-2.5 rounded-md border-l-[3px] px-3 py-2 text-fg", s.cls)}>
      <Icon className={cn("mt-[0.35em] size-[0.95em] shrink-0", s.iconCls)} aria-label={props["data-callout-label"] ?? s.label} />
      <span className="min-w-0">{children}</span>
    </p>
  );
}
