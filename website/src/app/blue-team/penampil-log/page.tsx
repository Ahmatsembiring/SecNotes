import type { Metadata } from "next";
import { Rows3 } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { ToolHeading } from "@/components/reference/tool-heading";
import { LogViewerClient } from "@/components/blue/log-viewer-client";

export const metadata: Metadata = { title: "Penampil Log Lokal", description: "Buka CSV atau JSONL di browser tanpa mengunggahnya." };

export default function LogViewerPage() {
  return (
    <PageShell wide>
      <ToolHeading track="blue" trackTitle="Blue Team" trackHref="/blue-team" title="Penampil Log Lokal" icon={Rows3}>
        Cari, saring rentang waktu, urutkan, ubah tampilan UTC/WIB, dan buka detail setiap baris. Isi log ditampilkan sebagai teks biasa. Alat ini bukan SIEM: tidak ada pengumpulan, korelasi terus-menerus, atau alert.
      </ToolHeading>
      <LogViewerClient />
    </PageShell>
  );
}
