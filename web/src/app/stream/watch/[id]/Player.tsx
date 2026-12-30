"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft, ListVideo, Maximize, MessageCircle, Pause, Play, RotateCcw, RotateCw, Subtitles, Ticket, Volume2, VolumeX,
} from "lucide-react";
import { Countdown } from "@/components/Countdown";
import { compactNumber } from "@/lib/time";
import type { Stream } from "@/lib/stream-data";
import { LiveBadge, ReplayBadge } from "../../_components/Cards";
import { RemindButton } from "../../_components/RemindButton";
import { LiveChat } from "./LiveChat";

const fmt = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  return `${h ? `${h}:` : ""}${String(m).padStart(h ? 2 : 1, "0")}:${String(sec).padStart(2, "0")}`;
};
const toSeconds = (at: string) => at.split(":").map(Number).reduce((acc, n) => acc * 60 + n, 0);
function durationSeconds(d?: string) {
  const h = /(\d+)h/.exec(d ?? "")?.[1], m = /(\d+)m/.exec(d ?? "")?.[1];
  return ((Number(h ?? 0) * 60 + Number(m ?? 0)) * 60) || 2 * 3600;
}

type SetT = (fn: number | ((x: number) => number)) => void;
type Props = { s: Stream; more: Pick<Stream, "id" | "title" | "image" | "duration">[] };

/** Watch screen: stage (player / waiting room) + side panel (chat or chapters). */
export function WatchView({ s, more }: Props) {
  const search = useSearchParams();
  const startAt = search.get("t");
  const duration = durationSeconds(s.duration);
  const [t, setT] = useState(() => (startAt ? Math.min(duration, toSeconds(startAt)) : 0));
  const [panel, setPanel] = useState(true);

  const isLive = s.status === "live";
  const isUpcoming = s.status === "upcoming";
  const chapterIdx = s.chapters ? s.chapters.reduce((acc, c, i) => (toSeconds(c.at) <= t ? i : acc), 0) : -1;

  return (
    <div className="flex min-h-dvh flex-col bg-black text-white lg:h-dvh">
      {/* top bar */}
      <header className="flex h-16 shrink-0 items-center gap-3 px-3 md:px-6">
        <Link href={`/stream/title/${s.id}`} aria-label="Back" className="flex size-10 items-center justify-center rounded-full hover:bg-white/10">
          <ArrowLeft className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="truncate font-ns-display text-base font-bold md:text-lg">{s.title}</p>
          <p className="truncate text-xs text-white/55">{s.venue} · {s.city}</p>
        </div>
        {isLive && <LiveBadge watching={s.watching} />}
        {s.status === "replay" && <span className="hidden sm:inline-flex"><ReplayBadge duration={s.duration} /></span>}
        <button
          onClick={() => setPanel((p) => !p)}
          aria-pressed={panel}
          aria-label={isLive || isUpcoming ? "Toggle chat" : "Toggle chapters"}
          className="hidden size-10 items-center justify-center rounded-full hover:bg-white/10 lg:flex"
        >
          {isLive || isUpcoming ? <MessageCircle className="size-5" /> : <ListVideo className="size-5" />}
        </button>
      </header>

      <div className={`grid min-h-0 flex-1 gap-3 md:px-6 md:pb-6 ${panel ? "lg:grid-cols-[1fr_380px]" : ""}`}>
        <div className="flex min-h-0 items-center justify-center">
          {isUpcoming ? <WaitingRoom s={s} /> : <Stage s={s} t={t} setT={setT} duration={duration} live={isLive} />}
        </div>

        {panel && (
          <aside className="h-[52dvh] min-h-0 px-3 pb-3 md:px-0 md:pb-0 lg:h-auto">
            {isLive || isUpcoming ? (
              <LiveChat category={s.category} watching={s.watching ?? 900} mode={isLive ? "live" : "preshow"} />
            ) : (
              <div className="no-scrollbar flex h-full min-h-0 flex-col gap-3 overflow-y-auto">
                {s.chapters && (
                  <section className="rounded-3xl bg-white/[0.04] p-2 ring-1 ring-white/10 backdrop-blur-2xl">
                    <h2 className="px-3 pb-1 pt-2 font-ns-display text-sm font-bold">Chapters</h2>
                    <ol>
                      {s.chapters.map((c, i) => (
                        <li key={c.at}>
                          <button
                            onClick={() => setT(toSeconds(c.at))}
                            aria-current={i === chapterIdx ? "true" : undefined}
                            className={`flex w-full items-center gap-3 rounded-2xl px-3 py-2.5 text-left text-sm ${i === chapterIdx ? "bg-white/10" : "hover:bg-white/5"}`}
                          >
                            <span className="tabular w-16 text-ns-live">{c.at}</span>
                            <span>{c.title}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}
                <section className="rounded-3xl bg-white/[0.04] p-2 ring-1 ring-white/10 backdrop-blur-2xl">
                  <h2 className="px-3 pb-1 pt-2 font-ns-display text-sm font-bold">More replays</h2>
                  <ul>
                    {more.map((m) => (
                      <li key={m.id}>
                        <Link href={`/stream/watch/${m.id}`} className="flex items-center gap-3 rounded-2xl p-2 hover:bg-white/5">
                          <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-xl">
                            <Image src={m.image} alt="" fill sizes="112px" className="object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold">{m.title}</p>
                            <p className="text-xs text-white/55">{m.duration}</p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </section>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

function WaitingRoom({ s }: { s: Stream }) {
  return (
    <div className="relative flex aspect-video w-full items-center justify-center overflow-hidden md:rounded-3xl max-md:min-h-[300px]">
      <Image src={s.image} alt="" fill priority sizes="100vw" className="scale-110 object-cover blur-xl" />
      <div className="relative m-4 w-full max-w-md rounded-3xl bg-black/40 p-5 text-center ring-1 ring-white/15 backdrop-blur-2xl md:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/70">Starts in</p>
        <Countdown to={s.startsAt} variant="blocks" tone="glass" className="mt-3 justify-center" doneLabel="Going live now" />
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <RemindButton className="!py-3" />
          {s.eventId && (
            <Link href={`/tickets/event/${s.eventId}`} className="inline-flex items-center gap-2 rounded-full bg-nt-mint px-5 py-3 font-semibold text-nt-forest">
              <Ticket className="size-5" /> Tickets
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}

/** Player chrome mock: a still frame with working transport. Video source is wired later. */
function Stage({ s, t, setT, duration, live }: { s: Stream; t: number; setT: SetT; duration: number; live: boolean }) {
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(false);
  const [idle, setIdle] = useState(false);
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!playing) return;
    const iv = setInterval(() => setT((x) => (live ? x + 1 : Math.min(duration, x + 1))), 1000);
    return () => clearInterval(iv);
  }, [playing, live, duration, setT]);

  const wake = () => {
    setIdle(false);
    clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(() => setIdle(true), 2500);
  };
  useEffect(() => {
    idleTimer.current = setTimeout(() => setIdle(true), 2500);
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return; // typing in chat
      if (e.code === "Space") { e.preventDefault(); setPlaying((p) => !p); }
      if (!live && e.code === "ArrowRight") setT((x) => Math.min(duration, x + 10));
      if (!live && e.code === "ArrowLeft") setT((x) => Math.max(0, x - 10));
    };
    window.addEventListener("keydown", onKey);
    return () => { window.removeEventListener("keydown", onKey); clearTimeout(idleTimer.current); };
  }, [duration, live, setT]);

  const chrome = `transition-opacity duration-300 ${idle && playing ? "opacity-0" : "opacity-100"}`;
  const btn = "flex size-10 items-center justify-center rounded-full hover:bg-white/15";

  return (
    <div
      ref={root}
      onMouseMove={wake}
      onTouchStart={wake}
      className={`relative aspect-video max-h-full w-full overflow-hidden bg-ns-surface md:rounded-3xl ${idle && playing ? "cursor-none" : ""}`}
    >
      <Image src={s.image} alt="" fill priority sizes="(min-width: 1024px) 70vw, 100vw" className="object-cover transition-opacity" style={{ opacity: playing ? 1 : 0.5, objectPosition: s.focus ?? "center" }} />

      <button
        aria-label={playing ? "Pause" : "Play"}
        onClick={() => { setPlaying((p) => !p); wake(); }}
        className={`absolute left-1/2 top-1/2 flex size-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 ring-1 ring-white/20 backdrop-blur-xl hover:bg-black/55 md:size-20 ${chrome}`}
      >
        {playing ? <Pause className="size-8 fill-white" /> : <Play className="ml-1 size-8 fill-white" />}
      </button>

      <div className={`absolute inset-x-2 bottom-2 rounded-2xl bg-black/40 px-3 pb-2 pt-2.5 ring-1 ring-white/10 backdrop-blur-xl md:inset-x-4 md:bottom-4 md:px-4 ${chrome}`}>
        {!live && (
          <div className="flex items-center gap-3">
            <input
              type="range" min={0} max={duration} value={t} aria-label="Seek"
              onChange={(e) => setT(Number(e.target.value))}
              className="h-1 flex-1 cursor-pointer accent-ns-live"
            />
            <span className="tabular w-16 text-right text-xs text-white/80">-{fmt(duration - t)}</span>
          </div>
        )}
        <div className="mt-1 flex items-center gap-1">
          <button aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying((p) => !p)} className={btn}>
            {playing ? <Pause className="size-5 fill-white" /> : <Play className="size-5 fill-white" />}
          </button>
          {!live && (
            <>
              <button aria-label="Back 10 seconds" onClick={() => setT((x) => Math.max(0, x - 10))} className={btn}><RotateCcw className="size-5" /></button>
              <button aria-label="Forward 10 seconds" onClick={() => setT((x) => Math.min(duration, x + 10))} className={btn}><RotateCw className="size-5" /></button>
            </>
          )}
          <button aria-label={muted ? "Unmute" : "Mute"} onClick={() => setMuted((m) => !m)} className={btn}>
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
          <span className="tabular ml-1 text-xs text-white/80 md:text-sm">
            {live ? <span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-ns-red" />Live · {compactNumber(s.watching ?? 0)}</span> : fmt(t)}
          </span>
          <div className="ml-auto flex items-center">
            <button aria-label="Subtitles" className={btn}><Subtitles className="size-5" /></button>
            <button
              aria-label="Full screen"
              onClick={() => (document.fullscreenElement ? document.exitFullscreen() : root.current?.requestFullscreen())}
              className={btn}
            >
              <Maximize className="size-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
