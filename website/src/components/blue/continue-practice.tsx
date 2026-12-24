"use client";

import { useLabs } from "@/hooks/use-learning";
import { useMounted } from "@/hooks/use-mounted";
import { labStatus } from "@/lib/blue/schema";

/** Lab terakhir yang belum lulus; bila belum ada, sarankan BT-001. */
export function useContinueLab(labs: { id: string; href: string; title: string }[]) {
  const progress = useLabs();
  const mounted = useMounted();
  const latest = mounted
    ? Object.entries(progress)
        .filter(([, p]) => ["dikerjakan", "praktik selesai"].includes(labStatus(p)))
        .sort((a, b) => b[1].updatedAt.localeCompare(a[1].updatedAt))
        .map(([id]) => labs.find((l) => l.id === id))
        .find(Boolean)
    : undefined;
  return latest;
}
