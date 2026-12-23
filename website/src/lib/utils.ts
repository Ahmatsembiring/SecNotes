import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Tambahkan base path (NEXT_PUBLIC_BASE_PATH) ke URL aset/fetch manual. */
export function withBasePath(url: string): string {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
  return base + url;
}
