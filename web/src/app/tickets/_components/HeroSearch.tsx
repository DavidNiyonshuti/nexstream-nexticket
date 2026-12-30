"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useMemo, useState } from "react";
import { Search } from "lucide-react";

type Item = { id: string; title: string; venue: string; city: string; category: string; image: string; when: string };

/** Instant search across events: title, venue, city or category. */
export function HeroSearch({ items }: { items: Item[] }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const listId = useId();

  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return items.filter((e) => `${e.title} ${e.venue} ${e.city} ${e.category}`.toLowerCase().includes(s)).slice(0, 5);
  }, [q, items]);

  return (
    <div className="relative w-full max-w-2xl">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          router.push(`/tickets/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
        }}
        className="flex items-center gap-2 rounded-full bg-white/80 p-2 pl-5 shadow-[0_8px_30px_rgba(11,31,24,0.06)] ring-1 ring-black/5 backdrop-blur-xl focus-within:ring-2 focus-within:ring-nt-success"
      >
        <Search className="size-5 shrink-0 text-nt-muted" />
        <input
          value={q}
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 150)}
          placeholder="Artist, event or venue"
          aria-label="Search events"
          aria-controls={listId}
          aria-expanded={open && results.length > 0}
          role="combobox"
          className="min-w-0 flex-1 bg-transparent py-2 text-base outline-none placeholder:text-nt-muted"
        />
        <button type="submit" className="rounded-full bg-nt-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-nt-night">
          Search
        </button>
      </form>

      {open && q.trim() && (
        <ul id={listId} role="listbox" className="absolute inset-x-0 top-full z-30 mt-2 overflow-hidden rounded-2xl bg-nt-surface p-2 shadow-[0_12px_40px_rgba(11,31,24,0.12)] ring-1 ring-nt-border">
          {results.length === 0 && <li className="px-3 py-3 text-sm text-nt-muted">No events match “{q}”.</li>}
          {results.map((e) => (
            <li key={e.id} role="option" aria-selected={false}>
              <Link href={`/tickets/event/${e.id}`} className="flex items-center gap-3 rounded-xl p-2 hover:bg-nt-forest-50">
                <div className="relative size-12 shrink-0 overflow-hidden rounded-lg">
                  <Image src={e.image} alt="" fill sizes="48px" className="object-cover" />
                </div>
                <div className="min-w-0">
                  <p className="truncate font-semibold">{e.title}</p>
                  <p className="truncate text-sm text-nt-muted">{e.when} · {e.venue}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
