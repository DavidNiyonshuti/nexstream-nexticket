import type { Metadata } from "next";
import { PageHeader } from "@/components/dash/ui";
import { myLiveOrUpcoming, myRequests, streamSlots } from "@/lib/studio-data";
import { Featuring } from "./Featuring";

export const metadata: Metadata = { title: "Featuring" };

export default function StudioFeaturing() {
  return (
    <>
      <PageHeader title="Featuring" description="Paid placements on NexStream, approved by the admin team." />
      <Featuring
        initial={myRequests.map(({ id, itemTitle, slotId, weeks, start, fee, paid, status, note }) => ({ id, itemTitle, slotId, weeks, start, fee, paid, status, note }))}
        slots={streamSlots.map(({ id, name, where, feePerWeek, free }) => ({ id, name, where, feePerWeek, free }))}
        items={myLiveOrUpcoming.map((s) => ({ id: s.id, title: s.title }))}
      />
    </>
  );
}
