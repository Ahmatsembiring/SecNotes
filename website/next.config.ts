import type { NextConfig } from "next";
import path from "node:path";

/**
 * Base path dapat dikonfigurasi lewat env NEXT_PUBLIC_BASE_PATH
 * (mis. "/kb") bila website disajikan di sub-path. Kosong = root.
 */
const basePath = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "no-referrer" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  basePath: basePath || undefined,
  poweredByHeader: false,
  reactStrictMode: true,
  // Root workspace = folder dokumentasi (satu tingkat di atas website/),
  // supaya Turbopack bisa memantau file Markdown di luar folder website.
  turbopack: { root: path.resolve(process.cwd(), "..") },
  outputFileTracingRoot: path.resolve(process.cwd(), ".."),
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
