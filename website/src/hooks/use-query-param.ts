"use client";

import { useCallback, useSyncExternalStore } from "react";

function subscribe(cb: () => void) {
  window.addEventListener("popstate", cb);
  window.addEventListener("secnotes:urlchange", cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener("secnotes:urlchange", cb);
  };
}

/**
 * Membaca satu query parameter tanpa useSearchParams (sehingga halaman tetap
 * dirender statis di server). Server snapshot selalu null.
 */
export function useQueryParam(name: string): [string | null, (value: string | null) => void] {
  const value = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );
  const set = useCallback(
    (v: string | null) => {
      const url = new URL(window.location.href);
      if (v === null || v === "") url.searchParams.delete(name);
      else url.searchParams.set(name, v);
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
      window.dispatchEvent(new Event("secnotes:urlchange"));
    },
    [name],
  );
  return [value, set];
}
