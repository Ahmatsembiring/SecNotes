"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { Kbd } from "@/components/ui/kbd";
import { useSearchDialog } from "@/components/search/search-provider";
import { useMounted } from "@/hooks/use-mounted";

export function SearchTrigger({ className, large }: { className?: string; large?: boolean }) {
  const { open } = useSearchDialog();
  const mounted = useMounted();
  const isMac = mounted && /Mac|iPhone|iPad/.test(navigator.platform);
  return (
    <button
      type="button"
      onClick={() => open()}
      data-testid="search-trigger"
      className={cn(
        "group flex w-full items-center gap-2 rounded-lg border border-border bg-surface text-left text-muted transition-colors hover:border-border-strong hover:text-fg",
        large ? "h-12 px-4 text-[15px] shadow-sm" : "h-9 px-3 text-sm",
        className,
      )}
    >
      <Search className={large ? "size-5" : "size-4"} />
      <span className="flex-1 truncate">{large ? "Cari materi, heading, atau isi dokumentasi…" : "Cari dokumentasi…"}</span>
      <span className="hidden items-center gap-0.5 sm:flex">
        <Kbd>{isMac ? "⌘" : "Ctrl"}</Kbd>
        <Kbd>K</Kbd>
      </span>
    </button>
  );
}
