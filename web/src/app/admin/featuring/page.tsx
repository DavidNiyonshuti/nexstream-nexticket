import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Settings2 } from "lucide-react";
import { PageHeader, btnSecondary } from "@/components/dash/ui";
import { allEventStats, allStreamStats, featureRequests, featureSlots } from "@/lib/dash-data";
import { FeatureQueue } from "./FeatureQueue";

export const metadata: Metadata = { title: "Featuring" };

export default function FeaturingPage() {
  const items = [
    ...allStreamStats.filter((s) => s.status !== "replay").map((s) => ({ id: s.id, title: s.title, platform: "stream" as const, owner: s.owner })),
    ...allEventStats.filter((e) => !e.ended).map((e) => ({ id: e.id, title: e.title, platform: "tickets" as const, owner: e.owner })),
  ];
  return (
    <>
      <PageHeader
        title="Featuring"
        description="Partners apply to be featured. Approve, reject, or waive the fee."
        actions={<Link href="/admin/fees" className={btnSecondary}><Settings2 className="size-4" />Fees & slots</Link>}
      />
      {/* ?item= preselects the "Feature directly" form (linked from the catalogue) */}
      <Suspense fallback={<div className="h-96 rounded-xl border border-zinc-200 bg-white" />}>
        <FeatureQueue initial={featureRequests} slots={featureSlots} items={items} />
      </Suspense>
    </>
  );
}
