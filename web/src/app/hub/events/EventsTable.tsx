"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight } from "lucide-react";
import { Empty, StatusBadge, Table, Td, Th } from "@/components/dash/ui";
import { SERIES } from "@/components/dash/palette";
import { fmtNum, fmtRwf, type EventStats } from "@/lib/dash-data";
import { fmtDateTime } from "@/lib/hub-data";

const TABS = [
  { id: "all", label: "All" },
  { id: "onsale", label: "On sale" },
  { id: "ended", label: "Ended" },
] as const;

export function EventsTable({ rows }: { rows: EventStats[] }) {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all");
  const list = rows
    .filter((e) => tab === "all" || (tab === "ended" ? e.ended : !e.ended))
    .sort((a, b) => (a.ended === b.ended ? a.date.localeCompare(b.date) : a.ended ? 1 : -1));
  const count = (id: string) => rows.filter((e) => id === "all" || (id === "ended" ? e.ended : !e.ended)).length;

  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
      <div className="flex gap-1 border-b border-zinc-100 px-3 pt-2" role="tablist" aria-label="Filter events">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`-mb-px border-b-2 px-3 pb-2.5 pt-1.5 text-sm ${tab === t.id ? "border-zinc-900 font-medium text-zinc-900" : "border-transparent text-zinc-500 hover:text-zinc-800"}`}
          >
            {t.label} <span className="ml-1 text-xs text-zinc-400">{count(t.id)}</span>
          </button>
        ))}
      </div>
      {list.length === 0 ? (
        <div className="p-5"><Empty title="No events here" /></div>
      ) : (
        <Table>
          <thead>
            <tr><Th>Event</Th><Th>Date</Th><Th>Status</Th><Th>Sold</Th><Th right>Gross</Th><Th right>Net</Th><Th /></tr>
          </thead>
          <tbody>
            {list.map((e) => {
              const pct = e.sold / Math.max(1, e.capacity);
              return (
                <tr key={e.id} className="group hover:bg-zinc-50/60">
                  <Td>
                    <Link href={`/hub/events/${e.id}`} className="font-medium text-zinc-900 hover:underline">{e.title}</Link>
                    <span className="block text-xs text-zinc-500">{e.venue}</span>
                  </Td>
                  <Td className="whitespace-nowrap">{fmtDateTime(e.date)}</Td>
                  <Td><StatusBadge status={e.ended ? "ended" : "onsale"} /></Td>
                  <Td>
                    <div className="flex min-w-[150px] items-center gap-2.5">
                      <div className="h-1.5 flex-1 rounded-full bg-zinc-100">
                        <div className="h-1.5 rounded-full" style={{ width: `${Math.min(100, pct * 100)}%`, background: SERIES.tickets }} />
                      </div>
                      <span className="tabular w-24 text-right text-xs text-zinc-600">{fmtNum(e.sold)}/{fmtNum(e.capacity)} · {Math.round(pct * 100)}%</span>
                    </div>
                  </Td>
                  <Td right className="text-zinc-900">{fmtRwf(e.gross)}</Td>
                  <Td right>{fmtRwf(e.net)}</Td>
                  <Td className="w-8">
                    <Link href={`/hub/events/${e.id}`} aria-label={`Open ${e.title}`} className="text-zinc-400 group-hover:text-zinc-900"><ChevronRight className="size-4" /></Link>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </div>
  );
}
