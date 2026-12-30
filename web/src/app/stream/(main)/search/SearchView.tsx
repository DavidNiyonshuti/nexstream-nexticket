"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { categories, liveNow, streams } from "@/lib/stream-data";
import { StreamCard } from "../../_components/Cards";

const statusFilters = [
  { id: "all", label: "Everything" },
  { id: "live", label: "Live now" },
  { id: "upcoming", label: "Upcoming" },
  { id: "replay", label: "Replays" },
] as const;
const topicFilters = categories.filter((c) => !["all", "live", "upcoming", "replays"].includes(c.slug));
const trending = ["Afrobeats", "Derby", "Jazz", "Comedy", "Tech Summit", "Basketball"];

export function SearchView() {
  const params = useSearchParams();
  const router = useRouter();
  const path = usePathname();
  const [q, setQ] = useState(params.get("q") ?? "");
  const status = params.get("status") ?? "all";
  const topic = params.get("topic") ?? "";

  function update(next: Record<string, string>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    router.replace(`${path}${sp.size ? `?${sp}` : ""}`, { scroll: false });
  }

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    return streams.filter((x) =>
      (status === "all" || x.status === status) &&
      (!topic || x.category === topic) &&
      (!s || [x.title, x.tagline, x.venue, x.city, x.category, ...x.featuring].join(" ").toLowerCase().includes(s)));
  }, [q, status, topic]);

  const idle = !q.trim() && status === "all" && !topic;

  return (
    <div className="px-5 pt-8 md:px-12">
      <form
        role="search"
        onSubmit={(e) => { e.preventDefault(); update({ q: q.trim() }); }}
        className="flex items-center gap-3 rounded-3xl bg-white/5 px-5 py-4 ring-1 ring-white/10 backdrop-blur-2xl focus-within:ring-white/30"
      >
        <Search className="size-6 shrink-0 text-white/60" />
        <input
          autoFocus
          value={q}
          onChange={(e) => { setQ(e.target.value); update({ q: e.target.value.trim() }); }}
          placeholder="Artists, teams, events, venues"
          aria-label="Search streams"
          className="min-w-0 flex-1 bg-transparent font-ns-display text-xl font-bold text-white outline-none placeholder:font-semibold placeholder:text-white/35 md:text-3xl"
        />
        {q && (
          <button type="button" aria-label="Clear" onClick={() => { setQ(""); update({ q: "" }); }} className="flex size-9 items-center justify-center rounded-full bg-white/10">
            <X className="size-4" />
          </button>
        )}
      </form>

      <div className="no-scrollbar -mx-5 mt-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {statusFilters.map((f) => (
          <button
            key={f.id}
            onClick={() => update({ status: f.id === "all" ? "" : f.id })}
            aria-pressed={status === f.id}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ${status === f.id ? "bg-white text-ns-bg" : "bg-white/5 text-white/75 ring-1 ring-white/10"}`}
          >
            {f.label}
          </button>
        ))}
        <span className="mx-1 w-px shrink-0 bg-white/10" />
        {topicFilters.map((c) => (
          <button
            key={c.slug}
            onClick={() => update({ topic: topic === c.slug ? "" : c.slug })}
            aria-pressed={topic === c.slug}
            className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ${topic === c.slug ? "bg-ns-live text-white" : "bg-white/5 text-white/75 ring-1 ring-white/10"}`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {idle ? (
        <>
          <h2 className="mt-10 text-xs font-semibold uppercase tracking-[0.14em] text-ns-muted">Trending searches</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {trending.map((t) => (
              <button key={t} onClick={() => { setQ(t); update({ q: t }); }} className="rounded-full bg-white/5 px-4 py-2 text-sm ring-1 ring-white/10 hover:bg-white/10">{t}</button>
            ))}
          </div>
          <h2 className="mt-10 font-ns-display text-xl font-bold">Live now</h2>
          <div className="mt-4 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {liveNow.map((s) => <StreamCard key={s.id} s={s} className="w-full" />)}
          </div>
        </>
      ) : (
        <>
          <p className="mt-8 text-sm text-ns-muted" aria-live="polite">{results.length} {results.length === 1 ? "result" : "results"}</p>
          {results.length ? (
            <div className="mt-4 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {results.map((s) => <StreamCard key={s.id} s={s} className="w-full" />)}
            </div>
          ) : (
            <div className="mt-16 text-center">
              <p className="font-ns-display text-2xl font-bold">Nothing found</p>
              <p className="mt-1 text-ns-muted">Try a team, artist or venue.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
