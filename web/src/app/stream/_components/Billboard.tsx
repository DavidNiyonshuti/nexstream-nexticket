"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell, BellRing, Info, Play, Ticket } from "lucide-react";
import { Countdown } from "@/components/Countdown";
import { formatDay } from "@/lib/img";
import { compactNumber } from "@/lib/time";
import { categoryLabel, type Stream } from "@/lib/stream-data";
import { LiveBadge, ReplayBadge } from "./Cards";

/**
 * Rotating hero. Landscape art on desktop, portrait poster on phones (when the
 * stream has one), plus a poster card beside the glass panel on wide screens.
 * No gradient scrims: text sits on a frosted glass panel.
 */
export function Billboard({ items }: { items: Stream[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reminded, setReminded] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => setI((n) => (n + 1) % items.length), 8000);
    return () => clearInterval(id);
  }, [paused, items.length]);

  const s = items[i];
  const d = formatDay(s.startsAt);

  return (
    <section
      className="relative -mt-[76px] h-[88svh] min-h-[560px] w-full overflow-hidden bg-ns-surface md:h-[86vh]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {items.map((x, n) => (
        <div key={x.id} className="absolute inset-0 transition-opacity duration-1000" style={{ opacity: n === i ? 1 : 0 }} aria-hidden={n !== i}>
          {/* desktop: landscape art */}
          <Image src={x.image} alt="" fill priority={n === 0} sizes="100vw" className="hidden object-cover md:block" style={{ objectPosition: x.focus ?? "center" }} />
          {/* phones: portrait poster if available */}
          <Image src={x.poster ?? x.image} alt="" fill priority={n === 0} sizes="100vw" className="object-cover md:hidden" style={{ objectPosition: x.poster ? "center" : (x.focus ?? "center") }} />
        </div>
      ))}

      <div className="absolute inset-x-3 bottom-4 flex items-end justify-between gap-8 md:inset-x-12 md:bottom-12">
        <div key={s.id} className="w-full max-w-xl animate-[fadeUp_.6s_ease-out] rounded-3xl bg-ns-bg/45 p-5 ring-1 ring-white/15 backdrop-blur-2xl backdrop-saturate-150 md:p-7">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-white/70">
            {s.status === "live" && <LiveBadge watching={s.watching} />}
            {s.status === "replay" && <ReplayBadge duration={s.duration} />}
            {s.status === "upcoming" && <span className="rounded-md bg-white/15 px-2 py-0.5 text-white">{d.weekday} {d.day} {d.month} · {d.time}</span>}
            <span>{categoryLabel(s.category)} · {s.venue}</span>
          </div>
          <h1 className="font-ns-display text-4xl font-extrabold leading-[1.02] tracking-tight text-white md:text-6xl">{s.title}</h1>
          <p className="mt-2.5 text-base text-white/85 md:text-lg">{s.tagline}</p>

          {s.status === "upcoming" && <Countdown to={s.startsAt} variant="blocks" tone="glass" className="mt-5" doneLabel="Going live now" />}

          <div className="mt-5 flex flex-wrap gap-2.5">
            {s.status === "upcoming" ? (
              <>
                <button
                  onClick={() => setReminded((r) => ({ ...r, [s.id]: !r[s.id] }))}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-semibold text-ns-bg hover:bg-white/90"
                  aria-pressed={!!reminded[s.id]}
                >
                  {reminded[s.id] ? <BellRing className="size-5" /> : <Bell className="size-5" />}
                  {reminded[s.id] ? "Reminder set" : "Remind me"}
                </button>
                {s.eventId && (
                  <Link href={`/tickets/event/${s.eventId}`} className="inline-flex items-center gap-2 rounded-full bg-nt-mint px-5 py-3 font-semibold text-nt-forest hover:bg-[#59e8ad]">
                    <Ticket className="size-5" /> Tickets
                  </Link>
                )}
              </>
            ) : (
              <Link href={`/stream/watch/${s.id}`} className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-semibold text-ns-bg hover:bg-white/90">
                <Play className="size-5 fill-current" /> {s.status === "live" ? "Watch live" : "Watch replay"}
              </Link>
            )}
            <Link href={`/stream/title/${s.id}`} className="inline-flex items-center gap-2 rounded-full bg-white/15 px-5 py-3 font-semibold text-white ring-1 ring-white/15 hover:bg-white/25">
              <Info className="size-5" /> Details
            </Link>
          </div>

          <div className="mt-5 flex gap-2" role="tablist" aria-label="Featured streams">
            {items.map((x, n) => (
              <button
                key={x.id} role="tab" aria-selected={n === i} aria-label={x.title} onClick={() => setI(n)}
                className={`h-1.5 rounded-full transition-all ${n === i ? "w-8 bg-white" : "w-3 bg-white/40 hover:bg-white/70"}`}
              />
            ))}
          </div>
        </div>

        {/* wide screens: portrait poster card */}
        {s.poster && (
          <div key={`${s.id}-poster`} className="relative hidden aspect-[2/3] w-56 shrink-0 animate-[fadeUp_.7s_ease-out] overflow-hidden rounded-3xl ring-1 ring-white/20 lg:block xl:w-64">
            <Image src={s.poster} alt={`${s.title} poster`} fill sizes="256px" className="object-cover" />
            {s.status === "live" && <LiveBadge className="absolute left-3 top-3" />}
            {s.status !== "live" && s.views > 0 && (
              <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
                {compactNumber(s.views)} views
              </span>
            )}
          </div>
        )}
      </div>
      <style>{`@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}`}</style>
    </section>
  );
}
