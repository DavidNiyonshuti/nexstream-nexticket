import type { Metadata } from "next";
import { PageHeader } from "@/components/dash/ui";
import { ME, featureRequests, featureSlots, myEvents } from "@/lib/dash-data";
import { Featuring } from "./Featuring";

export const metadata: Metadata = { title: "Featuring" };

export default function HubFeaturing() {
  return (
    <>
      <PageHeader title="Featuring" description="Put an event in front of more buyers on NexTicket. Fees are only charged once a request is approved." />
      <Featuring
        initial={featureRequests.filter((r) => r.requesterId === ME.organizerId)}
        slots={featureSlots.filter((s) => s.platform === "tickets")}
        events={myEvents.filter((e) => !e.ended).map((e) => ({ id: e.id, title: e.title, date: e.date }))}
        requester={{ name: ME.name, id: ME.organizerId }}
      />
    </>
  );
}
