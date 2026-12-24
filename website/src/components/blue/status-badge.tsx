import { BadgeCheck, Circle, CircleCheck, CircleDashed, Hourglass, UserCheck, type LucideIcon } from "lucide-react";
import type { LabStatus } from "@/lib/blue/schema";
import { Badge } from "@/components/ui/badge";

const ICON: Record<LabStatus, LucideIcon> = {
  belum: Circle,
  dikerjakan: CircleDashed,
  "praktik selesai": CircleCheck,
  "lulus otomatis": BadgeCheck,
  "menunggu ulasan": Hourglass,
  "sudah diulas": UserCheck,
};
const LABEL: Record<LabStatus, string> = {
  belum: "Belum dimulai",
  dikerjakan: "Dikerjakan",
  "praktik selesai": "Praktik selesai",
  "lulus otomatis": "Lulus otomatis",
  "menunggu ulasan": "Menunggu ulasan",
  "sudah diulas": "Sudah diulas",
};

/** Ikon dan teks selalu tampil bersama: status tidak bergantung pada warna. */
export function StatusBadge({ status }: { status: LabStatus }) {
  const Icon = ICON[status];
  const variant = status === "belum" ? "default" : status === "dikerjakan" ? "blue" : status === "menunggu ulasan" ? "warning" : "success";
  return (
    <Badge variant={variant} data-testid="lab-status">
      <Icon className="size-3" /> {LABEL[status]}
    </Badge>
  );
}
