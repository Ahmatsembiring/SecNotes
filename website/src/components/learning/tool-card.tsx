import Link from "next/link";
import { ArrowRight, BookA, Hash, ListChecks, ScanSearch, Tags, FlaskConical, Rows3, FileStack, BadgeCheck, BookMarked, Columns3, SquareTerminal, ScrollText, LifeBuoy, Briefcase, MessagesSquare, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { interactiveTools } from "@/config/site";
import { trackStyle } from "@/components/layout/track-style";

type Tool = (typeof interactiveTools)[number];

export const toolIcons: Record<Tool["icon"], LucideIcon> = {
  status: Hash,
  headers: Tags,
  explorer: ScanSearch,
  glossary: BookA,
  quiz: ListChecks,
  lab: FlaskConical,
  logs: Rows3,
  template: FileStack,
  competency: BadgeCheck,
  command: BookMarked,
  compare: Columns3,
  terminal: SquareTerminal,
  cheat: ScrollText,
  trouble: LifeBuoy,
  case: Briefcase,
  interview: MessagesSquare,
};

/** Kartu tautan ke halaman alat interaktif (kamus, explorer, glosarium, kuis). */
export function ToolCard({ tool, compact }: { tool: Tool; compact?: boolean }) {
  const style = trackStyle[tool.track];
  const Icon = toolIcons[tool.icon];
  return (
    <Link
      href={tool.href}
      className={cn(
        "group flex gap-3 rounded-xl border border-border bg-surface transition-colors hover:border-border-strong",
        compact ? "items-center p-3" : "items-start p-4",
      )}
      data-testid={`tool-${tool.icon}`}
    >
      <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-lg", style.soft, style.text)}>
        <Icon className="size-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center justify-between gap-2 text-sm font-semibold leading-snug">
          {tool.title}
          <ArrowRight className="size-3.5 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
        </span>
        {!compact && <span className="mt-1 block text-[13px] leading-relaxed text-muted">{tool.description}</span>}
      </span>
    </Link>
  );
}
