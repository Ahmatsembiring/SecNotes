import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <PageShell>
      <div className="flex flex-col items-center py-20 text-center" data-testid="not-found">
        <div className="mb-4 flex size-14 items-center justify-center rounded-full bg-surface-2 text-muted">
          <FileQuestion className="size-7" />
        </div>
        <p className="font-mono text-sm text-muted">404</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight">Halaman tidak ditemukan</h1>
        <p className="mt-2 max-w-md text-sm text-muted">
          Dokumen mungkin sudah dipindahkan atau diganti namanya di repositori. Coba cari judulnya, atau kembali ke dashboard.
        </p>
        <div className="mt-6 flex gap-2">
          <Button asChild>
            <Link href="/">Ke dashboard</Link>
          </Button>
          <Button asChild variant="secondary">
            <Link href="/search">Cari dokumen</Link>
          </Button>
        </div>
      </div>
    </PageShell>
  );
}
