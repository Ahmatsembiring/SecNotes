import type { Metadata } from "next";
import { LifeBuoy } from "lucide-react";
import Link from "next/link";
import { getTroubleshooting } from "@/lib/os/data";
import { TableBrowser } from "@/components/os/table-browser";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";

export const metadata: Metadata = { title: "Pusat Troubleshooting", description: "Dari pesan kesalahan ke lapis yang diperiksa, pemeriksaan pertama, dan materinya." };

export default function TroubleshootingPage() {
  return (
    <PageShell>
      <ToolHeading track="os" trackTitle="OS Security" trackHref="/operating-system-security" title="Pusat Troubleshooting" icon={LifeBuoy}>
        Cari pesan kesalahan yang Anda lihat. Hasilnya adalah pemeriksaan pertama, bukan perbaikan instan. Berlatihlah lewat <Link href="/operating-system-security/terminal?mode=tantangan" className="text-link hover:underline">tantangan troubleshooting</Link>.
      </ToolHeading>
      <TableBrowser groups={getTroubleshooting()} columns={["Gejala", "Lapis", "Pemeriksaan pertama", "Materi"]} groupLabel="Sistem" placeholder="Cari gejala, mis. 502 / denied / no space" testId="trouble" />
    </PageShell>
  );
}
