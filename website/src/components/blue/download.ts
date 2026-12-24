"use client";

/** Simpan teks sebagai berkas di perangkat pengguna (tidak ada pengiriman ke server). */
export function downloadText(name: string, text: string, type = "text/markdown") {
  const url = URL.createObjectURL(new Blob([text], { type: `${type};charset=utf-8` }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export const fileUrl = (rel: string) => `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/blue-team/berkas/${rel}`;
