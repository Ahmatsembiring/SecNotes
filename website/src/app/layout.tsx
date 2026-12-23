import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import "@/styles/globals.css";
import { siteConfig } from "@/config/site";
import { Providers } from "@/components/layout/providers";
import { getClientContent } from "@/lib/content/client-data";

export const metadata: Metadata = {
  title: { default: siteConfig.fullName, template: `%s · ${siteConfig.name}` },
  description: siteConfig.description,
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0B0F14" },
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const { docs, tracks } = getClientContent();
  return (
    <html lang="id" suppressHydrationWarning className={GeistSans.variable}>
      <body className="min-h-dvh">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-primary-fg"
        >
          Lewati ke konten
        </a>
        <Providers docs={docs} tracks={tracks}>
          {children}
        </Providers>
      </body>
    </html>
  );
}
