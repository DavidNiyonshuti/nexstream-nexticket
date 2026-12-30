import type { Metadata } from "next";
import { Suspense } from "react";
import { EventGridSkeleton } from "@/components/Skeletons";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categories as baseCategories, inCategory, pastEvents } from "@/lib/tickets-data";

// "past" lists ended events (most link to a replay on NexStream)
const categories = [...baseCategories, { slug: "past", label: "Past" }];
import { EventCard } from "../../../_components/EventCard";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/tickets/browse/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = categories.find((x) => x.slug === category);
  return { title: c ? (c.slug === "all" ? "All events" : c.slug === "past" ? "Past events" : c.label) : "Not found" };
}

async function BrowseEventsContent({ params }: Pick<PageProps<"/tickets/browse/[category]">, "params">) {
  const { category } = await params;
  const c = categories.find((x) => x.slug === category);
  if (!c) notFound();
  const list = c.slug === "past" ? pastEvents : inCategory(c.slug);

  return (
    <div className="mx-auto max-w-7xl px-5 pt-12 md:px-8">
      <h1 className="font-nt-display text-4xl font-bold tracking-tight text-nt-forest md:text-6xl">
        {c.slug === "all" ? "All events" : c.slug === "past" ? "Past events" : c.label}
      </h1>
      <p className="mt-2 text-nt-muted">{list.length} {list.length === 1 ? "event" : "events"}{c.slug === "past" ? " · replays on NexStream" : ""}</p>
      <nav className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" aria-label="Categories">
        {categories.map((x) => (
          <Link
            key={x.slug}
            href={`/tickets/browse/${x.slug}`}
            aria-current={x.slug === c.slug ? "page" : undefined}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
              x.slug === c.slug ? "bg-nt-forest text-white" : "bg-white/70 ring-1 ring-black/5 backdrop-blur-md hover:bg-white"
            }`}
          >
            {x.label}
          </Link>
        ))}
      </nav>
      {list.length ? (
        <div className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((e) => <EventCard key={e.id} e={e} className="w-full" />)}
        </div>
      ) : (
        <p className="mt-16 text-center text-nt-muted">Nothing here yet. New events drop weekly.</p>
      )}
    </div>
  );
}

// params are read inside Suspense so every link shares one instant navigation shell
export default function BrowseEvents({ params }: PageProps<"/tickets/browse/[category]">) {
  return (
    <Suspense fallback={<EventGridSkeleton />}>
      <BrowseEventsContent params={params} />
    </Suspense>
  );
}
