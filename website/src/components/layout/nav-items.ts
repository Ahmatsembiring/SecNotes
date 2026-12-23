import { Bookmark, LineChart, NotebookPen, Search, Globe, Smartphone, type LucideIcon } from "lucide-react";

export const primaryNav: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/web-security", label: "Web Security", icon: Globe },
  { href: "/android-security", label: "Android Security", icon: Smartphone },
];

export const learningNav: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/search", label: "Pencarian", icon: Search },
  { href: "/bookmarks", label: "Bookmark", icon: Bookmark },
  { href: "/progress", label: "Progress", icon: LineChart },
  { href: "/notes", label: "Catatan", icon: NotebookPen },
];
