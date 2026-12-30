import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Countdown } from "@/components/Countdown";
import { BarList, Columns } from "@/components/dash/charts";
import { SERIES } from "@/components/dash/palette";
import { Badge, Card, Kpi, PageHeader, StatusBadge, Table, Td, Th, btnSecondary } from "@/components/dash/ui";
import { FEES, dayLabel, days, fmtNum, fmtRwf, fmtRwfShort, myEvents, myTicketDaily, windowCompare } from "@/lib/dash-data";
import { ago, fmtDateTime, recentOrders } from "@/lib/hub-data";

export default function HubOverview() {
  const sales = windowCompare(myTicketDaily, 30);
  const soldTotal = myEvents.reduce((n, e) => n + e.sold, 0);
  const grossTotal = myEvents.reduce((n, e) => n + e.gross, 0);
  const net30 = Math.round(sales.cur * (1 - FEES.ticketCommission));
  const ended = myEvents.filter((e) => e.ended);
  const checkRate = ended.reduce((n, e) => n + e.checkIns, 0) / Math.max(1, ended.reduce((n, e) => n + e.sold, 0));
  const upcoming = myEvents.filter((e) => !e.ended).sort((a, b) => a.date.localeCompare(b.date));
  const next = upcoming[0];

  return (
    <>
      <PageHeader
        title="Overview"
        description="Nex Live · ticket sales across your events"
        actions={<Link href="/hub/events" className={btnSecondary}>All events</Link>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Gross sales · 30 days" value={fmtRwfShort(sales.cur)} delta={sales.delta} />
        <Kpi label="Tickets sold · all events" value={fmtNum(soldTotal)} hint={`${myEvents.length} events`} />
        <Kpi label="Net after 3% commission · 30 days" value={fmtRwfShort(net30)} hint="Paid out weekly" />
        <Kpi label="Check-in rate · ended events" value={`${Math.round(checkRate * 100)}%`} hint={`${ended.length} ended`} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="Sales, last 30 days" description="Gross ticket revenue per day" className="lg:col-span-2">
          <Columns values={myTicketDaily.slice(-30)} labels={days.slice(-30).map(dayLabel)} color={SERIES.tickets} title="Ticket sales per day, last 30 days" />
        </Card>

        {next ? (
          <Card title="Next event" action={<StatusBadge status="onsale" />}>
            <p className="text-sm font-medium text-zinc-900">{next.title}</p>
            <p className="mt-0.5 text-xs text-zinc-500">{fmtDateTime(next.date)} · {next.venue}</p>
            <div className="mt-4 rounded-lg border border-zinc-200 px-3 py-2.5">
              <p className="text-xs text-zinc-500">Doors open in</p>
              <Countdown to={next.date} variant="inline" className="mt-0.5 block text-lg font-semibold text-zinc-900" />
            </div>
            <div className="mt-4">
              <div className="mb-1.5 flex justify-between text-xs">
                <span className="text-zinc-500">Sold</span>
                <span className="tabular font-medium text-zinc-900">{fmtNum(next.sold)} / {fmtNum(next.capacity)}</span>
              </div>
              <div className="h-1.5 rounded-full bg-zinc-100">
                <div className="h-1.5 rounded-full" style={{ width: `${(next.sold / next.capacity) * 100}%`, background: SERIES.tickets }} />
              </div>
              <p className="mt-1.5 text-xs text-zinc-500">{Math.round((next.sold / next.capacity) * 100)}% sell-through · {fmtRwfShort(next.gross)} gross</p>
            </div>
            <Link href={`/hub/events/${next.id}`} className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-zinc-900 hover:underline">
              Manage event <ArrowRight className="size-3.5" />
            </Link>
          </Card>
        ) : null}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-5">
        <Card title="Top events by revenue" description={`${fmtRwfShort(grossTotal)} gross, all time`} className="lg:col-span-2">
          <BarList
            data={[...myEvents].sort((a, b) => b.gross - a.gross).map((e) => ({ label: e.title, value: e.gross, sub: e.ended ? "ended" : undefined }))}
            color={SERIES.tickets}
            title="Gross revenue by event"
          />
        </Card>

        <Card title="Recent orders" action={<Link href="/hub/orders" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">View all</Link>} pad={false} className="lg:col-span-3">
          <Table>
            <thead>
              <tr><Th>Order</Th><Th>Buyer</Th><Th>Event</Th><Th right>Qty</Th><Th right>Amount</Th><Th>Status</Th></tr>
            </thead>
            <tbody>
              {recentOrders.map((o) => (
                <tr key={o.id} className="hover:bg-zinc-50/60">
                  <Td className="font-mono text-xs text-zinc-500">{o.id}<span className="block font-sans text-zinc-400">{ago(o.time)}</span></Td>
                  <Td className="text-zinc-900">{o.buyer}</Td>
                  <Td><span className="block max-w-[180px] truncate">{o.eventTitle}</span><span className="text-xs text-zinc-400">{o.tier}</span></Td>
                  <Td right>{o.qty}</Td>
                  <Td right className="text-zinc-900">{fmtRwf(o.amount)}</Td>
                  <Td>{o.status === "Paid" ? <StatusBadge status="paid" /> : <Badge tone="bad">Refunded</Badge>}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
      </div>
    </>
  );
}
