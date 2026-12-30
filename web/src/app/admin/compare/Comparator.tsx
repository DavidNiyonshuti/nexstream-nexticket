"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";
import { Empty, input } from "@/components/dash/ui";
import { BarList } from "@/components/dash/charts";
import { SERIES } from "@/components/dash/palette";

export type CItem = {
  key: string; platform: "stream" | "tickets"; title: string; owner: string; gross: number; platform_take: number;
  partner_net: number; audience: number; perHead: number; date: string;
};
const rwf = (n: number) => `RWF ${Math.round(n).toLocaleString("en-US")}`;
const MAX = 4;

/** Pick up to four events/streams and compare them side by side. */
export function Comparator({ items, defaults }: { items: CItem[]; defaults: string[] }) {
  const [picked, setPicked] = useState<string[]>(defaults);
  const [add, setAdd] = useState("");
  const rows = picked.map((k) => items.find((i) => i.key === k)!).filter(Boolean);

  const metrics: { label: string; get: (i: CItem) => string; best?: (i: CItem) => number }[] = [
    { label: "Platform", get: (i) => (i.platform === "stream" ? "NexStream" : "NexTicket") },
    { label: "Owner", get: (i) => i.owner },
    { label: "Gross", get: (i) => rwf(i.gross), best: (i) => i.gross },
    { label: "Partner receives", get: (i) => rwf(i.partner_net), best: (i) => i.partner_net },
    { label: "Platform revenue", get: (i) => rwf(i.platform_take), best: (i) => i.platform_take },
    { label: "Audience", get: (i) => `${i.audience.toLocaleString("en-US")} ${i.platform === "stream" ? "views" : "tickets"}`, best: (i) => i.audience },
    { label: "Revenue per head", get: (i) => rwf(i.perHead), best: (i) => i.perHead },
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <select value={add} onChange={(e) => setAdd(e.target.value)} aria-label="Add an item to compare" className={`${input} sm:max-w-md`} disabled={picked.length >= MAX}>
          <option value="">{picked.length >= MAX ? `Up to ${MAX} items` : "Add an event or stream…"}</option>
          <optgroup label="NexStream">{items.filter((i) => i.platform === "stream" && !picked.includes(i.key)).map((i) => <option key={i.key} value={i.key}>{i.title}</option>)}</optgroup>
          <optgroup label="NexTicket">{items.filter((i) => i.platform === "tickets" && !picked.includes(i.key)).map((i) => <option key={i.key} value={i.key}>{i.title}</option>)}</optgroup>
        </select>
        <button
          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50"
          disabled={!add || picked.length >= MAX}
          onClick={() => { setPicked((p) => [...p, add]); setAdd(""); }}
        >
          <Plus className="size-4" />Add
        </button>
      </div>

      {rows.length === 0 ? (
        <Empty title="Pick something to compare">Add up to four events or streams.</Empty>
      ) : (
        <>
          <div className="overflow-x-auto rounded-lg border border-zinc-200">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr>
                  <th scope="col" className="w-40 border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 text-left text-xs font-medium text-zinc-500">Metric</th>
                  {rows.map((r) => (
                    <th key={r.key} scope="col" className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 text-left">
                      <div className="flex items-start justify-between gap-2">
                        <span className="flex items-center gap-2 text-sm font-medium text-zinc-900">
                          <span className="size-2 shrink-0 rounded-full" style={{ background: r.platform === "stream" ? SERIES.stream : SERIES.tickets }} aria-hidden />
                          {r.title}
                        </span>
                        <button aria-label={`Remove ${r.title}`} onClick={() => setPicked((p) => p.filter((k) => k !== r.key))} className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"><X className="size-3.5" /></button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {metrics.map((m) => {
                  const best = m.best && rows.length > 1 ? Math.max(...rows.map(m.best)) : null;
                  return (
                    <tr key={m.label}>
                      <th scope="row" className="border-b border-zinc-100 px-4 py-2.5 text-left text-xs font-medium text-zinc-500">{m.label}</th>
                      {rows.map((r) => {
                        const isBest = best !== null && m.best!(r) === best;
                        return (
                          <td key={r.key} className={`tabular border-b border-zinc-100 px-4 py-2.5 ${isBest ? "font-semibold text-zinc-900" : "text-zinc-700"}`}>
                            {m.get(r)}{isBest && <span className="ml-1.5 rounded bg-zinc-900 px-1 text-[10px] font-medium text-white">Top</span>}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <BarList
            title="Gross by item"
            color="#257de0"
            data={rows.map((r) => ({ label: r.title, value: r.gross, sub: r.platform === "stream" ? "NexStream" : "NexTicket" }))}
          />
        </>
      )}
    </div>
  );
}
