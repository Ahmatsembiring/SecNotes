import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SquareTerminal } from "lucide-react";
import { osPathRoutes } from "@/config/site";
import { getOsPaths } from "@/lib/os/data";
import { cn } from "@/lib/utils";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { PathView } from "@/components/os/path-view";

export const dynamicParams = false;
export const generateStaticParams = () => osPathRoutes.map((r) => ({ nama: r.split("/").at(-1)! }));

type Props = { params: Promise<{ nama: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { nama } = await params;
  const p = getOsPaths().find((x) => x.slug === nama);
  return p ? { title: p.title, description: p.description } : {};
}

export default async function OsPathPage({ params }: Props) {
  const { nama } = await params;
  const paths = getOsPaths().filter((p) => osPathRoutes.some((r) => r.endsWith(`/${p.slug}`)));
  const path = paths.find((p) => p.slug === nama);
  if (!path) notFound();
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title={path.title} icon={SquareTerminal}>
        {path.description}
      </ToolHeading>
      <nav aria-label="Jalur lain" className="mb-6 flex flex-wrap gap-1.5">
        {paths.map((p) => (
          <Link key={p.slug} href={`/operating-system-security/jalur/${p.slug}`} aria-current={p.slug === nama ? "page" : undefined} className={cn("rounded-lg border px-3 py-1.5 text-[13px] font-medium", p.slug === nama ? "border-track-os bg-track-os-soft text-track-os" : "border-border text-muted hover:bg-surface-2 hover:text-fg")}>
            {p.title.replace("Jalur ", "")}
          </Link>
        ))}
      </nav>
      <PathView path={path} />
    </PageShell>
  );
}
