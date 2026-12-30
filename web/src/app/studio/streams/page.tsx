import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader, accentBtn, btn } from "@/components/dash/ui";
import { myStreams } from "@/lib/dash-data";
import { StreamsTable } from "./StreamsTable";

export const metadata: Metadata = { title: "Streams" };

const order = { live: 0, upcoming: 1, replay: 2 } as const;

export default function StudioStreams() {
  const rows = [...myStreams].sort((a, b) => order[a.status] - order[b.status] || b.startsAt.localeCompare(a.startsAt));
  return (
    <>
      <PageHeader
        title="Streams"
        description={`${rows.length} streams on Nex Live`}
        actions={<Link href="/studio/streams/new" className={`${btn} ${accentBtn.studio}`}><Plus className="size-4" />New stream</Link>}
      />
      <StreamsTable rows={rows} />
    </>
  );
}
