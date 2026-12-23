export default function Loading() {
  return (
    <div className="mx-auto max-w-[52rem] space-y-4 px-6 py-16" aria-busy="true" aria-label="Memuat dokumen">
      <div className="h-4 w-48 animate-pulse rounded bg-surface-2" />
      <div className="h-9 w-3/4 animate-pulse rounded bg-surface-2" />
      <div className="h-4 w-1/2 animate-pulse rounded bg-surface-2" />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-4 animate-pulse rounded bg-surface-2" style={{ width: `${90 - (i % 3) * 12}%` }} />
        ))}
      </div>
    </div>
  );
}
