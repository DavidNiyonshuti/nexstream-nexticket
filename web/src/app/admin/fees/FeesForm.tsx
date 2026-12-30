"use client";

import { useState } from "react";
import { Card, accentBtn, btn, btnSecondary, input } from "@/components/dash/ui";
import { SERIES } from "@/components/dash/palette";
import type { Slot } from "@/lib/dash-data";

const rwf = (n: number) => `RWF ${Math.round(n).toLocaleString("en-US")}`;

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-zinc-900" : "bg-zinc-300"}`}>
      <span className={`absolute top-0.5 size-4 rounded-full bg-white shadow-sm transition-all ${on ? "left-[18px]" : "left-0.5"}`} />
    </button>
  );
}

export function FeesForm({ slots: initialSlots, fees: initialFees }: { slots: Slot[]; fees: { streamShare: number; serviceFee: number; commission: number } }) {
  const [slots, setSlots] = useState(initialSlots);
  const [fees, setFees] = useState(initialFees);
  const [saved, setSaved] = useState(false);
  const dirty = JSON.stringify(slots) !== JSON.stringify(initialSlots) || JSON.stringify(fees) !== JSON.stringify(initialFees);
  const set = (id: string, patch: Partial<Slot>) => { setSlots((s) => s.map((x) => (x.id === id ? { ...x, ...patch } : x))); setSaved(false); };

  // worked examples
  const pass = 5000, ticket = 20000;
  const exStream = { partner: pass * (1 - fees.streamShare / 100), platform: pass * (fees.streamShare / 100) };
  const exTicket = { buyer: ticket * (1 + fees.serviceFee / 100), partner: ticket * (1 - fees.commission / 100), platform: ticket * ((fees.serviceFee + fees.commission) / 100) };

  return (
    <form
      className="space-y-4 pb-20"
      onSubmit={(e) => { e.preventDefault(); setSaved(true); }}
    >
      {(["stream", "tickets"] as const).map((p) => (
        <Card key={p} title={p === "stream" ? "NexStream featuring slots" : "NexTicket featuring slots"} description="Price per week. Switch a slot to Free to waive it for everyone." pad={false}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead><tr className="text-left text-xs text-zinc-500">
                <th className="border-b border-zinc-200 bg-zinc-50/60 px-5 py-2.5 font-medium">Slot</th>
                <th className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 font-medium">Fee / week (RWF)</th>
                <th className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 font-medium">Free</th>
                <th className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 font-medium">Capacity</th>
              </tr></thead>
              <tbody>
                {slots.filter((s) => s.platform === p).map((s) => (
                  <tr key={s.id}>
                    <td className="border-b border-zinc-100 px-5 py-3">
                      <div className="flex items-center gap-2.5">
                        <span className="size-2 rounded-full" style={{ background: p === "stream" ? SERIES.stream : SERIES.tickets }} aria-hidden />
                        <div><p className="font-medium text-zinc-900">{s.name}</p><p className="text-xs text-zinc-500">{s.where}</p></div>
                      </div>
                    </td>
                    <td className="border-b border-zinc-100 px-4 py-3">
                      <input type="number" min={0} step={5000} value={s.feePerWeek} disabled={s.free} aria-label={`${s.name} fee per week`}
                        onChange={(e) => set(s.id, { feePerWeek: Number(e.target.value) })} className={`${input} w-36 tabular disabled:bg-zinc-50 disabled:text-zinc-400`} />
                    </td>
                    <td className="border-b border-zinc-100 px-4 py-3"><Switch on={s.free} onChange={(v) => set(s.id, { free: v })} label={`${s.name} free`} /></td>
                    <td className="border-b border-zinc-100 px-4 py-3">
                      <input type="number" min={1} max={20} value={s.capacity} aria-label={`${s.name} capacity`}
                        onChange={(e) => set(s.id, { capacity: Number(e.target.value) })} className={`${input} w-20 tabular`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ))}

      <Card title="Platform fees" description="Applied to new sales only.">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            {([
              ["streamShare", "NexStream platform share", "Of pass sales and tips"],
              ["serviceFee", "NexTicket service fee", "Added to the buyer's total"],
              ["commission", "NexTicket commission", "Deducted from the organiser's payout"],
            ] as const).map(([k, l, d]) => (
              <div key={k} className="flex items-center justify-between gap-4">
                <div><p className="text-sm font-medium text-zinc-900">{l}</p><p className="text-xs text-zinc-500">{d}</p></div>
                <label className="flex items-center gap-1.5">
                  <input type="number" min={0} max={50} step={0.5} value={fees[k]} aria-label={l}
                    onChange={(e) => { setFees((f) => ({ ...f, [k]: Number(e.target.value) })); setSaved(false); }} className={`${input} w-20 text-right tabular`} />
                  <span className="text-sm text-zinc-500">%</span>
                </label>
              </div>
            ))}
          </div>
          <div className="space-y-3 rounded-lg bg-zinc-50 p-4 text-sm">
            <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">Worked example</p>
            <div>
              <p className="font-medium text-zinc-900">{rwf(pass)} stream pass</p>
              <p className="text-zinc-600">Creator receives <b className="tabular text-zinc-900">{rwf(exStream.partner)}</b> · Nexventures keeps <b className="tabular text-zinc-900">{rwf(exStream.platform)}</b></p>
            </div>
            <div>
              <p className="font-medium text-zinc-900">{rwf(ticket)} ticket</p>
              <p className="text-zinc-600">Buyer pays <b className="tabular text-zinc-900">{rwf(exTicket.buyer)}</b> · Organiser receives <b className="tabular text-zinc-900">{rwf(exTicket.partner)}</b> · Nexventures keeps <b className="tabular text-zinc-900">{rwf(exTicket.platform)}</b></p>
            </div>
          </div>
        </div>
      </Card>

      {/* sticky save bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 bg-white/95 backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-[1280px] items-center justify-end gap-3 px-4 py-3 md:px-6">
          <p className="mr-auto text-sm text-zinc-500" role="status">{saved ? "Saved. New prices apply to new requests." : dirty ? "Unsaved changes" : "No changes"}</p>
          <button type="button" className={btnSecondary} disabled={!dirty} onClick={() => { setSlots(initialSlots); setFees(initialFees); setSaved(false); }}>Discard</button>
          <button type="submit" className={`${btn} ${accentBtn.admin}`} disabled={!dirty || saved}>Save changes</button>
        </div>
      </div>
    </form>
  );
}
