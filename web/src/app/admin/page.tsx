import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, Kpi, PageHeader, StatusBadge, Table, Td, Th, TextLink, btnSecondary } from "@/components/dash/ui";
import { LineChart } from "@/components/dash/charts";
import { SERIES } from "@/components/dash/palette";
import {
  dayLabel, days, featureRequests, fmtNum, fmtRwf, fmtRwfShort, partnerTotals, partners, platformDaily,
  platformRevenueDaily, slotById, windowCompare,
} from "@/lib/dash-data";

export const metadata: Metadata = { title: "Overview" };

export default function AdminOverview() {
  const gmvS = windowCompare(platformDaily.stream), gmvT = windowCompare(platformDaily.tickets);
  const revS = windowCompare(platformRevenueDaily.stream), revT = windowCompare(platformRevenueDaily.tickets);
  const gmv = gmvS.cur + gmvT.cur, gmvPrev = gmvS.prev + gmvT.prev;
  const rev = revS.cur + revT.cur, revPrev = revS.prev + revT.prev;
  const featuringRev = featureRequests.filter((r) => r.paid && ["approved", "live"].includes(r.status)).reduce((n, r) => n + r.fee, 0);
  const pendingFeat = featureRequests.filter((r) => r.status === "pending");
  const pendingPartners = partners.filter((p) => p.status === "pending");
  const creators = partnerTotals("creator").slice(0, 5);
  const organizers = partnerTotals("organizer").slice(0, 5);
  const labels = days.map(dayLabel);

  return (
    <>
      <PageHeader
        title="Overview"
        description="Both platforms, last 30 days unless noted."
        actions={<Link href="/admin/compare" className={btnSecondary}>Compare earnings <ArrowRight className="size-4" /></Link>}
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Gross volume" value={fmtRwfShort(gmv)} delta={((gmv - gmvPrev) / gmvPrev) * 100} />
        <Kpi label="Platform revenue" value={fmtRwfShort(rev)} delta={((rev - revPrev) / revPrev) * 100} />
        <Kpi label="Featuring revenue" value={fmtRwfShort(featuringRev)} hint={`${featureRequests.filter((r) => r.status === "live").length} placements live`} />
        <Kpi label="Active partners" value={fmtNum(partners.filter((p) => p.status === "active").length)} hint={`${pendingPartners.length} applications waiting`} />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_360px]">
        <Card title="Platform revenue by day" description="What Nexventures keeps: 20% of NexStream sales; 5% service fee + 3% commission on NexTicket.">
          <LineChart
            title="Platform revenue per day, last 90 days"
            labels={labels}
            series={[
              { name: "NexTicket", color: SERIES.tickets, values: platformRevenueDaily.tickets },
              { name: "NexStream", color: SERIES.stream, values: platformRevenueDaily.stream },
            ]}
          />
        </Card>

        <Card title="Needs review" action={<span className="text-xs text-zinc-500">{pendingFeat.length + pendingPartners.length} open</span>} pad={false}>
          <ul className="divide-y divide-zinc-100">
            {pendingFeat.map((r) => (
              <li key={r.id}>
                <Link href="/admin/featuring" className="flex items-start gap-3 px-5 py-3 hover:bg-zinc-50">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ background: r.platform === "stream" ? SERIES.stream : SERIES.tickets }} aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-zinc-900">{r.itemTitle}</span>
                    <span className="block text-xs text-zinc-500">{slotById(r.slotId).name} · {r.weeks} wk · {r.paid ? fmtRwf(r.fee) : "Waiver requested"}</span>
                  </span>
                  <StatusBadge status="pending" />
                </Link>
              </li>
            ))}
            {pendingPartners.map((p) => (
              <li key={p.id}>
                <Link href="/admin/partners" className="flex items-start gap-3 px-5 py-3 hover:bg-zinc-50">
                  <span className="mt-1.5 size-2 shrink-0 rounded-full bg-zinc-400" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-zinc-900">{p.name}</span>
                    <span className="block text-xs text-zinc-500">Wants to be {p.kind === "creator" ? "a creator" : "an organiser"}</span>
                  </span>
                  <StatusBadge status="pending" />
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {[{ title: "Top creators", sub: "NexStream", rows: creators, audience: "Views" }, { title: "Top organisers", sub: "NexTicket", rows: organizers, audience: "Tickets" }].map((t) => (
          <Card key={t.title} title={t.title} description={`${t.sub}, all time`} action={<TextLink href="/admin/compare">See all</TextLink>} pad={false}>
            <Table fit>
              <thead><tr><Th>Partner</Th><Th right>{t.audience}</Th><Th right>Gross</Th><Th right>Platform</Th></tr></thead>
              <tbody>
                {t.rows.map((r) => (
                  <tr key={r.partner.id}>
                    <Td><span className="font-medium text-zinc-900">{r.partner.name}</span><span className="ml-2 text-xs text-zinc-400">{r.items} {r.items === 1 ? "item" : "items"}</span></Td>
                    <Td right>{fmtNum(r.audience)}</Td>
                    <Td right>{fmtRwfShort(r.gross)}</Td>
                    <Td right>{fmtRwfShort(r.platform)}</Td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        ))}
      </div>
    </>
  );
}
