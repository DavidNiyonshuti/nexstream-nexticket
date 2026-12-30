"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card, StatusBadge, Table, Td, Th, Empty } from "@/components/dash/ui";
import { fmtNum, fmtRwf, type StreamStats } from "@/lib/dash-data";
import { formatDay } from "@/lib/img";

const tabs = [
  { id: "all", label: "All" },
  { id: "live", label: "Live" },
  { id: "upcoming", label: "Upcoming" },
  { id: "replay", label: "Replays" },
] as const;

export function StreamsTable({ rows }: { rows: StreamStats[] }) {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>("all");
  const router = useRouter();
  const list = rows.filter((r) => tab === "all" || r.status === tab);

  return (
    <Card pad={false}>
      <div className="flex gap-1 overflow-x-auto border-b border-zinc-100 px-3 pt-2" role="tablist" aria-label="Filter streams">
        {tabs.map((t) => {
          const n = rows.filter((r) => t.id === "all" || r.status === t.id).length;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm ${tab === t.id ? "border-zinc-900 font-medium text-zinc-900" : "border-transparent text-zinc-500 hover:text-zinc-800"}`}
            >
              {t.label} <span className="ml-1 text-xs text-zinc-400">{n}</span>
            </button>
          );
        })}
      </div>
      {list.length === 0 ? (
        <div className="p-5"><Empty title="No streams here" /></div>
      ) : (
        <Table>
          <thead>
            <tr><Th>Stream</Th><Th>Status</Th><Th>Access</Th><Th>Date</Th><Th right>Views</Th><Th right>Gross</Th><Th right>Your net</Th></tr>
          </thead>
          <tbody>
            {list.map((s) => {
              const d = formatDay(s.startsAt);
              return (
                <tr
                  key={s.id}
                  tabIndex={0}
                  onClick={() => router.push(`/studio/streams/${s.id}`)}
                  onKeyDown={(e) => { if (e.key === "Enter") router.push(`/studio/streams/${s.id}`); }}
                  className="cursor-pointer hover:bg-zinc-50 focus-visible:bg-zinc-50 focus-visible:outline-none"
                >
                  <Td className="font-medium text-zinc-900">{s.title}<span className="block text-xs font-normal capitalize text-zinc-500">{s.category}</span></Td>
                  <Td><StatusBadge status={s.status} /></Td>
                  <Td>{s.access === "free" ? "Free" : fmtRwf(s.passPrice)}</Td>
                  <Td className="whitespace-nowrap">{d.day} {d.month} {new Date(s.startsAt).getUTCFullYear()}</Td>
                  <Td right>{s.status === "upcoming" ? "—" : fmtNum(s.views)}</Td>
                  <Td right>{fmtRwf(s.gross)}</Td>
                  <Td right className="font-medium text-zinc-900">{fmtRwf(s.net)}</Td>
                </tr>
              );
            })}
          </tbody>
        </Table>
      )}
    </Card>
  );
}
