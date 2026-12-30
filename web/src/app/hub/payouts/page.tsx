import type { Metadata } from "next";
import { Building2, Smartphone } from "lucide-react";
import { Card, Kpi, PageHeader, StatusBadge, Table, Td, Th, btnSecondary } from "@/components/dash/ui";
import { FEES, fmtRwf, fmtRwfShort, myTicketPayouts } from "@/lib/dash-data";
import { fmtDate } from "@/lib/hub-data";

export const metadata: Metadata = { title: "Payouts" };

export default function HubPayouts() {
  const scheduled = myTicketPayouts.find((p) => p.status === "scheduled");
  const processing = myTicketPayouts.filter((p) => p.status === "processing").reduce((n, p) => n + p.amount, 0);
  const lifetime = myTicketPayouts.filter((p) => p.status === "paid").reduce((n, p) => n + p.amount, 0);

  return (
    <>
      <PageHeader title="Payouts" description="Net ticket revenue is paid out weekly, every Monday." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Available balance" value={fmtRwfShort(scheduled?.amount ?? 0)} hint="Included in the next payout" />
        <Kpi label="Next payout" value={scheduled ? fmtDate(scheduled.date) : "—"} hint={scheduled?.method} />
        <Kpi label="Processing" value={fmtRwfShort(processing)} hint="Usually 1–2 business days" />
        <Kpi label="Paid out · last 8 weeks" value={fmtRwfShort(lifetime)} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="Payout history" pad={false} className="lg:col-span-2">
          <Table>
            <thead><tr><Th>Payout</Th><Th>Date</Th><Th>Method</Th><Th right>Amount</Th><Th>Status</Th></tr></thead>
            <tbody>
              {myTicketPayouts.map((p) => (
                <tr key={p.id} className="hover:bg-zinc-50/60">
                  <Td className="font-mono text-xs text-zinc-500">{p.id}</Td>
                  <Td>{fmtDate(p.date)}</Td>
                  <Td>{p.method}</Td>
                  <Td right className="text-zinc-900">{fmtRwf(p.amount)}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <div className="space-y-4">
          <Card title="Payout method" action={<button className={btnSecondary}>Change</button>}>
            <div className="flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg border border-zinc-200"><Smartphone className="size-4 text-zinc-500" /></span>
              <div className="text-sm">
                <p className="font-medium text-zinc-900">MTN MoMo ••5521</p>
                <p className="text-zinc-500">Primary · Aline Mukamana</p>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <span className="flex size-9 items-center justify-center rounded-lg border border-zinc-200"><Building2 className="size-4 text-zinc-500" /></span>
              <div className="text-sm">
                <p className="font-medium text-zinc-900">I&amp;M Bank ••41</p>
                <p className="text-zinc-500">Used above RWF 5,000,000</p>
              </div>
            </div>
          </Card>

          <Card title="How fees work">
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-zinc-600">Service fee (paid by buyer)</dt><dd className="tabular text-zinc-900">{FEES.ticketServiceFee * 100}%</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-zinc-600">Commission (paid by you)</dt><dd className="tabular text-zinc-900">{FEES.ticketCommission * 100}%</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-zinc-600">Free tickets</dt><dd className="text-zinc-900">No fees</dd></div>
            </dl>
            <p className="mt-3 border-t border-zinc-100 pt-3 text-xs text-zinc-500">
              Example: a RWF 10,000 ticket costs the buyer RWF 10,500. You receive RWF 9,700.
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
