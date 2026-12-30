"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Megaphone, Search } from "lucide-react";
import { Empty, StatusBadge, input } from "@/components/dash/ui";
import { SERIES } from "@/components/dash/palette";

export type Row = {
  key: string; platform: "stream" | "tickets"; id: string; title: string; owner: string; status: string;
  category: string; date: string; gross: number; platform_take: number; audience: number; href: string;
};

type SortKey = "gross" | "platform_take" | "audience" | "date" | "title";
const rwfShort = (n: number) => (n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : String(n));
const dateFmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Kigali" }).format(new Date(iso));

type Sort = { key: SortKey; dir: 1 | -1 };

function SortTh({ k, sort, onSort, children, right = false }: { k: SortKey; sort: Sort; onSort: (k: SortKey) => void; children: React.ReactNode; right?: boolean }) {
  return (
    <th scope="col" aria-sort={sort.key === k ? (sort.dir === 1 ? "ascending" : "descending") : "none"} className={`border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 text-xs font-medium text-zinc-500 ${right ? "text-right" : ""}`}>
      <button onClick={() => onSort(k)} className={`inline-flex items-center gap-1 hover:text-zinc-900 ${sort.key === k ? "text-zinc-900" : ""}`}>
        {children}
        {sort.key === k && (sort.dir === 1 ? <ArrowUp className="size-3" /> : <ArrowDown className="size-3" />)}
      </button>
    </th>
  );
}

export function Catalogue({ rows }: { rows: Row[] }) {
  const [q, setQ] = useState("");
  const [platform, setPlatform] = useState<"all" | "stream" | "tickets">("all");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState<Sort>({ key: "gross", dir: -1 });
  const onSort = (k: SortKey) => setSort((s) => ({ key: k, dir: s.key === k ? (s.dir === 1 ? -1 : 1) : -1 }));

  const statuses = useMemo(() => [...new Set(rows.map((r) => r.status))], [rows]);
  const categories = useMemo(() => [...new Set(rows.map((r) => r.category))].sort(), [rows]);

  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return rows
      .filter((r) => platform === "all" || r.platform === platform)
      .filter((r) => status === "all" || r.status === status)
      .filter((r) => category === "all" || r.category === category)
      .filter((r) => !s || `${r.title} ${r.owner} ${r.category}`.toLowerCase().includes(s))
      .sort((a, b) => {
        const av = a[sort.key], bv = b[sort.key];
        return (typeof av === "string" ? av.localeCompare(bv as string) : (av as number) - (bv as number)) * sort.dir;
      });
  }, [rows, q, platform, status, category, sort]);

  const totals = list.reduce((t, r) => ({ gross: t.gross + r.gross, take: t.take + r.platform_take }), { gross: 0, take: 0 });

  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
      {/* filters: one row */}
      <div className="flex flex-col gap-2 border-b border-zinc-100 p-3 md:flex-row md:items-center">
        <label className="relative md:w-72">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, owner, category" aria-label="Search catalogue" className={`${input} pl-8`} />
        </label>
        <div className="inline-flex rounded-lg border border-zinc-200 p-0.5" role="group" aria-label="Platform">
          {([["all", "All"], ["stream", "NexStream"], ["tickets", "NexTicket"]] as const).map(([v, l]) => (
            <button key={v} onClick={() => setPlatform(v)} aria-pressed={platform === v} className={`h-8 rounded-md px-3 text-sm ${platform === v ? "bg-zinc-100 font-medium text-zinc-900" : "text-zinc-500 hover:text-zinc-900"}`}>{l}</button>
          ))}
        </div>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status" className={`${input} md:w-40`}>
          <option value="all">All statuses</option>
          {statuses.map((s) => <option key={s} value={s}>{s === "onsale" ? "On sale" : s[0].toUpperCase() + s.slice(1)}</option>)}
        </select>
        <select value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Category" className={`${input} md:w-44`}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
        </select>
        <p className="text-sm text-zinc-500 md:ml-auto">{list.length} of {rows.length}</p>
      </div>

      {list.length === 0 ? (
        <div className="p-6"><Empty title="Nothing matches">Try another search or clear a filter.</Empty></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[880px] border-collapse text-left text-sm">
            <thead>
              <tr>
                <SortTh sort={sort} onSort={onSort} k="title">Item</SortTh>
                <th scope="col" className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 text-xs font-medium text-zinc-500">Owner</th>
                <th scope="col" className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 text-xs font-medium text-zinc-500">Status</th>
                <SortTh sort={sort} onSort={onSort} k="date">Date</SortTh>
                <SortTh sort={sort} onSort={onSort} k="audience" right>Audience</SortTh>
                <SortTh sort={sort} onSort={onSort} k="gross" right>Gross</SortTh>
                <SortTh sort={sort} onSort={onSort} k="platform_take" right>Platform</SortTh>
                <th scope="col" className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.key} className="group hover:bg-zinc-50/70">
                  <td className="border-b border-zinc-100 px-4 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <span className="size-2 shrink-0 rounded-full" style={{ background: r.platform === "stream" ? SERIES.stream : SERIES.tickets }} aria-hidden />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-zinc-900">{r.title}</p>
                        <p className="text-xs text-zinc-500">{r.platform === "stream" ? "NexStream" : "NexTicket"} · {r.category}</p>
                      </div>
                    </div>
                  </td>
                  <td className="border-b border-zinc-100 px-4 py-2.5 text-zinc-700">{r.owner}</td>
                  <td className="border-b border-zinc-100 px-4 py-2.5"><StatusBadge status={r.status} /></td>
                  <td className="whitespace-nowrap border-b border-zinc-100 px-4 py-2.5 text-zinc-600">{dateFmt(r.date)}</td>
                  <td className="tabular border-b border-zinc-100 px-4 py-2.5 text-right text-zinc-700">{r.audience.toLocaleString("en-US")}<span className="ml-1 text-xs text-zinc-400">{r.platform === "stream" ? "views" : "tickets"}</span></td>
                  <td className="tabular border-b border-zinc-100 px-4 py-2.5 text-right font-medium text-zinc-900">{rwfShort(r.gross)}</td>
                  <td className="tabular border-b border-zinc-100 px-4 py-2.5 text-right text-zinc-700">{rwfShort(r.platform_take)}</td>
                  <td className="border-b border-zinc-100 px-2 py-2.5 text-right">
                    <span className="inline-flex gap-0.5 opacity-60 group-hover:opacity-100">
                      <Link href={`/admin/featuring?item=${r.id}`} aria-label={`Feature ${r.title}`} title="Feature" className="flex size-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"><Megaphone className="size-4" /></Link>
                      <Link href={r.href} aria-label={`Open ${r.title}`} title="Open public page" className="flex size-8 items-center justify-center rounded-md text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"><ExternalLink className="size-4" /></Link>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="bg-zinc-50/60 text-sm">
                <td className="px-4 py-2.5 font-medium text-zinc-900" colSpan={5}>Total ({list.length})</td>
                <td className="tabular px-4 py-2.5 text-right font-semibold text-zinc-900">RWF {rwfShort(totals.gross)}</td>
                <td className="tabular px-4 py-2.5 text-right font-semibold text-zinc-900">RWF {rwfShort(totals.take)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </div>
  );
}
