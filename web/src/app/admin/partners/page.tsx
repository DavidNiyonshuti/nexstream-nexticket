import type { Metadata } from "next";
import { PageHeader } from "@/components/dash/ui";
import { allEventStats, allStreamStats, partners } from "@/lib/dash-data";
import { PartnersTable } from "./PartnersTable";

export const metadata: Metadata = { title: "Partners" };

export default function PartnersPage() {
  const rows = partners.map((p) => {
    const items = p.kind === "creator" ? allStreamStats.filter((s) => s.ownerId === p.id) : allEventStats.filter((e) => e.ownerId === p.id);
    return { ...p, items: items.length, gross: items.reduce((n, i) => n + i.gross, 0) };
  });
  return (
    <>
      <PageHeader title="Partners" description="Creators on NexStream and organisers on NexTicket. Review applications here." />
      <PartnersTable initial={rows} />
    </>
  );
}
