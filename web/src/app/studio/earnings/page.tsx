import type { Metadata } from "next";
import { Smartphone } from "lucide-react";
import { Card, Kpi, PageHeader, StatusBadge, Table, Td, Th, btnSecondary } from "@/components/dash/ui";
import { BarList, Columns, SplitBar } from "@/components/dash/charts";
import { SERIES } from "@/components/dash/palette";
import { days, dayLabel, fmtRwf, fmtRwfShort, myStreamPayouts, myStreams } from "@/lib/dash-data";
import { keep, lifetimeNet, myNetDaily, passRevenue, pendingPayout, tipRevenue } from "@/lib/studio-data";

export const metadata: Metadata = { title: "Earnings" };

export default function StudioEarnings() {
  const available = Math.round(myNetDaily.slice(-7).reduce((a, b) => a + b, 0));
  const byStream = myStreams
    .filter((s) => s.net > 0)
    .sort((a, b) => b.net - a.net)
    .map((s) => ({ label: s.title, value: s.net, sub: s.status === "upcoming" ? "pre-sales" : undefined }));

  return (
    <>
      <PageHeader title="Earnings" description="Amounts are your share, after the platform fee." actions={<button className={btnSecondary}>Export CSV</button>} />

      <div className="grid gap-3 sm:grid-cols-3">
        <Kpi label="Available to pay out" value={fmtRwf(available)} hint="Next payout Monday" />
        <Kpi label="Pending" value={fmtRwf(pendingPayout)} hint="Processing and scheduled" />
        <Kpi label="Lifetime net" value={fmtRwfShort(lifetimeNet)} hint={`${myStreams.length} streams`} />
      </div>

      <Card title="Net earnings, last 90 days" className="mt-4">
        <Columns values={myNetDaily} labels={days.map(dayLabel)} color={SERIES.stream} title="Net earnings per day, last 90 days" />
      </Card>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card title="Where it comes from" description="Gross, before fees">
          <SplitBar parts={[
            { label: "Stream passes", value: passRevenue, color: SERIES.stream },
            { label: "Tips", value: tipRevenue, color: "#257de0" },
          ]} />
          <p className="mt-4 border-t border-zinc-100 pt-3 text-xs text-zinc-500">
            NexStream keeps {Math.round((1 - keep) * 100)}% of passes and tips to cover streaming, payments and support. You keep {Math.round(keep * 100)}%.
          </p>
        </Card>
        <Card title="Net by stream">
          <BarList data={byStream} color={SERIES.stream} title="Net earnings by stream" />
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_320px]">
        <Card title="Payouts" pad={false}>
          <Table>
            <thead><tr><Th>Payout</Th><Th>Date</Th><Th>Method</Th><Th>Status</Th><Th right>Amount</Th></tr></thead>
            <tbody>
              {myStreamPayouts.map((p) => (
                <tr key={p.id}>
                  <Td className="font-mono text-xs">{p.id}</Td>
                  <Td className="whitespace-nowrap">{p.date}</Td>
                  <Td className="whitespace-nowrap">{p.method}</Td>
                  <Td><StatusBadge status={p.status} /></Td>
                  <Td right>{fmtRwf(p.amount)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
        <Card title="Payout method">
          <div className="flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-lg border border-zinc-200"><Smartphone className="size-4 text-zinc-600" /></span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium">MTN MoMo ••5521</p>
              <p className="text-xs text-zinc-500">Weekly, every Monday</p>
            </div>
          </div>
          <button className={`${btnSecondary} mt-4 w-full`}>Change method</button>
        </Card>
      </div>
    </>
  );
}
