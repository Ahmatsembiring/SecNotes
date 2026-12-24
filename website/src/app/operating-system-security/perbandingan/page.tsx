import type { Metadata } from "next";
import { Columns3 } from "lucide-react";
import { getComparison } from "@/lib/os/data";
import { TableBrowser } from "@/components/os/table-browser";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";

export const metadata: Metadata = { title: "Perbandingan Command", description: "Padanan command Linux, CMD, dan PowerShell beserta perbedaan mekanismenya." };

export default function ComparePage() {
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title="Perbandingan Command" icon={Columns3}>
        Tujuan yang serupa tidak berarti mekanisme, parameter, dan output-nya sama. Baca kolom Catatan sebelum memindahkan skrip antar-platform.
      </ToolHeading>
      <TableBrowser groups={getComparison()} columns={["Kebutuhan", "Linux", "CMD", "PowerShell", "Catatan"]} groupLabel="Kategori" placeholder="Cari kebutuhan atau command, mis. port / tasklist" testId="compare" />
    </PageShell>
  );
}
