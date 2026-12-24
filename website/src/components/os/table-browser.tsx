"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { SearchX } from "lucide-react";
import type { Cell, TableGroup } from "@/lib/os/data";
import { useQueryParam } from "@/hooks/use-query-param";
import { EmptyState } from "@/components/ui/empty-state";
import { InlineText } from "@/components/quiz/rich-text";
import { matches, SearchBox, selectCls } from "./shared";

function CellView({ cell }: { cell: Cell }) {
  const inner = <InlineText text={cell.text} />;
  return cell.href ? (
    <Link href={cell.href} className="text-link hover:underline">
      {inner}
    </Link>
  ) : (
    inner
  );
}

/** Tabel berkelompok yang dapat dicari. Di bawah 1024px setiap baris menjadi kartu. */
export function TableBrowser({ groups, columns, groupLabel, placeholder, testId }: { groups: TableGroup[]; columns: string[]; groupLabel: string; placeholder: string; testId: string }) {
  const [q, setQ] = useQueryParam("q");
  const [group, setGroup] = useState("");
  const list = useMemo(
    () => groups.filter((g) => !group || g.title === group).map((g) => ({ ...g, rows: g.rows.filter((r) => matches(q ?? "", `${g.title} ${r.map((c) => c.text).join(" ")}`)) })).filter((g) => g.rows.length),
    [groups, group, q],
  );
  const total = list.reduce((s, g) => s + g.rows.length, 0);
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row">
        <SearchBox value={q ?? ""} onChange={setQ} label="Cari" placeholder={placeholder} testId={`${testId}-search`} />
        <select aria-label={groupLabel} className={selectCls} value={group} onChange={(e) => setGroup(e.target.value)}>
          <option value="">Semua {groupLabel.toLowerCase()}</option>
          {groups.map((g) => (
            <option key={g.title}>{g.title}</option>
          ))}
        </select>
      </div>
      <p className="text-sm text-muted" aria-live="polite" data-testid={`${testId}-count`}>
        {total} baris
      </p>
      {!total && <EmptyState icon={SearchX} title="Tidak ada yang cocok" description="Coba sebagian pesan kesalahan atau nama command." />}
      {list.map((g) => (
        <section key={g.title} aria-label={g.title}>
          <h2 className="mb-3 text-lg font-semibold tracking-tight">{g.title}</h2>
          <div className="rounded-xl border border-border bg-surface">
            <table className="block w-full text-sm lg:table">
              <thead className="hidden lg:table-header-group">
                <tr className="border-b border-border text-left text-xs text-muted">
                  {columns.map((c) => (
                    <th key={c} scope="col" className="px-4 py-2.5 font-medium">
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="block divide-y divide-border lg:table-row-group">
                {g.rows.map((r, i) => (
                  <tr key={i} className="block space-y-1.5 p-4 lg:table-row lg:space-y-0 lg:p-0" data-testid={`${testId}-row`}>
                    {columns.map((c, j) => (
                      <td key={c} className={`block break-words align-top lg:table-cell lg:px-4 lg:py-2.5 ${j === 0 ? "font-medium" : ""} ${j > 0 && (!r[j]?.text || r[j]?.text === "—") ? "hidden" : ""}`}>
                        {j > 0 && <span className="mr-2 text-xs text-muted lg:hidden">{c}</span>}
                        {r[j] && <CellView cell={r[j]} />}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}
