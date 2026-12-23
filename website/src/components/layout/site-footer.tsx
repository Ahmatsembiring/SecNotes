import Link from "next/link";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="no-print border-t border-border">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>
          {siteConfig.name} · catatan belajar pribadi, dirender langsung dari file Markdown lokal. Data belajar tersimpan di browser ini
          saja.
        </p>
        <nav className="flex gap-4">
          <Link href="/progress" className="hover:text-fg">
            Progress
          </Link>
          <Link href="/docs/readme" className="hover:text-fg">
            README
          </Link>
        </nav>
      </div>
    </footer>
  );
}
