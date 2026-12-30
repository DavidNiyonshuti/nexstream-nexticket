import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { EventSkeleton } from "@/components/Skeletons";
import { formatDay } from "@/lib/img";
import { byId, isEnded, upcomingEvents } from "@/lib/tickets-data";
import { getPlan } from "@/lib/venues";
import { Checkout, type CheckoutEvent, type SectionInfo } from "./Checkout";

export const metadata: Metadata = { title: "Checkout" };

export function generateStaticParams() {
  return upcomingEvents.map((e) => ({ id: e.id }));
}

async function CheckoutContent({ params }: Pick<PageProps<"/tickets/checkout/[id]">, "params">) {
  const e = byId((await params).id);
  if (!e || isEnded(e)) notFound();
  const d = formatDay(e.date);
  const plan = getPlan(e.id);
  const sections: Record<string, SectionInfo> = Object.fromEntries(
    (plan?.sections ?? []).map((s) => [s.id, { name: s.name, tierName: s.tierName, price: s.price, color: s.color, kind: s.kind, remaining: s.remaining }]),
  );
  const event: CheckoutEvent = {
    id: e.id, title: e.title, image: e.image, venue: e.venue, city: e.city, streamId: e.streamId,
    when: `${d.weekday} ${d.day} ${d.month} · ${d.time}`,
    tiers: e.tiers.map((t) => ({ id: t.id, name: t.name, price: t.price, left: t.left })),
  };
  return <Checkout event={event} sections={sections} />;
}

// params + searchParams are read inside Suspense (static shell, instant navigation)
export default function CheckoutPage({ params }: PageProps<"/tickets/checkout/[id]">) {
  return (
    <Suspense fallback={<EventSkeleton />}>
      <CheckoutContent params={params} />
    </Suspense>
  );
}
