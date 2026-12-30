import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { PlayerSkeleton } from "@/components/Skeletons";
import { byId, replays, streams } from "@/lib/stream-data";
import { WatchView } from "./Player";

export function generateStaticParams() {
  return streams.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/stream/watch/[id]">): Promise<Metadata> {
  const s = byId((await params).id);
  return { title: s ? `Watch ${s.title}` : "Not found" };
}

async function WatchContent({ params }: Pick<PageProps<"/stream/watch/[id]">, "params">) {
  const s = byId((await params).id);
  if (!s) notFound();
  const more = replays.filter((r) => r.id !== s.id).slice(0, 6).map(({ id, title, image, duration }) => ({ id, title, image, duration }));
  return <WatchView s={s} more={more} />;
}

// params (and ?t= chapter links, via useSearchParams) are read inside Suspense
export default function WatchPage({ params }: PageProps<"/stream/watch/[id]">) {
  return (
    <Suspense fallback={<PlayerSkeleton />}>
      <WatchContent params={params} />
    </Suspense>
  );
}
