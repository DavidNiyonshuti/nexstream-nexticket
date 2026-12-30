import type { Metadata } from "next";
import { PageHeader } from "@/components/dash/ui";
import { allEventStats, allStreamStats } from "@/lib/dash-data";
import { Catalogue, type Row } from "./Catalogue";

export const metadata: Metadata = { title: "Catalogue" };

/** Every event and stream on both platforms, in one sortable table. */
export default function CataloguePage() {
  const rows: Row[] = [
    ...allStreamStats.map((s): Row => ({
      key: `s-${s.id}`, platform: "stream", id: s.id, title: s.title, owner: s.owner, status: s.status,
      category: s.category, date: s.startsAt, gross: s.gross, platform_take: s.platform, audience: s.views, href: `/stream/title/${s.id}`,
    })),
    ...allEventStats.map((e): Row => ({
      key: `e-${e.id}`, platform: "tickets", id: e.id, title: e.title, owner: e.owner, status: e.ended ? "ended" : "onsale",
      category: e.category, date: e.date, gross: e.gross, platform_take: e.fees + e.commission, audience: e.sold, href: `/tickets/event/${e.id}`,
    })),
  ];
  return (
    <>
      <PageHeader title="Catalogue" description={`${rows.length} events and streams across NexStream and NexTicket.`} />
      <Catalogue rows={rows} />
    </>
  );
}
