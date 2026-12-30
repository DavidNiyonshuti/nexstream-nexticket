import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Card, Kpi, PageHeader, StatusBadge, Table, Td, Th, btnSecondary, Empty } from "@/components/dash/ui";
import { Columns } from "@/components/dash/charts";
import { SERIES } from "@/components/dash/palette";
import { Countdown } from "@/components/Countdown";
import { days, dayLabel, fmtNum, fmtRwf, fmtRwfShort, myStreamPayouts, myStreams, slotById, windowCompare } from "@/lib/dash-data";
import { formatDay } from "@/lib/img";
import { myNetDaily, myRequests, myUpcoming } from "@/lib/studio-data";

export const metadata: Metadata = { title: "Overview" };

export default function StudioOverview() {
  const net = windowCompare(myNetDaily);
  const aired = myStreams.filter((s) => s.status !== "upcoming");
  const views = aired.reduce((n, s) => n + s.views, 0);
  const peak = Math.max(...aired.map((s) => s.peak));
  const passes = myStreams.reduce((n, s) => n + s.passesSold, 0);

  return (
    <>
      <PageHeader title="Overview" description="Nex Live · last 30 days" actions={<Link href="/studio/earnings" className={btnSecondary}>Earnings report</Link>} />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <Kpi label="Net earnings" value={fmtRwfShort(net.cur)} delta={net.delta} />
        <Kpi label="Views" value={fmtNum(views)} hint={`${aired.length} streams aired`} />
        <Kpi label="Peak concurrent" value={fmtNum(peak)} hint="Highest single stream" />
        <Kpi label="Passes sold" value={fmtNum(passes)} hint="Across paid streams" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_380px]">
        <Card title="Earnings, last 30 days" description="Your share after the 20% platform fee">
          <Columns values={myNetDaily.slice(-30)} labels={days.slice(-30).map(dayLabel)} color={SERIES.stream} title="Net earnings per day, last 30 days" />
        </Card>

        <Card title="Next up" action={<Link href="/studio/streams" className="text-xs font-medium text-zinc-600 hover:text-zinc-900">All streams</Link>} pad={false}>
          {myUpcoming.length === 0 ? (
            <div className="p-5"><Empty title="Nothing scheduled">Create a stream to see it here.</Empty></div>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {myUpcoming.slice(0, 4).map((s) => {
                const d = formatDay(s.startsAt);
                return (
                  <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-zinc-900">{s.title}</p>
                      <p className="text-xs text-zinc-500">{d.weekday} {d.day} {d.month}, {d.time} · <Countdown to={s.startsAt} doneLabel="Starting" className="text-zinc-700" /></p>
                    </div>
                    <Link href={`/studio/streams/${s.id}`} className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-zinc-700 hover:text-zinc-900">
                      Set up <ArrowRight className="size-3.5" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <Card title="Recent payouts" action={<Link href="/studio/earnings" className="text-xs font-medium text-zinc-600 hover:text-zinc-900">View all</Link>} pad={false}>
          <Table className="[&_table]:min-w-[480px]">
            <thead><tr><Th>Payout</Th><Th>Date</Th><Th>Status</Th><Th right>Amount</Th></tr></thead>
            <tbody>
              {myStreamPayouts.slice(0, 4).map((p) => (
                <tr key={p.id}><Td className="font-mono text-xs">{p.id}</Td><Td>{p.date}</Td><Td><StatusBadge status={p.status} /></Td><Td right>{fmtRwf(p.amount)}</Td></tr>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card title="Featuring" description="Your placement requests" action={<Link href="/studio/featuring" className="text-xs font-medium text-zinc-600 hover:text-zinc-900">Manage</Link>} pad={false}>
          <ul className="divide-y divide-zinc-100">
            {myRequests.map((r) => (
              <li key={r.id} className="flex items-center gap-3 px-5 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900">{r.itemTitle}</p>
                  <p className="text-xs text-zinc-500">{slotById(r.slotId).name} · {r.weeks} {r.weeks === 1 ? "week" : "weeks"} from {r.start}</p>
                </div>
                <StatusBadge status={r.status} />
              </li>
            ))}
          </ul>
        </Card>
      </div>
    </>
  );
}
