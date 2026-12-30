"use client";

import { useState } from "react";
import { Badge, Card, Empty, StatusBadge, Table, Td, Th, accentBtn, btn, input, label } from "@/components/dash/ui";
import { fmtRwf, type FeatureRequest, type Slot } from "@/lib/dash-data";
import { fmtDate } from "@/lib/hub-data";

type Props = {
  initial: FeatureRequest[];
  slots: Slot[];
  events: { id: string; title: string; date: string }[];
  requester: { name: string; id: string };
};

export function Featuring({ initial, slots, events, requester }: Props) {
  const [rows, setRows] = useState(initial);
  const [eventId, setEventId] = useState(events[0]?.id ?? "");
  const [slotId, setSlotId] = useState(slots[0].id);
  const [weeks, setWeeks] = useState(1);
  const [start, setStart] = useState("2027-01-11");
  const [waiver, setWaiver] = useState(false);
  const [reason, setReason] = useState("");
  const [sent, setSent] = useState<string | null>(null);
  const slot = slots.find((s) => s.id === slotId)!;
  const fee = slot.free ? 0 : slot.feePerWeek * weeks;
  const slotName = (id: string) => slots.find((s) => s.id === id)?.name ?? id;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const ev = events.find((x) => x.id === eventId);
    if (!ev || (waiver && !reason.trim())) return;
    const id = `FR-${2042 + rows.length - initial.length}`;
    setRows((r) => [{
      id, platform: "tickets", itemId: ev.id, itemTitle: ev.title, requester: requester.name, requesterId: requester.id,
      slotId, weeks, start, fee, paid: !waiver && fee > 0 ? false : fee === 0, status: "pending",
      submitted: "2026-12-30", note: waiver ? `Waiver requested: ${reason.trim()}` : undefined,
    }, ...r]);
    setSent(id);
    setWaiver(false); setReason("");
  }

  return (
    <div className="grid gap-4 lg:grid-cols-3">
      <Card title="Your requests" pad={false} className="lg:col-span-2">
        {rows.length === 0 ? <div className="p-5"><Empty title="No requests yet" /></div> : (
          <Table>
            <thead><tr><Th>Request</Th><Th>Event</Th><Th>Slot</Th><Th>Starts</Th><Th right>Fee</Th><Th>Status</Th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="align-top hover:bg-zinc-50/60">
                  <Td className="font-mono text-xs text-zinc-500">{r.id}<span className="block font-sans text-zinc-400">Sent {fmtDate(r.submitted)}</span></Td>
                  <Td>
                    <span className="text-zinc-900">{r.itemTitle}</span>
                    {r.note && <span className="mt-0.5 block max-w-[240px] text-xs text-zinc-500">{r.note}</span>}
                  </Td>
                  <Td>{slotName(r.slotId)}<span className="block text-xs text-zinc-400">{r.weeks} wk</span></Td>
                  <Td className="whitespace-nowrap">{fmtDate(r.start)}</Td>
                  <Td right>
                    <span className="text-zinc-900">{r.fee ? fmtRwf(r.fee) : "Free"}</span>
                    <span className="block text-xs text-zinc-400">{r.fee === 0 ? "" : r.paid ? "Paid" : "Charged if approved"}</span>
                  </Td>
                  <Td>{r.status === "live" ? <Badge tone="live" dot>Live now</Badge> : <StatusBadge status={r.status} />}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Card title="Request featuring" description="Reviewed by the NexTicket team within 24 hours">
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className={label} htmlFor="fe">Event</label>
            <select id="fe" className={input} value={eventId} onChange={(e) => setEventId(e.target.value)}>
              {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
            </select>
          </div>
          <fieldset>
            <legend className={label}>Placement</legend>
            <div className="space-y-2">
              {slots.map((s) => (
                <label key={s.id} className={`flex cursor-pointer items-start justify-between gap-3 rounded-lg border p-3 ${slotId === s.id ? "border-zinc-900 ring-1 ring-zinc-900" : "border-zinc-200 hover:bg-zinc-50"}`}>
                  <span className="flex gap-2.5">
                    <input type="radio" name="slot" className="mt-0.5 accent-zinc-900" checked={slotId === s.id} onChange={() => setSlotId(s.id)} />
                    <span>
                      <span className="block text-sm font-medium text-zinc-900">{s.name}</span>
                      <span className="block text-xs text-zinc-500">{s.where}</span>
                    </span>
                  </span>
                  <span className="tabular whitespace-nowrap text-xs text-zinc-700">{s.free ? "Free" : `${fmtRwf(s.feePerWeek)}/wk`}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={label} htmlFor="fs">Start</label>
              <input id="fs" type="date" className={input} value={start} onChange={(e) => setStart(e.target.value)} />
            </div>
            <div>
              <label className={label} htmlFor="fw">Weeks</label>
              <select id="fw" className={input} value={weeks} onChange={(e) => setWeeks(Number(e.target.value))}>
                {[1, 2, 3, 4].map((w) => <option key={w} value={w}>{w}</option>)}
              </select>
            </div>
          </div>
          {!slot.free && (
            <div>
              <label className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-700">
                <input type="checkbox" className="size-4 accent-zinc-900" checked={waiver} onChange={(e) => setWaiver(e.target.checked)} />
                Ask for a fee waiver
              </label>
              {waiver && <textarea rows={2} required className={`${input} mt-2 h-auto py-2`} value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why should the fee be waived?" aria-label="Waiver reason" />}
            </div>
          )}
          <div className="flex items-center justify-between border-t border-zinc-100 pt-4 text-sm">
            <span className="text-zinc-600">Fee</span>
            <span className="tabular font-semibold text-zinc-900">{fee === 0 ? "Free" : waiver ? `${fmtRwf(fee)} (waiver asked)` : fmtRwf(fee)}</span>
          </div>
          <button type="submit" className={`${btn} ${accentBtn.hub} w-full`} disabled={!events.length}>Send request</button>
          {sent && <p role="status" className="text-xs text-[#006c10]">{sent} sent. You&rsquo;re only charged if it&rsquo;s approved.</p>}
        </form>
      </Card>
    </div>
  );
}
