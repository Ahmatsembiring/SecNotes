import fs from "node:fs";
import path from "node:path";
import { getContentIndex } from "@/lib/content";
import { IMAGE_EXTENSIONS } from "@/lib/content/paths";

export const dynamic = "force-static";
export const dynamicParams = false;

/** Hanya gambar yang dirujuk dokumen & sudah diverifikasi ada di root konten. */
export function generateStaticParams() {
  const assets = [...getContentIndex().assets.keys()];
  // Next butuh minimal satu param untuk route statis; placeholder → 404
  return assets.length ? assets.map((rel) => ({ path: rel.split("/") })) : [{ path: ["__none__"] }];
}

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path: parts } = await params;
  const rel = parts.map((p) => decodeURIComponent(p)).join("/");
  const abs = getContentIndex().assets.get(rel); // allowlist, bukan path bebas
  if (!abs) return new Response("Not found", { status: 404 });
  const type = IMAGE_EXTENSIONS[path.extname(abs).toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });
  const data = await fs.promises.readFile(abs);
  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": type,
      "Cache-Control": "public, max-age=3600",
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
