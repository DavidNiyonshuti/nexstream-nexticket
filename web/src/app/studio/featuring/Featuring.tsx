"use client";

import { useState } from "react";
import { Card, StatusBadge, Table, Td, Th, accentBtn, btn, input, label } from "@/components/dash/ui";
import { fmtRwf } from "@/lib/dash-data";

type Slot = { id: string; name: string; where: string; feePerWeek: number; free: boolean };
type Req = { id: string; itemTitle: string; slotId: string; weeks: number; start: string; fee: number; paid: boolean; status: string; note?: string };
type Item = { id: string; title: string };

export function Featuring({ initial, slots, items }: { initial: Req[]; slots: Slot[]; items: Item[] }) {
  const [rows, setRows] = useState(initial);
  const [itemId, setItemId] = useState(items[0]?.id ?? "");
  const [slotId, setSlotId] = useState(slots[0]?.id ?? "");
  const [weeks, setWeeks] = useState(1);
  const [start, setStart] = useState("2027-01-11");
  const [waiver, setWaiver] = useState(false);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState("");
  const slot = slots.find((s) => s.id === slotId)!;
  const fee = slot.free ? 0 : slot.feePerWeek * weeks;
  const slotName = (id: string) => slots.find((s) => s.id === id)?.name ?? id;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (waiver && !reason.trim()) { setMsg("Add a reason for the waiver."); return; }
    const item = items.find((i) => i.id === itemId)!;
    const id = `FR-${2042 + rows.length - initial.length}`;
    setRows((r) => [{ id, itemTitle: item.title, slotId, weeks, start, fee, paid: false, status: "pending", note: waiver ? `Waiver requested: ${reason.trim()}` : undefined }, ...r]);
    setMsg(`${id} submitted. The admin team replies within 24 hours.`);
    setWaiver(false); setReason("");
  }

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      <Card title="Your requests" pad={false}>
        <Table>
          <thead><tr><Th>Request</Th><Th>Stream</Th><Th>Placement</Th><Th>Starts</Th><Th right>Fee</Th><Th>Status</Th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <Td className="font-mono text-xs">{r.id}</Td>
                <Td className="font-medium text-zinc-900">{r.itemTitle}{r.note && <span className="block max-w-xs text-xs font-normal text-zinc-500">{r.note}</span>}</Td>
                <Td className="whitespace-nowrap">{slotName(r.slotId)} · {r.weeks} wk</Td>
                <Td className="whitespace-nowrap">{r.start}</Td>
                <Td right className="whitespace-nowrap">{r.fee === 0 ? "Free" : fmtRwf(r.fee)}<span className="block text-xs text-zinc-500">{r.fee === 0 ? "" : r.paid ? "Paid" : "Charged on approval"}</span></Td>
                <Td><StatusBadge status={r.status} /></Td>
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>

      <Card title="Request featuring" description="Reviewed within 24 hours. Charged only if approved.">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label htmlFor="fi" className={label}>Stream</label>
            <select id="fi" className={input} value={itemId} onChange={(e) => setItemId(e.target.value)}>
              {items.map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="fs" className={label}>Placement</label>
            <select id="fs" className={input} value={slotId} onChange={(e) => setSlotId(e.target.value)}>
              {slots.map((s) => <option key={s.id} value={s.id}>{s.name} · {s.free ? "Free" : `${fmtRwf(s.feePerWeek)}/wk`}</option>)}
            </select>
            <p className="mt-1 text-xs text-zinc-500">{slot.where}</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="fst" className={label}>Start</label>
              <input id="fst" type="date" className={input} value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div>
              <label htmlFor="fw" className={label}>Weeks</label>
              <select id="fw" className={input} value={weeks} onChange={(e) => setWeeks(Number(e.target.value))}>
                {[1, 2, 3, 4].map((w) => <option key={w}>{w}</option>)}
              </select>
            </div>
          </div>
          <div className="flex items-baseline justify-between border-t border-zinc-100 pt-3 text-sm">
            <span className="text-zinc-500">Fee</span>
            <span className="tabular font-semibold">{fee === 0 ? "Free" : fmtRwf(fee)}</span>
          </div>
          {fee > 0 && (
            <div>
              <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} className="accent-zinc-900" />Ask for a fee waiver</label>
              {waiver && <textarea rows={2} aria-label="Waiver reason" placeholder="Reason" className={`${input} mt-2 h-auto py-2`} value={reason} onChange={(e) => setReason(e.target.value)} />}
            </div>
          )}
          <button type="submit" className={`${btn} ${accentBtn.studio} w-full`}>Submit request</button>
          {msg && <p className="text-sm text-zinc-600" role="status">{msg}</p>}
        </form>
      </Card>
    </div>
  );
}
