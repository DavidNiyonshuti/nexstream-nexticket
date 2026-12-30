import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StreamGridSkeleton } from "@/components/Skeletons";
import { categories, streams } from "@/lib/stream-data";
import { StreamCard } from "../../../_components/Cards";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/stream/browse/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = categories.find((x) => x.slug === category);
  return { title: c ? (c.slug === "all" ? "Browse" : c.label) : "Not found" };
}

const order = { live: 0, upcoming: 1, replay: 2 } as const;

async function BrowseContent({ params }: Pick<PageProps<"/stream/browse/[category]">, "params">) {
  const { category } = await params;
  const c = categories.find((x) => x.slug === category);
  if (!c) notFound();
  const list = streams.filter(c.match).sort((a, b) =>
    order[a.status] - order[b.status] ||
    (a.status === "replay" ? b.startsAt.localeCompare(a.startsAt) : a.startsAt.localeCompare(b.startsAt)));

  return (
    <div className="px-5 pt-8 md:px-12">
      <h1 className="font-ns-display text-4xl font-extrabold tracking-tight md:text-6xl">{c.slug === "all" ? "Browse" : c.label}</h1>
      <p className="mt-2 text-ns-muted">{list.length} streams</p>
      <nav className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" aria-label="Categories">
        {categories.map((x) => (
          <Link
            key={x.slug}
            href={`/stream/browse/${x.slug}`}
            aria-current={x.slug === c.slug ? "page" : undefined}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              x.slug === c.slug ? "bg-white text-ns-bg" : "bg-white/5 text-white/75 ring-1 ring-white/10 hover:text-white"
            }`}
          >
            {x.slug === "live" && <span className="mr-1.5 inline-block size-1.5 rounded-full bg-ns-red align-middle" />}
            {x.label}
          </Link>
        ))}
      </nav>
      <div className="mt-8 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((s) => <StreamCard key={s.id} s={s} className="w-full" />)}
      </div>
    </div>
  );
}

export default function BrowsePage({ params }: PageProps<"/stream/browse/[category]">) {
  return (
    <Suspense fallback={<StreamGridSkeleton />}>
      <BrowseContent params={params} />
    </Suspense>
  );
}
