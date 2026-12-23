import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import type { TrackId } from "@/types/content";
import { trackStyle } from "@/components/layout/track-style";

/** Breadcrumb + judul untuk halaman alat interaktif. */
export function ToolHeading({
  track,
  trackTitle,
  trackHref,
  title,
  icon: Icon,
  children,
}: {
  track: TrackId;
  trackTitle: string;
  trackHref: string;
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
}) {
  const st = trackStyle[track];
  return (
    <div className="mb-8">
      <nav aria-label="Breadcrumb" className="mb-4 flex items-center gap-1 text-[13px] text-muted">
        <Link href="/" className="hover:text-fg">
          Beranda
        </Link>
        <ChevronRight className="size-3.5" />
        <Link href={trackHref} className="hover:text-fg">
          {trackTitle}
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-fg">{title}</span>
      </nav>
      <div className="flex items-start gap-4">
        <div className={cn("flex size-12 shrink-0 items-center justify-center rounded-xl", st.soft, st.text)}>
          <Icon className="size-6" />
        </div>
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1>
          <div className="mt-2 max-w-3xl text-[15px] leading-relaxed text-muted">{children}</div>
        </div>
      </div>
    </div>
  );
}
