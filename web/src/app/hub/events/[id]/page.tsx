import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, LayoutGrid, Pencil, Radio, ScanLine, Share2 } from "lucide-react";
import { SERIES } from "@/components/dash/palette";
import { Badge, Card, Kpi, PageHeader, StatusBadge, Table, Td, Th, btnSecondary } from "@/components/dash/ui";
import { FEES, fmtNum, fmtRwf, fmtRwfShort, myEvents, myStreams } from "@/lib/dash-data";
import { byId as eventById } from "@/lib/tickets-data";
import { getPlan } from "@/lib/venues";
import { ago, fmtDateTime, ordersForEvent } from "@/lib/hub-data";

export function generateStaticParams() {
  return myEvents.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: PageProps<"/hub/events/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: myEvents.find((e) => e.id === id)?.title ?? "Event" };
}

async function EventDetail({ params }: { params: PageProps<"/hub/events/[id]">["params"] }) {
  const { id } = await params;
  const e = myEvents.find((x) => x.id === id);
  const ev = eventById(id);
  if (!e || !ev) notFound();
  const plan = getPlan(id);
  const orders = ordersForEvent(id);
  const linkedStream = ev.streamId ? myStreams.find((s) => s.id === ev.streamId) : undefined;
  const sellThrough = e.sold / Math.max(1, e.capacity);

  return (
    <>
      <Link href="/hub/events" className="mb-3 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft className="size-3.5" />Events
      </Link>
      <PageHeader
        title={e.title}
        description={`${fmtDateTime(e.date)} · ${e.venue}`}
        actions={
          <>
            <StatusBadge status={e.ended ? "ended" : "onsale"} />
            <Link href={`/tickets/event/${e.id}`} className={btnSecondary}><ExternalLink className="size-4" />View page</Link>
            <button className={btnSecondary}><Pencil className="size-4" />Edit</button>
            <button className={btnSecondary} aria-label="Share"><Share2 className="size-4" /></button>
          </>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Gross sales" value={fmtRwfShort(e.gross)} hint={`${fmtRwf(e.fees)} buyer fees`} />
        <Kpi label="Tickets sold" value={fmtNum(e.sold)} hint={`of ${fmtNum(e.capacity)} · ${Math.round(sellThrough * 100)}%`} />
        <Kpi label="Your net" value={fmtRwfShort(e.net)} hint={`after ${FEES.ticketCommission * 100}% commission`} />
        <Kpi label="Checked in" value={e.ended ? fmtNum(e.checkIns) : "—"} hint={e.ended ? `${Math.round((e.checkIns / Math.max(1, e.sold)) * 100)}% of sold` : "Opens on event day"} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card title="Sales by tier" pad={false} className="lg:col-span-2">
          <Table>
            <thead>
              <tr><Th>Tier</Th><Th right>Price</Th><Th>Sold</Th><Th right>Revenue</Th></tr>
            </thead>
            <tbody>
              {e.byTier.map((t) => (
                <tr key={t.name}>
                  <Td className="font-medium text-zinc-900">{t.name}</Td>
                  <Td right>{fmtRwf(t.price)}</Td>
                  <Td>
                    <div className="flex min-w-[160px] items-center gap-2.5">
                      <div className="h-1.5 flex-1 rounded-full bg-zinc-100">
                        <div className="h-1.5 rounded-full" style={{ width: `${(t.sold / Math.max(1, t.capacity)) * 100}%`, background: SERIES.tickets }} />
                      </div>
                      <span className="tabular w-20 text-right text-xs text-zinc-600">{fmtNum(t.sold)}/{fmtNum(t.capacity)}</span>
                    </div>
                  </Td>
                  <Td right className="text-zinc-900">{fmtRwf(t.sold * t.price)}</Td>
                </tr>
              ))}
              <tr className="bg-zinc-50/60">
                <Td className="font-medium text-zinc-900">Total</Td><Td /><Td className="tabular text-xs text-zinc-600">{fmtNum(e.sold)} sold</Td>
                <Td right className="font-medium text-zinc-900">{fmtRwf(e.gross)}</Td>
              </tr>
            </tbody>
          </Table>
        </Card>

        <div className="space-y-4">
          <Card title="Check-in">
            {e.ended ? (
              <>
                <p className="text-sm text-zinc-700"><span className="font-semibold text-zinc-900">{fmtNum(e.checkIns)}</span> of {fmtNum(e.sold)} tickets scanned</p>
                <div className="mt-3 h-1.5 rounded-full bg-zinc-100">
                  <div className="h-1.5 rounded-full" style={{ width: `${(e.checkIns / Math.max(1, e.sold)) * 100}%`, background: SERIES.tickets }} />
                </div>
                <p className="mt-2 text-xs text-zinc-500">{fmtNum(e.sold - e.checkIns)} no-shows</p>
              </>
            ) : (
              <div className="flex gap-3">
                <ScanLine className="mt-0.5 size-5 shrink-0 text-zinc-400" />
                <p className="text-sm text-zinc-600">Scan QR at the door with the NexTicket Organizer app. Add scanners in <Link href="/hub/settings" className="font-medium text-zinc-900 underline underline-offset-4">Settings</Link>.</p>
              </div>
            )}
          </Card>

          {plan && (
            <Card title="Seat map">
              <div className="flex gap-3">
                <LayoutGrid className="mt-0.5 size-5 shrink-0 text-zinc-400" />
                <div className="text-sm">
                  <p className="text-zinc-700">{plan.venue} · {plan.sections.length} sections, reserved seating on.</p>
                  <Link href={`/tickets/event/${e.id}#tickets`} className="mt-1 inline-flex items-center gap-1 font-medium text-zinc-900 hover:underline">Open seat picker <ExternalLink className="size-3.5" /></Link>
                </div>
              </div>
            </Card>
          )}

          {ev.streamId && (
            <Card title="Streaming on NexStream">
              <div className="flex gap-3">
                <Radio className="mt-0.5 size-5 shrink-0 text-zinc-400" />
                <div className="text-sm">
                  <p className="text-zinc-700">{linkedStream ? `${linkedStream.access === "paid" ? `Paid pass · ${fmtRwf(linkedStream.passPrice)}` : "Free stream"} · ${fmtNum(linkedStream.views)} views` : "Linked stream"}</p>
                  <Link
                    href={linkedStream ? `/studio/streams/${ev.streamId}` : `/stream/title/${ev.streamId}`}
                    className="mt-1 inline-flex items-center gap-1 font-medium text-zinc-900 hover:underline"
                  >
                    {linkedStream ? "Manage in Studio" : "View stream"} <ExternalLink className="size-3.5" />
                  </Link>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      <Card title="Orders" description={`${orders.length} recent orders`} pad={false} className="mt-4"
        action={<Link href="/hub/orders" className="text-sm font-medium text-zinc-600 hover:text-zinc-900">All orders</Link>}>
        <Table>
          <thead>
            <tr><Th>Order</Th><Th>Buyer</Th><Th>Tier</Th><Th right>Qty</Th><Th right>Amount</Th><Th>Status</Th>{e.ended && <Th>Check-in</Th>}</tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="hover:bg-zinc-50/60">
                <Td className="font-mono text-xs text-zinc-500">{o.id}<span className="block font-sans text-zinc-400">{ago(o.time)}</span></Td>
                <Td><span className="text-zinc-900">{o.buyer}</span><span className="block text-xs text-zinc-400">{o.email}</span></Td>
                <Td>{o.tier}</Td>
                <Td right>{o.qty}</Td>
                <Td right className="text-zinc-900">{fmtRwf(o.amount)}</Td>
                <Td>{o.status === "Paid" ? <StatusBadge status="paid" /> : <Badge tone="bad">Refunded</Badge>}</Td>
                {e.ended && <Td>{o.checkedIn ? <Badge tone="good">Scanned</Badge> : <Badge>Not scanned</Badge>}</Td>}
              </tr>
            ))}
          </tbody>
        </Table>
      </Card>
    </>
  );
}

export default function Page({ params }: PageProps<"/hub/events/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-zinc-100" />}>
      <EventDetail params={params} />
    </Suspense>
  );
}
