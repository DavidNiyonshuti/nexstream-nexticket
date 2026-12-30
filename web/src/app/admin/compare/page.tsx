import type { Metadata } from "next";
import { Card, Kpi, PageHeader, Table, Td, Th } from "@/components/dash/ui";
import { LineChart, SplitBar } from "@/components/dash/charts";
import { SERIES } from "@/components/dash/palette";
import {
  allEventStats, allStreamStats, dayLabel, days, featureRequests, fmtNum, fmtRwfShort, partnerTotals, platformDaily,
  platformRevenueDaily,
} from "@/lib/dash-data";
import { Comparator, type CItem } from "./Comparator";

export const metadata: Metadata = { title: "Compare earnings" };

/** Roll 90 daily points into 13 weekly sums (last point = this week). */
function weekly(values: number[]) {
  const out: number[] = [];
  for (let end = values.length; end > 0 && out.length < 13; end -= 7) out.unshift(values.slice(Math.max(0, end - 7), end).reduce((a, b) => a + b, 0));
  return out;
}
const weekLabels = (() => {
  const out: string[] = [];
  for (let end = days.length; end > 0 && out.length < 13; end -= 7) out.unshift(`w/e ${dayLabel(days[end - 1])}`);
  return out;
})();

export default function ComparePage() {
  const totS = allStreamStats.reduce((n, s) => n + s.gross, 0);
  const totT = allEventStats.reduce((n, e) => n + e.gross, 0);
  const takeS = allStreamStats.reduce((n, s) => n + s.platform, 0);
  const fees = allEventStats.reduce((n, e) => n + e.fees, 0);
  const comm = allEventStats.reduce((n, e) => n + e.commission, 0);
  const featuring = featureRequests.filter((r) => r.paid && ["approved", "live"].includes(r.status)).reduce((n, r) => n + r.fee, 0);

  const items: CItem[] = [
    ...allStreamStats.filter((s) => s.status !== "upcoming").map((s) => ({
      key: `s-${s.id}`, platform: "stream" as const, title: s.title, owner: s.owner, gross: s.gross, platform_take: s.platform,
      partner_net: s.net, audience: s.views, perHead: s.views ? s.gross / s.views : 0, date: s.startsAt,
    })),
    ...allEventStats.map((e) => ({
      key: `e-${e.id}`, platform: "tickets" as const, title: e.title, owner: e.owner, gross: e.gross, platform_take: e.fees + e.commission,
      partner_net: e.net, audience: e.sold, perHead: e.sold ? e.gross / e.sold : 0, date: e.date,
    })),
  ];
  const creators = partnerTotals("creator");
  const organizers = partnerTotals("organizer");

  return (
    <>
      <PageHeader title="Compare earnings" description="NexStream against NexTicket, partner against partner, item against item." />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="NexStream gross, all time" value={fmtRwfShort(totS)} hint={`${allStreamStats.length} streams`} />
        <Kpi label="NexTicket gross, all time" value={fmtRwfShort(totT)} hint={`${allEventStats.length} events`} />
        <Kpi label="NexStream platform revenue" value={fmtRwfShort(takeS)} hint="20% share" />
        <Kpi label="NexTicket platform revenue" value={fmtRwfShort(fees + comm)} hint="5% fee + 3% commission" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card title="Gross volume by week" description="Last 13 weeks">
          <LineChart title="Gross volume by week, NexStream vs NexTicket" labels={weekLabels} series={[
            { name: "NexTicket", color: SERIES.tickets, values: weekly(platformDaily.tickets) },
            { name: "NexStream", color: SERIES.stream, values: weekly(platformDaily.stream) },
          ]} height={220} />
        </Card>
        <Card title="Platform revenue by week" description="What Nexventures keeps">
          <LineChart title="Platform revenue by week, NexStream vs NexTicket" labels={weekLabels} series={[
            { name: "NexTicket", color: SERIES.tickets, values: weekly(platformRevenueDaily.tickets) },
            { name: "NexStream", color: SERIES.stream, values: weekly(platformRevenueDaily.stream) },
          ]} height={220} />
        </Card>
      </div>

      <Card title="Where platform revenue comes from" description="All time" className="mt-4">
        {/* categorical slots in validated order: blue, orange, aqua, yellow */}
        <SplitBar parts={[
          { label: "Featuring fees", value: featuring, color: "#257de0" },
          { label: "NexStream share", value: takeS, color: SERIES.stream },
          { label: "NexTicket service fees", value: fees, color: SERIES.tickets },
          { label: "NexTicket commission", value: comm, color: "#f2a600" },
        ]} />
      </Card>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {[{ title: "Creators", rows: creators, unit: "views" }, { title: "Organisers", rows: organizers, unit: "tickets" }].map((t) => (
          <Card key={t.title} title={t.title} description="Ranked by gross, all time" pad={false}>
            <Table>
              <thead><tr><Th>#</Th><Th>Partner</Th><Th right>Items</Th><Th right>Audience</Th><Th right>Gross</Th><Th right>Avg / item</Th></tr></thead>
              <tbody>
                {t.rows.map((r, i) => (
                  <tr key={r.partner.id}>
                    <Td className="w-10 tabular text-zinc-400">{i + 1}</Td>
                    <Td><span className="font-medium text-zinc-900">{r.partner.name}</span></Td>
                    <Td right>{r.items}</Td>
                    <Td right>{fmtNum(r.audience)}</Td>
                    <Td right>{fmtRwfShort(r.gross)}</Td>
                    <Td right>{fmtRwfShort(r.gross / r.items)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        ))}
      </div>

      <Card title="Compare items" description="Any events or streams, side by side" className="mt-4">
        <Comparator items={items} defaults={["e-afrobeats-festival", "s-kigali-fiesta-2026", "e-kigali-derby"]} />
      </Card>
    </>
  );
}
