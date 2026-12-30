import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/dash/ui";
import { img } from "@/lib/img";
import { myLinkableEvents, streamSlots } from "@/lib/studio-data";
import { Wizard } from "./Wizard";

export const metadata: Metadata = { title: "New stream" };

export default function NewStream() {
  const slots = streamSlots.map(({ id, name, where, feePerWeek, free }) => ({ id, name, where, feePerWeek, free }));
  return (
    <>
      <Link href="/studio/streams" className="mb-3 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900"><ArrowLeft className="size-4" />Streams</Link>
      <PageHeader title="New stream" description="Five steps: details, schedule, encoder, promotion, review." />
      <Wizard events={myLinkableEvents} slots={slots} fallbackImage={`${img("1514525253161-7a46d19cd819")}&w=1280`} />
    </>
  );
}
