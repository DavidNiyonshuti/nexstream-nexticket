import Image from "next/image";
import Link from "next/link";
import { Play } from "lucide-react";
import { Rail } from "@/components/Rail";
import { formatDay, rwf } from "@/lib/img";
import { byId, categories, events, free, fromPrice, inCategory, replayable, streamed, upNext } from "@/lib/tickets-data";
import { byId as streamById } from "@/lib/stream-data";
import { heroEventIds, posters } from "@/lib/tickets-posters";
import { EventCard } from "../_components/EventCard";
import { HeroSearch } from "../_components/HeroSearch";
import { HeroFeatured, type HeroItem } from "../_components/HeroFeatured";
import { OrganizerCta } from "../_components/OrganizerCta";
import { asset } from "@/lib/asset";

export default function TicketsHome() {
  const heroItems: HeroItem[] = heroEventIds.map((id) => {
    const e = byId(id)!;
    const d = formatDay(e.date);
    const price = fromPrice(e);
    return {
      id: e.id, title: e.title, category: e.category, date: e.date, venue: e.venue,
      when: `${d.weekday} ${d.day} ${d.month} · ${d.time}`, image: e.image, poster: posters[e.id],
      price: price === 0 ? "Free" : rwf(price), streamed: !!e.streamId,
    };
  });
  const searchItems = events.map((e) => {
    const d = formatDay(e.date);
    return { id: e.id, title: e.title, venue: e.venue, city: e.city, category: e.category, image: e.image, when: `${d.day} ${d.month}` };
  });
  const watchLive = streamed.map((e) => streamById(e.streamId!)).filter((s) => s !== undefined).slice(0, 4);

  return (
    <>
      {/* Moving events hero first: visitors can act straight away */}
      <div className="mx-auto max-w-7xl px-3 pt-2 md:px-8 md:pt-4">
        <HeroFeatured items={heroItems} />
      </div>

      {/* Search + categories, right under the hero */}
      <section className="mx-auto max-w-7xl px-5 pt-10 md:px-8">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h1 className="font-nt-display text-4xl font-bold leading-[1.05] tracking-tight text-nt-forest md:text-5xl">
            What’s on next.
          </h1>
          <div className="w-full lg:max-w-xl">
            <HeroSearch items={searchItems} />
          </div>
        </div>
        <nav className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" aria-label="Categories">
          {categories.filter((c) => c.slug !== "all").map((c) => (
            <Link key={c.slug} href={`/tickets/browse/${c.slug}`} className="whitespace-nowrap rounded-full bg-white/70 px-4 py-2 text-sm font-medium ring-1 ring-black/5 backdrop-blur-md hover:bg-white">
              {c.label}
            </Link>
          ))}
        </nav>
      </section>

      <div className="mx-auto mt-12 max-w-7xl space-y-14">
        <Rail title="Coming up" href="/tickets/browse/all" tone="light" inset="contained">
          {upNext.map((e) => <EventCard key={e.id} e={e} />)}
        </Rail>

        <Rail title="Concerts" href="/tickets/browse/concerts" tone="light" inset="contained">
          {inCategory("concerts").map((e) => <EventCard key={e.id} e={e} />)}
        </Rail>

        {/* Cross-platform: can't make it? */}
        <section className="px-3 md:px-8">
          <div className="grid gap-6 rounded-[32px] bg-ns-bg p-6 text-ns-text md:grid-cols-[1fr_auto] md:items-center md:p-10">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
              <img src={asset("/brand/nexstream-logo-reversed.svg")} alt="NexStream" className="h-6 w-auto" />
              <p className="mt-4 font-ns-display text-3xl font-extrabold leading-tight md:text-4xl">Can’t make it?<br />Watch it live.</p>
            </div>
            <div className="no-scrollbar -mx-6 flex gap-3 overflow-x-auto px-6 md:mx-0 md:px-0">
              {watchLive.map((s) => (
                <Link key={s.id} href={`/stream/title/${s.id}`} className="group relative block aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-2xl md:w-32">
                  <Image src={s.poster ?? s.image} alt={s.title} fill sizes="128px" className="object-cover transition-transform group-hover:scale-105" />
                  <span className="absolute bottom-2 left-2 flex size-8 items-center justify-center rounded-full bg-black/50 ring-1 ring-white/20 backdrop-blur-md"><Play className="size-4 fill-white" /></span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <Rail title="Sports & outdoors" href="/tickets/browse/sports" tone="light" inset="contained">
          {[...inCategory("sports"), ...inCategory("outdoors")].map((e) => <EventCard key={e.id} e={e} />)}
        </Rail>

        <Rail title="Missed it? Watch the replay" href="/tickets/browse/past" tone="light" inset="contained">
          {replayable.map((e) => <EventCard key={e.id} e={e} />)}
        </Rail>

        <OrganizerCta />

        <Rail title="Conferences" href="/tickets/browse/conferences" tone="light" inset="contained">
          {inCategory("conferences").map((e) => <EventCard key={e.id} e={e} />)}
        </Rail>

        <Rail title="Free" href="/tickets/search?free=1" tone="light" inset="contained">
          {free.map((e) => <EventCard key={e.id} e={e} />)}
        </Rail>
      </div>
    </>
  );
}
