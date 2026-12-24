import fs from "node:fs";
import path from "node:path";
import { getDownloads } from "@/lib/blue/data";

export const dynamic = "force-static";
export const dynamicParams = false;

/** Unduhan berkas lab & templat. Hanya berkas dalam allowlist hasil penelusuran folder. */
export function generateStaticParams() {
  return [...getDownloads().keys()].map((rel) => ({ path: rel.split("/") }));
}

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const rel = (await params).path.map((p) => decodeURIComponent(p)).join("/");
  const hit = getDownloads().get(rel);
  if (!hit) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(await fs.promises.readFile(hit.abs)), {
    headers: {
      "Content-Type": hit.type,
      "Content-Disposition": `attachment; filename="${path.basename(hit.abs)}"`,
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
