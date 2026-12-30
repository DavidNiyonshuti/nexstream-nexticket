import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, Armchair, Building2, CalendarDays, Clock, Heart, MapPin, Play, RotateCcw, Share2 } from "lucide-react";
import { Countdown } from "@/components/Countdown";
import { EventSkeleton } from "@/components/Skeletons";
import { PlatformJump } from "@/components/PlatformJump";
import { Rail } from "@/components/Rail";
import { formatDay, rwf } from "@/lib/img";
import { byId, events, fromPrice, isEnded, similar } from "@/lib/tickets-data";
import { byId as streamById } from "@/lib/stream-data";
import { compactNumber } from "@/lib/time";
import { getPlan } from "@/lib/venues";
import { EventCard } from "../../../_components/EventCard";
import { TicketChooser } from "../../../_components/TicketChooser";
import { TicketPanel } from "../../../_components/TicketPanel";
import { asset } from "@/lib/asset";

export function generateStaticParams() {
  return events.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: PageProps<"/tickets/event/[id]">): Promise<Metadata> {
  const e = byId((await params).id);
  return { title: e?.title ?? "Not found", description: e?.about };
}

async function EventPageContent({ params }: Pick<PageProps<"/tickets/event/[id]">, "params">) {
  const e = byId((await params).id);
  if (!e) notFound();
  const ended = isEnded(e);
  const d = formatDay(e.date);
  const end = e.endDate ? formatDay(e.endDate) : undefined;
  const stream = e.streamId ? streamById(e.streamId) : undefined;
  const plan = ended ? null : getPlan(e.id);
  const price = fromPrice(e);
  const maps = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${e.venue}, ${e.city}, Rwanda`)}`;

  const facts = [
    { icon: CalendarDays, label: end ? `${d.day} – ${end.day} ${end.month}` : d.long },
    { icon: Clock, label: d.time },
    { icon: MapPin, label: `${e.venue}, ${e.city}` },
    { icon: Building2, label: e.organizer },
  ];

  return (
    <article className={`mx-auto max-w-7xl px-5 pt-6 md:px-8 ${ended ? "" : "pb-24 lg:pb-0"}`}>
      <div className="flex items-center justify-between">
        <Link href="/tickets" className="inline-flex items-center gap-2 text-sm font-medium text-nt-muted hover:text-nt-text">
          <ArrowLeft className="size-4" /> Events
        </Link>
        <div className="flex gap-2">
          <button aria-label="Save" className="flex size-10 items-center justify-center rounded-full bg-white/70 ring-1 ring-black/5 backdrop-blur-md hover:bg-white"><Heart className="size-4" /></button>
          <button aria-label="Share" className="flex size-10 items-center justify-center rounded-full bg-white/70 ring-1 ring-black/5 backdrop-blur-md hover:bg-white"><Share2 className="size-4" /></button>
        </div>
      </div>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1fr_400px] lg:gap-12">
        <div className="min-w-0">
          <div className="relative aspect-[16/9] overflow-hidden rounded-3xl bg-nt-forest-50">
            <Image src={e.image} alt="" fill priority sizes="(min-width: 1024px) 760px, 100vw" className={`object-cover ${ended ? "saturate-[.7]" : ""}`} style={{ objectPosition: e.focus ?? "center" }} />
            {ended && (
              <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1.5 text-sm font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">Ended</span>
            )}
          </div>

          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.12em] text-nt-success">{e.category}</p>
          <h1 className="mt-1 font-nt-display text-4xl font-bold leading-tight tracking-tight text-nt-forest md:text-6xl">{e.title}</h1>

          {!ended && (
            <div className="mt-6">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-nt-muted">Starts in</p>
              <Countdown to={e.date} variant="blocks" tone="light" doneLabel="Happening now" />
            </div>
          )}

          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {facts.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-3 rounded-2xl bg-nt-surface p-4 ring-1 ring-nt-border">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-nt-mint-50 text-nt-success"><Icon className="size-5" /></span>
                <span className="font-medium">{label}</span>
              </li>
            ))}
          </ul>

          <section className="mt-10">
            <h2 className="font-nt-display text-2xl font-semibold">About</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-nt-text/85">{e.about}</p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {e.lineup.map((l) => (
                <li key={l} className="rounded-full bg-nt-forest-50 px-4 py-2 text-sm font-medium text-nt-forest">{l}</li>
              ))}
            </ul>
          </section>

          {!ended && (
            <section className="mt-10">
              {stream ? (
                <Link href={`/stream/title/${stream.id}`} className="group flex items-center gap-4 rounded-3xl bg-ns-bg p-4 pr-6 text-ns-text">
                  <div className="relative aspect-video w-32 shrink-0 overflow-hidden rounded-2xl md:w-48">
                    <Image src={stream.image} alt="" fill sizes="192px" className="object-cover transition-transform group-hover:scale-105" />
                    <span className="absolute inset-0 flex items-center justify-center"><span className="flex size-10 items-center justify-center rounded-full bg-black/50 ring-1 ring-white/20 backdrop-blur-md"><Play className="size-4 fill-white" /></span></span>
                  </div>
                  <div className="min-w-0">
                    {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
                    <img src={asset("/brand/nexstream-logo-reversed.svg")} alt="NexStream" className="h-4 w-auto" />
                    <p className="mt-2 font-ns-display text-lg font-bold leading-snug">Also streaming live</p>
                    <p className="truncate text-sm text-ns-muted">{stream.tagline}</p>
                  </div>
                </Link>
              ) : (
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-ns-bg p-6 text-ns-text">
                  <p className="font-ns-display text-lg font-bold">More live on NexStream</p>
                  <PlatformJump to="stream" label="Open NexStream" />
                </div>
              )}
            </section>
          )}

          <section className="mt-10">
            <h2 className="font-nt-display text-2xl font-semibold">Location</h2>
            <div className="mt-4 overflow-hidden rounded-3xl ring-1 ring-nt-border">
              {/* Flat map placeholder: solid fills + grid, no imagery or gradients */}
              <div className="relative h-56 bg-nt-forest-50">
                <svg className="absolute inset-0 size-full text-nt-forest-100" aria-hidden>
                  <defs>
                    <pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse">
                      <path d="M32 0H0V32" fill="none" stroke="currentColor" strokeWidth="1.5" />
                    </pattern>
                  </defs>
                  <rect width="100%" height="100%" fill="url(#grid)" />
                  <path d="M-20 160 C 120 120, 220 200, 380 140 S 640 60, 900 120" fill="none" stroke="#ffffff" strokeWidth="14" />
                  <path d="M180 -10 L 260 260" fill="none" stroke="#ffffff" strokeWidth="10" />
                </svg>
                <span className="absolute left-1/2 top-1/2 flex size-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-nt-forest text-nt-mint ring-8 ring-nt-mint/30">
                  <MapPin className="size-6" />
                </span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 bg-nt-surface p-5">
                <div>
                  <p className="font-semibold">{e.venue}</p>
                  <p className="text-sm text-nt-muted">{e.address}</p>
                </div>
                <a href={maps} target="_blank" rel="noopener noreferrer" className="rounded-full px-4 py-2 text-sm font-semibold text-nt-success ring-1 ring-nt-border hover:bg-nt-forest-50">
                  Open in Maps
                </a>
              </div>
            </div>
          </section>
        </div>

        <aside id={plan ? undefined : "tickets"} className="scroll-mt-28 lg:sticky lg:top-28 lg:self-start">
          {ended ? (
            <div className="space-y-4">
              <div className="rounded-3xl bg-white/75 p-6 ring-1 ring-black/5 backdrop-blur-xl">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-nt-muted">Ended</p>
                <p className="mt-1 font-nt-display text-2xl font-semibold">{d.long}</p>
                <p className="mt-2 text-sm text-nt-muted">Tickets are no longer on sale.</p>
                <Link href="/tickets/browse/all" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-nt-success hover:text-nt-forest">
                  Upcoming events <ArrowRight className="size-4" />
                </Link>
              </div>
              {stream && (
                <Link href={`/stream/watch/${stream.id}`} className="group block overflow-hidden rounded-3xl bg-ns-bg text-ns-text">
                  <div className="relative aspect-video">
                    <Image src={stream.image} alt="" fill sizes="400px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="flex size-14 items-center justify-center rounded-full bg-black/50 ring-1 ring-white/20 backdrop-blur-md"><Play className="ml-0.5 size-6 fill-white" /></span>
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 p-5">
                    <div>
                      {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
                      <img src={asset("/brand/nexstream-logo-reversed.svg")} alt="NexStream" className="h-4 w-auto" />
                      <p className="mt-2 font-ns-display text-lg font-bold">Watch the replay</p>
                      <p className="text-sm text-ns-muted">{stream.duration ?? "Full show"}{stream.views ? ` · ${compactNumber(stream.views)} views` : ""}</p>
                    </div>
                    <RotateCcw className="size-5 text-ns-muted" />
                  </div>
                </Link>
              )}
            </div>
          ) : plan ? (
            <div className="rounded-3xl bg-white/75 p-6 ring-1 ring-black/5 backdrop-blur-xl">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-nt-muted">{plan.venue}</p>
              <p className="mt-1 font-nt-display text-2xl font-semibold">Choose your seats</p>
              <ul className="mt-4 space-y-2">
                {plan.tiers.map((t) => (
                  <li key={t.id} className="flex items-center justify-between text-sm">
                    <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full" style={{ background: t.color }} />{t.name}</span>
                    <span className="font-semibold">{rwf(t.price)}</span>
                  </li>
                ))}
              </ul>
              <a href="#tickets" className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-nt-forest py-4 font-semibold text-white hover:bg-nt-night">
                <Armchair className="size-5" /> Pick seats
              </a>
              <p className="mt-3 text-center text-xs text-nt-muted">Interactive floor plan · instant QR</p>
            </div>
          ) : (
            <TicketPanel tiers={e.tiers} eventId={e.id} />
          )}
        </aside>
      </div>

      {plan && (
        <section id="tickets" className="mt-14 scroll-mt-28">
          <h2 className="mb-5 font-nt-display text-3xl font-semibold tracking-tight">Tickets</h2>
          <TicketChooser plan={plan} tiers={e.tiers} eventId={e.id} />
        </section>
      )}

      {!ended && (
        <div className="fixed inset-x-3 bottom-3 z-30 flex items-center justify-between gap-4 rounded-full bg-white/80 py-2 pl-5 pr-2 shadow-[0_8px_30px_rgba(11,31,24,0.12)] ring-1 ring-black/5 backdrop-blur-xl lg:hidden">
          <div className="min-w-0">
            <p className="truncate text-xs text-nt-muted">{d.weekday} {d.day} {d.month} · {d.time}</p>
            <p className="font-semibold">{price === 0 ? "Free" : `from ${rwf(price)}`}</p>
          </div>
          <a href="#tickets" className="shrink-0 rounded-full bg-nt-forest px-6 py-3 font-semibold text-white">{plan ? "Pick seats" : "Get tickets"}</a>
        </div>
      )}

      <div className="-mx-5 mt-16 md:-mx-8">
        <Rail title={ended ? "Coming up" : "You might also like"} tone="light" inset="contained">
          {similar(e).map((x) => <EventCard key={x.id} e={x} />)}
        </Rail>
      </div>
    </article>
  );
}

// params are read inside Suspense so every link shares one instant navigation shell
export default function EventPage({ params }: PageProps<"/tickets/event/[id]">) {
  return (
    <Suspense fallback={<EventSkeleton />}>
      <EventPageContent params={params} />
    </Suspense>
  );
}
