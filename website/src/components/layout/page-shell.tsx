import { SiteHeader } from "./site-header";
import { SiteFooter } from "./site-footer";
import { cn } from "@/lib/utils";

/** Kerangka halaman non-reader (dashboard, bookmark, progress, dll). */
export function PageShell({ children, className, wide }: { children: React.ReactNode; className?: string; wide?: boolean }) {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className={cn("mx-auto w-full px-4 py-8 sm:px-6 lg:py-10", wide ? "max-w-7xl" : "max-w-6xl", className)}>
        {children}
      </main>
      <SiteFooter />
    </>
  );
}

export function PageHeading({ title, description, icon, actions }: { title: string; description?: React.ReactNode; icon?: React.ReactNode; actions?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <h1 className="flex items-center gap-3 text-2xl font-semibold tracking-tight sm:text-3xl">
          {icon}
          {title}
        </h1>
        {description && <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
