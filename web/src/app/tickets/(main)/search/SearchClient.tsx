"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { categories, fromPrice, pastEvents, upcomingEvents, type Event } from "@/lib/tickets-data";
import { CATALOGUE_NOW } from "@/lib/time";
import { EventCard } from "../../_components/EventCard";

const WHEN = [
  { id: "", label: "Any time" },
  { id: "week", label: "This week" },
  { id: "month", label: "This month" },
  { id: "later", label: "Later" },
] as const;
const DAY = 86_400_000;
const NOW = Date.parse(CATALOGUE_NOW);

function matches(e: Event, q: string) {
  if (!q) return true;
  const hay = `${e.title} ${e.venue} ${e.city} ${e.category} ${e.lineup.join(" ")} ${e.organizer}`.toLowerCase();
  return q.toLowerCase().split(/\s+/).every((w) => hay.includes(w));
}

export function SearchClient() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const q = params.get("q") ?? "";
  const cat = params.get("cat") ?? "";
  const city = params.get("city") ?? "";
  const when = params.get("when") ?? "";
  const freeOnly = params.get("free") === "1";
  const sort = params.get("sort") === "price" ? "price" : "soon";

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    router.replace(`${pathname}${next.size ? `?${next}` : ""}`, { scroll: false });
  };

  const cities = useMemo(() => [...new Set(upcomingEvents.map((e) => e.city))].sort(), []);

  const results = useMemo(() => {
    const list = upcomingEvents.filter((e) => {
      if (!matches(e, q)) return false;
      if (cat && e.category !== cat) return false;
      if (city && e.city !== city) return false;
      if (freeOnly && fromPrice(e) !== 0) return false;
      const t = Date.parse(e.date) - NOW;
      if (when === "week" && t > 7 * DAY) return false;
      if (when === "month" && t > 31 * DAY) return false;
      if (when === "later" && t <= 31 * DAY) return false;
      return true;
    });
    return sort === "price" ? [...list].sort((a, b) => fromPrice(a) - fromPrice(b)) : list;
  }, [q, cat, city, when, freeOnly, sort]);

  const past = useMemo(() => (q ? pastEvents.filter((e) => matches(e, q)) : []), [q]);
  const active = [cat, city, when, freeOnly ? "1" : ""].filter(Boolean).length;

  const chip = (on: boolean) =>
    `whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition-colors ${
      on ? "bg-nt-forest text-white" : "bg-white/70 ring-1 ring-black/5 backdrop-blur-md hover:bg-white"
    }`;

  return (
    <div className="mx-auto max-w-7xl px-5 pt-10 md:px-8">
      <h1 className="font-nt-display text-4xl font-bold tracking-tight text-nt-forest md:text-6xl">Search</h1>

      <div className="mt-6 flex items-center gap-2 rounded-full bg-white/80 p-2 pl-5 shadow-[0_8px_30px_rgba(11,31,24,0.06)] ring-1 ring-black/5 backdrop-blur-xl focus-within:ring-2 focus-within:ring-nt-success md:max-w-2xl">
        <Search className="size-5 shrink-0 text-nt-muted" />
        <input
          autoFocus
          defaultValue={q}
          onChange={(e) => set({ q: e.target.value.trim() })}
          placeholder="Artist, event, venue or city"
          aria-label="Search events"
          className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-nt-muted"
        />
        {q && (
          <button aria-label="Clear search" onClick={() => router.replace(pathname, { scroll: false })} className="flex size-9 items-center justify-center rounded-full hover:bg-nt-forest-50">
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* filters */}
      <div className="mt-6 space-y-3">
        <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0" role="group" aria-label="Category">
          <button className={chip(!cat)} onClick={() => set({ cat: "" })}>All</button>
          {categories.filter((c) => c.slug !== "all").map((c) => (
            <button key={c.slug} className={chip(cat === c.slug)} aria-pressed={cat === c.slug} onClick={() => set({ cat: cat === c.slug ? "" : c.slug })}>
              {c.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal className="mr-1 size-4 text-nt-muted" aria-hidden />
          <select
            value={when}
            onChange={(e) => set({ when: e.target.value })}
            aria-label="When"
            className="rounded-full bg-white/80 px-4 py-2 text-sm font-medium ring-1 ring-black/5 backdrop-blur-md"
          >
            {WHEN.map((w) => <option key={w.id} value={w.id}>{w.label}</option>)}
          </select>
          <select
            value={city}
            onChange={(e) => set({ city: e.target.value })}
            aria-label="City"
            className="rounded-full bg-white/80 px-4 py-2 text-sm font-medium ring-1 ring-black/5 backdrop-blur-md"
          >
            <option value="">All cities</option>
            {cities.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <button className={chip(freeOnly)} aria-pressed={freeOnly} onClick={() => set({ free: freeOnly ? "" : "1" })}>Free</button>
          <select
            value={sort}
            onChange={(e) => set({ sort: e.target.value === "price" ? "price" : "" })}
            aria-label="Sort"
            className="rounded-full bg-white/80 px-4 py-2 text-sm font-medium ring-1 ring-black/5 backdrop-blur-md sm:ml-auto"
          >
            <option value="soon">Soonest</option>
            <option value="price">Price: low to high</option>
          </select>
          {active > 0 && (
            <button onClick={() => set({ cat: "", city: "", when: "", free: "" })} className="text-sm font-semibold text-nt-success hover:text-nt-forest">
              Reset
            </button>
          )}
        </div>
      </div>

      <p className="mt-8 text-sm text-nt-muted" aria-live="polite">
        {results.length} {results.length === 1 ? "event" : "events"}{q ? ` for “${q}”` : ""}
      </p>

      {results.length ? (
        <div className="mt-4 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {results.map((e) => <EventCard key={e.id} e={e} className="w-full" />)}
        </div>
      ) : (
        <div className="mt-6 rounded-3xl bg-white/70 p-10 text-center ring-1 ring-black/5 backdrop-blur-xl">
          <p className="font-nt-display text-2xl font-semibold">Nothing matches</p>
          <p className="mt-2 text-nt-muted">Try another word or fewer filters.</p>
        </div>
      )}

      {past.length > 0 && (
        <section className="mt-16">
          <h2 className="font-nt-display text-2xl font-semibold">Past events</h2>
          <p className="text-sm text-nt-muted">Replays on NexStream</p>
          <div className="mt-5 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {past.map((e) => <EventCard key={e.id} e={e} className="w-full" />)}
          </div>
        </section>
      )}
    </div>
  );
}
