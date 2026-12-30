"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { Badge, Empty, StatusBadge, Table, Td, Th, btnSecondary, input } from "@/components/dash/ui";
import { fmtRwf } from "@/lib/dash-data";
import { ago, type Order } from "@/lib/hub-data";

export function OrdersTable({ orders, events }: { orders: Order[]; events: { id: string; title: string }[] }) {
  const [q, setQ] = useState("");
  const [eventId, setEventId] = useState("all");
  const [status, setStatus] = useState("all");

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return orders.filter((o) =>
      (eventId === "all" || o.eventId === eventId) &&
      (status === "all" || o.status === status) &&
      (!s || `${o.id} ${o.buyer} ${o.email}`.toLowerCase().includes(s)));
  }, [orders, q, eventId, status]);

  const paid = rows.filter((o) => o.status === "Paid");
  const totalQty = paid.reduce((n, o) => n + o.qty, 0);
  const totalAmt = paid.reduce((n, o) => n + o.amount, 0);

  function exportCsv() {
    const head = ["Order", "Time", "Buyer", "Email", "Event", "Tier", "Qty", "Amount (RWF)", "Status", "Checked in"];
    const esc = (v: string | number | boolean) => `"${String(v).replace(/"/g, '""')}"`;
    const lines = [head, ...rows.map((o) => [o.id, o.time, o.buyer, o.email, o.eventTitle, o.tier, o.qty, o.amount, o.status, o.checkedIn ? "yes" : "no"])]
      .map((r) => r.map(esc).join(","));
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `nexticket-orders-${eventId}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white">
      <div className="flex flex-col gap-2 border-b border-zinc-100 p-3 md:flex-row md:items-center">
        <label className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
          <input className={`${input} pl-8`} placeholder="Search order, buyer or email" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search orders" />
        </label>
        <select className={`${input} md:w-56`} value={eventId} onChange={(e) => setEventId(e.target.value)} aria-label="Event">
          <option value="all">All events</option>
          {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
        </select>
        <select className={`${input} md:w-36`} value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Status">
          <option value="all">Any status</option>
          <option value="Paid">Paid</option>
          <option value="Refunded">Refunded</option>
        </select>
        <button className={btnSecondary} onClick={exportCsv} disabled={!rows.length}><Download className="size-4" />Export CSV</button>
      </div>
      {rows.length === 0 ? (
        <div className="p-5"><Empty title="No orders match">Try another search or filter.</Empty></div>
      ) : (
        <Table>
          <thead>
            <tr><Th>Order</Th><Th>Buyer</Th><Th>Event</Th><Th>Tier</Th><Th right>Qty</Th><Th right>Amount</Th><Th>Status</Th></tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className="hover:bg-zinc-50/60">
                <Td className="font-mono text-xs text-zinc-500">{o.id}<span className="block font-sans text-zinc-400">{ago(o.time)}</span></Td>
                <Td><span className="text-zinc-900">{o.buyer}</span><span className="block text-xs text-zinc-400">{o.email}</span></Td>
                <Td><span className="block max-w-[200px] truncate">{o.eventTitle}</span></Td>
                <Td>{o.tier}</Td>
                <Td right>{o.qty}</Td>
                <Td right className="text-zinc-900">{fmtRwf(o.amount)}</Td>
                <Td>{o.status === "Paid" ? <StatusBadge status="paid" /> : <Badge tone="bad">Refunded</Badge>}</Td>
              </tr>
            ))}
            <tr className="bg-zinc-50/60">
              <Td className="font-medium text-zinc-900">{rows.length} orders</Td>
              <Td /><Td /><Td className="text-xs text-zinc-500">Paid only</Td>
              <Td right className="font-medium text-zinc-900">{totalQty}</Td>
              <Td right className="font-medium text-zinc-900">{fmtRwf(totalAmt)}</Td>
              <Td />
            </tr>
          </tbody>
        </Table>
      )}
    </div>
  );
}
