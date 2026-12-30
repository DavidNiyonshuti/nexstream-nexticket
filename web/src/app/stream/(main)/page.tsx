import Image from "next/image";
import Link from "next/link";
import { Rail } from "@/components/Rail";
import { Countdown } from "@/components/Countdown";
import { formatDay } from "@/lib/img";
import { featured, inCategory, liveNow, replays, top10, upcoming } from "@/lib/stream-data";
import { Billboard } from "../_components/Billboard";
import { PosterCard, RankCard, StreamCard } from "../_components/Cards";
import { CreatorCta } from "../_components/CreatorCta";
import { asset } from "@/lib/asset";

export default function StreamHome() {
  const next = upcoming[0];
  const nd = formatDay(next.startsAt);
  const withTickets = upcoming.filter((s) => s.eventId).slice(0, 3);

  return (
    <>
      <Billboard items={featured} />

      <div className="mt-10 space-y-14">
        <Rail title="Live now" href="/stream/browse/live" tone="dark">
          {liveNow.map((s) => <StreamCard key={s.id} s={s} />)}
        </Rail>

        {/* Up next: one glass strip with a big countdown */}
        <section className="px-5 md:px-12">
          <Link href={`/stream/title/${next.id}`} className="group relative block overflow-hidden rounded-3xl ring-1 ring-white/10">
            <Image src={next.image} alt="" fill sizes="100vw" className="object-cover blur-2xl scale-110 opacity-70" />
            <div className="relative flex flex-col gap-5 bg-ns-bg/40 p-5 backdrop-blur-xl md:flex-row md:items-center md:gap-8 md:p-7">
              <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl md:w-72">
                <Image src={next.image} alt="" fill sizes="288px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ns-live">Up next · {nd.weekday} {nd.time}</p>
                <h2 className="mt-1 font-ns-display text-2xl font-extrabold md:text-4xl">{next.title}</h2>
                <p className="mt-1 text-white/75">{next.venue} · {next.city}</p>
              </div>
              <Countdown to={next.startsAt} variant="blocks" tone="glass" doneLabel="Going live" />
            </div>
          </Link>
        </section>

        <Rail title="Upcoming" href="/stream/browse/upcoming" tone="dark">
          {upcoming.slice(1).map((s) => <StreamCard key={s.id} s={s} />)}
        </Rail>

        <Rail title="Top 10 most watched" href="/stream/browse/replays" tone="dark">
          {top10.map((s, i) => <RankCard key={s.id} s={s} rank={i + 1} />)}
        </Rail>

        <Rail title="Replays" href="/stream/browse/replays" tone="dark">
          {replays.map((s) => <PosterCard key={s.id} s={s} />)}
        </Rail>

        {/* Cross-platform: be there in person */}
        <section className="px-5 md:px-12">
          <div className="grid gap-6 rounded-3xl bg-nt-mint p-6 text-nt-forest md:grid-cols-[1fr_auto] md:items-center md:p-10">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
              <img src={asset("/brand/nexticket-logo-mono-black.svg")} alt="NexTicket" className="h-7 w-auto" />
              <p className="mt-4 font-nt-display text-3xl font-bold leading-tight md:text-4xl">Watching from home?<br />Next time, be there.</p>
            </div>
            <div className="no-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1">
              {withTickets.map((s) => (
                <Link key={s.id} href={`/tickets/event/${s.eventId}`} className="group relative block aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-xl md:w-32">
                  <Image src={s.poster ?? s.image} alt={s.title} fill sizes="128px" className="object-cover transition-transform group-hover:scale-105" />
                </Link>
              ))}
              <Link href="/tickets" className="flex aspect-[3/4] w-24 shrink-0 items-center justify-center rounded-xl bg-nt-forest text-center text-sm font-semibold text-white hover:bg-nt-night md:w-32">
                All events →
              </Link>
            </div>
          </div>
        </section>

        <CreatorCta />

        <Rail title="Sports" href="/stream/browse/sports" tone="dark">
          {inCategory("sports").map((s) => <StreamCard key={s.id} s={s} />)}
        </Rail>

        <Rail title="Music" href="/stream/browse/music" tone="dark">
          {inCategory("music").map((s) => <PosterCard key={s.id} s={s} />)}
        </Rail>

        <Rail title="Talks & culture" href="/stream/browse/talks" tone="dark">
          {[...inCategory("talks"), ...inCategory("culture")].map((s) => <StreamCard key={s.id} s={s} />)}
        </Rail>
      </div>
    </>
  );
}
