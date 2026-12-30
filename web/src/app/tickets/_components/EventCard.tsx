import Image from "next/image";
import Link from "next/link";
import { Play, RotateCcw } from "lucide-react";
import { Countdown } from "@/components/Countdown";
import { formatDay, rwf } from "@/lib/img";
import { fewLeft, fromPrice, isEnded, type Event } from "@/lib/tickets-data";

export function DateChip({ iso, className = "" }: { iso: string; className?: string }) {
  const d = formatDay(iso);
  return (
    <div className={`flex w-12 flex-col items-center rounded-xl bg-white/80 py-1.5 leading-none text-nt-text ring-1 ring-white/60 backdrop-blur-md ${className}`}>
      <span className="text-[10px] font-bold tracking-wider text-nt-success">{d.month}</span>
      <span className="mt-1 font-nt-display text-xl font-bold">{d.day}</span>
    </div>
  );
}

export function EventCard({ e, className = "w-72 md:w-80" }: { e: Event; className?: string }) {
  const d = formatDay(e.date);
  const price = fromPrice(e);
  const ended = isEnded(e);
  return (
    <Link href={`/tickets/event/${e.id}`} className={`group block shrink-0 snap-start ${className}`}>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-nt-forest-50">
        <Image
          src={e.image}
          alt=""
          fill
          sizes="(min-width: 768px) 320px, 288px"
          className={`object-cover transition-transform duration-500 group-hover:scale-105 ${ended ? "saturate-[.65]" : ""}`}
          style={{ objectPosition: e.focus ?? "center" }}
        />
        <DateChip iso={e.date} className="absolute left-3 top-3" />
        <div className="absolute right-3 top-3 flex flex-col items-end gap-1.5">
          {fewLeft(e) && <span className="rounded-full bg-nt-warning px-2.5 py-1 text-xs font-bold text-nt-text">Few left</span>}
          {!ended && e.streamId && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
              <Play className="size-3 fill-ns-live text-ns-live" /> Streaming
            </span>
          )}
          {ended && e.streamId && (
            <span className="inline-flex items-center gap-1 rounded-full bg-black/55 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
              <RotateCcw className="size-3" /> Replay
            </span>
          )}
        </div>
        {!ended && <Countdown to={e.date} variant="pill" tone="dark" className="absolute bottom-3 left-3" doneLabel="On now" />}
      </div>
      <div className="mt-3 px-0.5">
        <p className="text-xs font-semibold text-nt-success">{ended ? "Ended" : `${d.weekday} · ${d.time}`}</p>
        <h3 className="mt-0.5 truncate font-nt-display text-lg font-semibold leading-snug">{e.title}</h3>
        <p className="truncate text-sm text-nt-muted">{e.venue} · {e.city}</p>
        <p className="mt-1.5 text-sm font-semibold">
          {ended ? (e.streamId ? "Watch on NexStream" : "Ended") : price === 0 ? "Free" : `from ${rwf(price)}`}
        </p>
      </div>
    </Link>
  );
}
