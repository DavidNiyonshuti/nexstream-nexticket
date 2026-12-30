"use client";

import { useState } from "react";
import { BadgeCheck, Check, X } from "lucide-react";
import { Badge, Empty, StatusBadge, accentBtn, btn, btnSecondary } from "@/components/dash/ui";
import type { Partner } from "@/lib/dash-data";

type Row = Partner & { items: number; gross: number };
const TABS = [["applications", "Applications"], ["creator", "Creators"], ["organizer", "Organisers"]] as const;
const dateFmt = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso));
const short = (n: number) => (n >= 1e6 ? `RWF ${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `RWF ${Math.round(n / 1e3)}K` : n ? `RWF ${n}` : "–");

export function PartnersTable({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [tab, setTab] = useState<(typeof TABS)[number][0]>("applications");
  const [toast, setToast] = useState("");
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2200); };
  const patch = (id: string, p: Partial<Row>) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...p } : r)));

  const list = tab === "applications" ? rows.filter((r) => r.status === "pending") : rows.filter((r) => r.kind === tab && r.status !== "pending");
  const counts = { applications: rows.filter((r) => r.status === "pending").length, creator: rows.filter((r) => r.kind === "creator" && r.status !== "pending").length, organizer: rows.filter((r) => r.kind === "organizer" && r.status !== "pending").length };

  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
      <div className="flex gap-1 overflow-x-auto border-b border-zinc-100 px-3 pt-2" role="tablist">
        {TABS.map(([k, l]) => (
          <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)}
            className={`-mb-px inline-flex items-center gap-1.5 whitespace-nowrap border-b-2 px-3 pb-2.5 pt-1.5 text-sm ${tab === k ? "border-zinc-900 font-medium text-zinc-900" : "border-transparent text-zinc-500 hover:text-zinc-800"}`}>
            {l}<span className="rounded bg-zinc-100 px-1.5 text-xs tabular text-zinc-600">{counts[k]}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="p-5"><Empty title="Nothing here">New applications show up in this tab.</Empty></div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-left text-sm">
            <thead>
              <tr className="text-xs text-zinc-500">
                <th scope="col" className="border-b border-zinc-200 bg-zinc-50/60 px-5 py-2.5 font-medium">Partner</th>
                <th scope="col" className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 font-medium">{tab === "applications" ? "Applying as" : "Status"}</th>
                <th scope="col" className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 font-medium">{tab === "applications" ? "Applied" : "Joined"}</th>
                {tab !== "applications" && <th scope="col" className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 text-right font-medium">Items</th>}
                {tab !== "applications" && <th scope="col" className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 text-right font-medium">Gross</th>}
                <th scope="col" className="border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {list.map((r) => (
                <tr key={r.id}>
                  <td className="border-b border-zinc-100 px-5 py-3">
                    <div className="flex items-center gap-3">
                      <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-xs font-semibold text-zinc-700">{r.name.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 font-medium text-zinc-900">{r.name}{r.verified && <BadgeCheck className="size-4 text-[#1b64be]" aria-label="Verified" />}</p>
                        <p className="truncate text-xs text-zinc-500">{r.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="border-b border-zinc-100 px-4 py-3">
                    {tab === "applications" ? <Badge>{r.kind === "creator" ? "Creator (NexStream)" : "Organiser (NexTicket)"}</Badge> : <StatusBadge status={r.status} />}
                  </td>
                  <td className="whitespace-nowrap border-b border-zinc-100 px-4 py-3 text-zinc-600">{dateFmt(r.joined)}</td>
                  {tab !== "applications" && <td className="tabular border-b border-zinc-100 px-4 py-3 text-right text-zinc-700">{r.items}</td>}
                  {tab !== "applications" && <td className="tabular border-b border-zinc-100 px-4 py-3 text-right font-medium text-zinc-900">{short(r.gross)}</td>}
                  <td className="border-b border-zinc-100 px-4 py-3">
                    <div className="flex justify-end gap-2">
                      {tab === "applications" ? (
                        <>
                          <button className={btnSecondary} onClick={() => { patch(r.id, { status: "suspended" }); flash(`${r.name} declined`); }}><X className="size-4" />Decline</button>
                          <button className={`${btn} ${accentBtn.admin}`} onClick={() => { patch(r.id, { status: "active" }); flash(`${r.name} approved`); }}><Check className="size-4" />Approve</button>
                        </>
                      ) : (
                        <>
                          <button className={btnSecondary} onClick={() => patch(r.id, { verified: !r.verified })}>{r.verified ? "Unverify" : "Verify"}</button>
                          <button className={btnSecondary} onClick={() => patch(r.id, { status: r.status === "suspended" ? "active" : "suspended" })}>{r.status === "suspended" ? "Reinstate" : "Suspend"}</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {toast && <div role="status" className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm text-white shadow-lg">{toast}</div>}
    </div>
  );
}
