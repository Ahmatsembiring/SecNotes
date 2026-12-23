import type { Metadata } from "next";
import { LineChart } from "lucide-react";
import { PageShell, PageHeading } from "@/components/layout/page-shell";
import { ProgressClient } from "@/components/learning/progress-client";

export const metadata: Metadata = { title: "Learning Progress" };

export default function ProgressPage() {
  return (
    <PageShell>
      <PageHeading icon={<LineChart className="size-6 text-muted" />} title="Learning progress" description="Perkembangan belajarmu, dihitung dari aktivitas nyata di browser ini — tidak ada data contoh." />
      <ProgressClient />
    </PageShell>
  );
}
