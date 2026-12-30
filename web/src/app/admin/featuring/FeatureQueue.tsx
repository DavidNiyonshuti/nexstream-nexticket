"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import { Badge, Card, Empty, StatusBadge, accentBtn, btn, btnSecondary, input, label } from "@/components/dash/ui";
import { SERIES } from "@/components/dash/palette";
import type { FeatureRequest, Slot } from "@/lib/dash-data";

type Item = { id: string; title: string; platform: "stream" | "tickets"; owner: string };
const rwf = (n: number) => `RWF ${n.toLocaleString("en-US")}`;
const dateFmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso));
const TABS = ["pending", "live", "approved", "rejected"] as const;

export function FeatureQueue({ initial, slots, items }: { initial: FeatureRequest[]; slots: Slot[]; items: Item[] }) {
  const params = useSearchParams();
  const preselect = params.get("item") ?? "";
  const [reqs, setReqs] = useState(initial);
  const [tab, setTab] = useState<(typeof TABS)[number]>("pending");
  const [rejecting, setRejecting] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [toast, setToast] = useState("");

  const slotOf = (id: string) => slots.find((s) => s.id === id)!;
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2400); };
  const update = (id: string, patch: Partial<FeatureRequest>) => setReqs((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));

  const counts = useMemo(() => Object.fromEntries(TABS.map((t) => [t, reqs.filter((r) => r.status === t).length])), [reqs]);
  const list = reqs.filter((r) => r.status === tab);

  // direct feature (admin-curated, free)
  const [dItem, setDItem] = useState(preselect);
  const [dSlot, setDSlot] = useState("");
  const [dWeeks, setDWeeks] = useState(1);
  const dItemObj = items.find((i) => i.id === dItem);
  const dSlots = slots.filter((s) => !dItemObj || s.platform === dItemObj.platform);

  return (
    <div className="grid gap-4 xl:grid-cols-[1fr_340px]">
      <div className="min-w-0 space-y-4">
        <div className="rounded-xl border border-zinc-200 bg-white">
          <div className="flex gap-1 overflow-x-auto border-b border-zinc-100 px-3 pt-2" role="tablist">
            {TABS.map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
                className={`-mb-px inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 pb-2.5 pt-1.5 text-sm ${tab === t ? "border-zinc-900 font-medium text-zinc-900" : "border-transparent text-zinc-500 hover:text-zinc-800"}`}>
                {t[0].toUpperCase() + t.slice(1)}
                <span className="rounded bg-zinc-100 px-1.5 text-xs tabular text-zinc-600">{counts[t]}</span>
              </button>
            ))}
          </div>

          {list.length === 0 ? (
            <div className="p-5"><Empty title={`No ${tab} requests`} /></div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {list.map((r) => {
                const slot = slotOf(r.slotId);
                const waiver = !r.paid;
                return (
                  <li key={r.id} className="p-4 md:px-5">
                    <div className="flex flex-col gap-3 md:flex-row md:items-start">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="size-2 rounded-full" style={{ background: r.platform === "stream" ? SERIES.stream : SERIES.tickets }} aria-hidden />
                          <p className="font-medium text-zinc-900">{r.itemTitle}</p>
                          <Badge>{r.platform === "stream" ? "NexStream" : "NexTicket"}</Badge>
                          <span className="text-xs text-zinc-400">{r.id}</span>
                        </div>
                        <p className="mt-1 text-sm text-zinc-600">
                          {r.requester} · <span className="text-zinc-900">{slot.name}</span> · {r.weeks} {r.weeks === 1 ? "week" : "weeks"} from {dateFmt(r.start)}
                        </p>
                        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                          <span className="tabular font-medium text-zinc-900">{slot.free ? "Free slot" : rwf(r.fee)}</span>
                          {slot.free ? null : waiver ? <Badge tone="warn">Waiver requested</Badge> : <Badge tone="good">Paid</Badge>}
                          <span className="text-xs text-zinc-400">Submitted {dateFmt(r.submitted)}</span>
                        </div>
                        {r.note && <p className="mt-2 rounded-lg bg-zinc-50 px-3 py-2 text-sm text-zinc-600">“{r.note}”</p>}
                      </div>

                      {r.status === "pending" ? (
                        <div className="flex shrink-0 flex-wrap gap-2">
                          {waiver && !slot.free && (
                            <button className={btnSecondary} onClick={() => { update(r.id, { paid: true, fee: 0, note: `${r.note ?? ""} Fee waived by admin.`.trim() }); flash(`Fee waived for ${r.itemTitle}`); }}>
                              Waive fee
                            </button>
                          )}
                          <button className={btnSecondary} onClick={() => { setRejecting(r.id); setNote(""); }}><X className="size-4" />Reject</button>
                          <button
                            className={`${btn} ${accentBtn.admin}`}
                            disabled={waiver && !slot.free}
                            title={waiver && !slot.free ? "Waive the fee or wait for payment first" : undefined}
                            onClick={() => { update(r.id, { status: "approved" }); flash(`Approved: ${r.itemTitle} in ${slot.name}`); }}
                          >
                            <Check className="size-4" />Approve
                          </button>
                        </div>
                      ) : (
                        <StatusBadge status={r.status} />
                      )}
                    </div>

                    {rejecting === r.id && (
                      <form
                        className="mt-3 flex flex-col gap-2 rounded-lg border border-zinc-200 p-3 sm:flex-row"
                        onSubmit={(e) => { e.preventDefault(); update(r.id, { status: "rejected", note: note || "Not approved this time." }); setRejecting(null); flash(`Rejected: ${r.itemTitle}`); }}
                      >
                        <input autoFocus value={note} onChange={(e) => setNote(e.target.value)} placeholder="Reason (shown to the partner)" aria-label="Rejection reason" className={input} />
                        <div className="flex gap-2">
                          <button type="button" className={btnSecondary} onClick={() => setRejecting(null)}>Cancel</button>
                          <button type="submit" className={`${btn} bg-[#c22f30] text-white hover:bg-[#a52627]`}>Reject</button>
                        </div>
                      </form>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <Card title="Slot occupancy" description="Live + approved vs capacity" pad={false}>
          <ul className="divide-y divide-zinc-100">
            {slots.map((s) => {
              const used = reqs.filter((r) => r.slotId === s.id && ["live", "approved"].includes(r.status)).length;
              return (
                <li key={s.id} className="px-5 py-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-zinc-800">{s.name}<span className="ml-1.5 text-xs text-zinc-400">{s.platform === "stream" ? "NexStream" : "NexTicket"}</span></span>
                    <span className="tabular text-zinc-600">{used}/{s.capacity}</span>
                  </div>
                  <div className="mt-1.5 h-1.5 rounded-full bg-zinc-100">
                    <div className="h-1.5 rounded-full" style={{ width: `${(used / s.capacity) * 100}%`, background: s.platform === "stream" ? SERIES.stream : SERIES.tickets }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </Card>

        <Card title="Feature directly" description="Editorial pick. No fee is charged.">
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!dItemObj || !dSlot) return;
              const id = `FR-${2042 + reqs.length - initial.length}`;
              setReqs((rs) => [{ id, platform: dItemObj.platform, itemId: dItemObj.id, itemTitle: dItemObj.title, requester: "Nexventures (editorial)", requesterId: "admin", slotId: dSlot, weeks: dWeeks, start: "2026-12-31", fee: 0, paid: true, status: "approved", submitted: "2026-12-30" }, ...rs]);
              setTab("approved");
              flash(`${dItemObj.title} featured`);
              setDSlot("");
            }}
          >
            <div>
              <label className={label} htmlFor="d-item">Event or stream</label>
              <select id="d-item" value={dItem} onChange={(e) => { setDItem(e.target.value); setDSlot(""); }} className={input} required>
                <option value="">Choose…</option>
                <optgroup label="NexStream">{items.filter((i) => i.platform === "stream").map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}</optgroup>
                <optgroup label="NexTicket">{items.filter((i) => i.platform === "tickets").map((i) => <option key={i.id} value={i.id}>{i.title}</option>)}</optgroup>
              </select>
            </div>
            <div className="grid grid-cols-[1fr_88px] gap-2">
              <div>
                <label className={label} htmlFor="d-slot">Slot</label>
                <select id="d-slot" value={dSlot} onChange={(e) => setDSlot(e.target.value)} className={input} required>
                  <option value="">Choose…</option>
                  {dSlots.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className={label} htmlFor="d-weeks">Weeks</label>
                <input id="d-weeks" type="number" min={1} max={8} value={dWeeks} onChange={(e) => setDWeeks(Number(e.target.value))} className={input} />
              </div>
            </div>
            <button type="submit" className={`${btn} ${accentBtn.admin} w-full`}>Feature</button>
          </form>
        </Card>
      </div>

      {toast && (
        <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm text-white shadow-lg">{toast}</div>
      )}
    </div>
  );
}
