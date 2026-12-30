import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader, accentBtn, btn } from "@/components/dash/ui";
import { myEvents } from "@/lib/dash-data";
import { EventsTable } from "./EventsTable";

export const metadata: Metadata = { title: "Events" };

export default function HubEvents() {
  return (
    <>
      <PageHeader
        title="Events"
        description="Everything you sell on NexTicket"
        actions={<Link href="/hub/events/new" className={`${btn} ${accentBtn.hub}`}><Plus className="size-4" />New event</Link>}
      />
      <EventsTable rows={myEvents} />
    </>
  );
}
