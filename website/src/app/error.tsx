"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <main className="flex min-h-[70dvh] flex-col items-center justify-center px-6 text-center">
      <AlertTriangle className="mb-3 size-8 text-warning" />
      <h1 className="text-xl font-semibold">Terjadi kesalahan saat menampilkan halaman</h1>
      <p className="mt-2 max-w-md text-sm text-muted">{error.message || "Kesalahan tidak diketahui."}</p>
      <div className="mt-5 flex gap-2">
        <Button onClick={reset}>Coba lagi</Button>
        <Button asChild variant="secondary">
          <Link href="/">Ke dashboard</Link>
        </Button>
      </div>
    </main>
  );
}
