import Image from "next/image";
import Link from "next/link";
import { Eye, History } from "lucide-react";
import { Countdown } from "@/components/Countdown";
import { formatDay } from "@/lib/img";
import { compactNumber } from "@/lib/time";
import { categoryLabel, type Stream } from "@/lib/stream-data";

export function LiveBadge({ watching, className = "" }: { watching?: number; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-md bg-ns-red px-2 py-0.5 text-[11px] font-bold tracking-wider text-white ${className}`}>
      <span className="relative flex size-1.5">
        <span className="absolute inset-0 animate-ping rounded-full bg-white opacity-75" />
        <span className="relative size-1.5 rounded-full bg-white" />
      </span>
      LIVE
      {watching !== undefined && <span className="font-semibold opacity-90">· {compactNumber(watching)}</span>}
    </span>
  );
}

export function ReplayBadge({ duration, className = "" }: { duration?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-md bg-black/55 px-2 py-0.5 text-[11px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md ${className}`}>
      <History className="size-3" /> Replay{duration && <span className="opacity-80">· {duration}</span>}
    </span>
  );
}

/** Status chip in the card's top-left corner. */
function StatusChip({ s }: { s: Stream }) {
  if (s.status === "live") return <LiveBadge watching={s.watching} className="absolute left-2.5 top-2.5" />;
  if (s.status === "upcoming") return <Countdown to={s.startsAt} variant="pill" className="absolute left-2.5 top-2.5" />;
  return <ReplayBadge duration={s.duration} className="absolute left-2.5 top-2.5" />;
}

function subline(s: Stream) {
  const d = formatDay(s.startsAt);
  if (s.status === "upcoming") return `${d.weekday} ${d.day} ${d.month} · ${d.time}`;
  if (s.status === "live") return `${categoryLabel(s.category)} · ${s.venue}`;
  return `${compactNumber(s.views)} views · ${d.day} ${d.month}`;
}

/** Landscape 16:9 card. */
export function StreamCard({ s, className = "w-64 md:w-80" }: { s: Stream; className?: string }) {
  return (
    <Link href={`/stream/title/${s.id}`} className={`group block shrink-0 snap-start ${className}`}>
      <div className="relative aspect-video overflow-hidden rounded-2xl bg-ns-surface ring-1 ring-white/5">
        <Image
          src={s.image} alt="" fill sizes="(min-width: 768px) 320px, 256px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          style={{ objectPosition: s.focus ?? "center" }}
        />
        <StatusChip s={s} />
      </div>
      <p className="mt-2.5 truncate text-sm font-semibold">{s.title}</p>
      <p className="truncate text-xs text-ns-muted">{subline(s)}</p>
    </Link>
  );
}

/** Portrait 2:3 card; uses the poster when there is one. */
export function PosterCard({ s, className = "w-36 md:w-44" }: { s: Stream; className?: string }) {
  return (
    <Link href={`/stream/title/${s.id}`} className={`group block shrink-0 snap-start ${className}`}>
      <div className="relative aspect-[2/3] overflow-hidden rounded-2xl bg-ns-surface ring-1 ring-white/5">
        <Image
          src={s.poster ?? s.image} alt="" fill sizes="(min-width: 768px) 176px, 144px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          style={{ objectPosition: s.poster ? "center" : (s.focus ?? "center") }}
        />
        <StatusChip s={s} />
      </div>
      <p className="mt-2.5 truncate text-sm font-semibold">{s.title}</p>
      <p className="truncate text-xs text-ns-muted">{subline(s)}</p>
    </Link>
  );
}

/** Top 10 most-viewed streams: one card — poster, rank, title and views together. */
export function RankCard({ s, rank }: { s: Stream; rank: number }) {
  return (
    <Link href={`/stream/title/${s.id}`} className="group block w-44 shrink-0 snap-start md:w-52" aria-label={`#${rank} ${s.title}, ${compactNumber(s.views)} views`}>
      <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-ns-surface ring-1 ring-white/10">
        <Image
          src={s.poster ?? s.image} alt="" fill sizes="208px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          style={{ objectPosition: s.poster ? "center" : (s.focus ?? "center") }}
        />
        {/* rank badge */}
        <span className="absolute left-2.5 top-2.5 flex h-10 min-w-10 items-center justify-center rounded-xl bg-black/55 px-2 font-ns-display text-xl font-black text-white ring-1 ring-white/15 backdrop-blur-md">
          {rank}
        </span>
        {s.status === "live" && <LiveBadge className="absolute right-2.5 top-2.5" />}
        {/* glass info strip */}
        <div className="absolute inset-x-2 bottom-2 rounded-xl bg-black/55 px-3 py-2.5 text-white ring-1 ring-white/15 backdrop-blur-md">
          <p className="truncate text-sm font-semibold">{s.title}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-white/80">
            <Eye className="size-3.5" /> <span className="tabular font-semibold">{compactNumber(s.views)}</span> views
          </p>
        </div>
      </div>
    </Link>
  );
}
