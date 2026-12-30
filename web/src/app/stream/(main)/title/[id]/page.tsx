import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarDays, Eye, MapPin, Play, Share2, Users } from "lucide-react";
import { StreamDetailSkeleton } from "@/components/Skeletons";
import { Countdown } from "@/components/Countdown";
import { Rail } from "@/components/Rail";
import { PlatformJump } from "@/components/PlatformJump";
import { formatDay } from "@/lib/img";
import { compactNumber } from "@/lib/time";
import { byId, categoryLabel, similar, streams } from "@/lib/stream-data";
import { byId as eventById } from "@/lib/tickets-data";
import { LiveBadge, PosterCard, ReplayBadge } from "../../../_components/Cards";
import { RemindButton } from "../../../_components/RemindButton";

export function generateStaticParams() {
  return streams.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/stream/title/[id]">): Promise<Metadata> {
  const s = byId((await params).id);
  return { title: s?.title ?? "Not found", description: s?.about };
}

async function TitleContent({ params }: Pick<PageProps<"/stream/title/[id]">, "params">) {
  const s = byId((await params).id);
  if (!s) notFound();
  const event = s.eventId ? eventById(s.eventId) : undefined;
  const d = formatDay(s.startsAt);

  return (
    <article>
      {/* Backdrop + poster. Landscape on wide screens, poster on phones. */}
      <div className="relative -mt-[76px] h-[58svh] min-h-[380px] w-full overflow-hidden bg-ns-surface md:h-[66vh]">
        <Image src={s.image} alt="" fill priority sizes="100vw" className={`object-cover ${s.poster ? "hidden md:block" : ""}`} style={{ objectPosition: s.focus ?? "center" }} />
        {s.poster && <Image src={s.poster} alt="" fill priority sizes="100vw" className="object-cover md:hidden" />}
      </div>

      <div className="relative z-10 mx-3 -mt-24 rounded-3xl bg-ns-bg/70 p-5 ring-1 ring-white/10 backdrop-blur-2xl backdrop-saturate-150 md:mx-12 md:-mt-32 md:p-10">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px] lg:gap-12">
          <div className="flex gap-6">
            {s.poster && (
              <div className="relative hidden aspect-[2/3] w-44 shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/10 md:block">
                <Image src={s.poster} alt={`${s.title} poster`} fill sizes="176px" className="object-cover" />
              </div>
            )}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-ns-muted">
                {s.status === "live" && <LiveBadge />}
                {s.status === "replay" && <ReplayBadge duration={s.duration} />}
                {s.status === "upcoming" && <span className="rounded-md bg-ns-live px-2 py-0.5 text-white">Upcoming</span>}
                <span>{categoryLabel(s.category)}</span>
              </div>
              <h1 className="mt-2 font-ns-display text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">{s.title}</h1>
              <p className="mt-2 text-lg text-ns-text/85">{s.tagline}</p>

              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-ns-muted">
                <li className="flex items-center gap-1.5"><CalendarDays className="size-4" />{d.weekday} {d.day} {d.month} · {d.time}</li>
                <li className="flex items-center gap-1.5"><MapPin className="size-4" />{s.venue}, {s.city}</li>
                {s.status === "live" && s.watching && <li className="flex items-center gap-1.5 text-ns-text"><Users className="size-4" />{compactNumber(s.watching)} watching</li>}
                {s.status === "replay" && <li className="flex items-center gap-1.5"><Eye className="size-4" />{compactNumber(s.views)} views</li>}
              </ul>

              {s.status === "upcoming" && <Countdown to={s.startsAt} variant="blocks" className="mt-6" doneLabel="Going live now" />}

              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                {s.status === "upcoming" ? (
                  <RemindButton />
                ) : (
                  <Link href={`/stream/watch/${s.id}`} className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 font-semibold text-ns-bg hover:bg-white/90">
                    <Play className="size-5 fill-current" /> {s.status === "live" ? "Watch live" : "Watch replay"}
                  </Link>
                )}
                {s.status === "upcoming" && (
                  <Link href={`/stream/watch/${s.id}`} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3.5 font-semibold ring-1 ring-white/15 hover:bg-white/20">
                    Waiting room
                  </Link>
                )}
                <button aria-label="Share" className="flex size-12 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15 hover:bg-white/20"><Share2 className="size-5" /></button>
                <PlatformJump
                  to="tickets"
                  href={event ? `/tickets/event/${event.id}` : "/tickets"}
                  label={event ? (s.status === "replay" ? "Event page" : "Get tickets") : "Live events"}
                />
              </div>
              <p className="mt-6 max-w-2xl leading-relaxed text-ns-text/80">{s.about}</p>
            </div>
          </div>

          <aside className="space-y-5 text-sm">
            <div>
              <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ns-muted">Featuring</h2>
              <ul className="flex flex-wrap gap-2">
                {s.featuring.map((f) => <li key={f} className="rounded-full bg-white/10 px-3 py-1.5 ring-1 ring-white/10">{f}</li>)}
              </ul>
            </div>
            {s.chapters && (
              <div>
                <h2 className="mb-2 text-xs font-semibold uppercase tracking-[0.14em] text-ns-muted">Chapters</h2>
                <ol className="divide-y divide-white/10 rounded-2xl bg-white/5 ring-1 ring-white/10">
                  {s.chapters.map((c) => (
                    <li key={c.at}>
                      <Link href={`/stream/watch/${s.id}?t=${encodeURIComponent(c.at)}`} className="flex items-center gap-3 px-4 py-3 hover:bg-white/5">
                        <span className="tabular w-16 text-ns-live">{c.at}</span>{c.title}
                      </Link>
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {event && (
              <Link href={`/tickets/event/${event.id}`} className="block rounded-2xl bg-white/5 p-4 ring-1 ring-white/10 hover:bg-white/10">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-nt-mint">{s.status === "replay" ? "The event" : "In person"}</p>
                <p className="mt-1 font-semibold">{event.title}</p>
                <p className="text-ns-muted">{event.venue} · {event.city}</p>
              </Link>
            )}
          </aside>
        </div>
      </div>

      <Rail title="More like this" tone="dark" className="mt-14">
        {similar(s).map((x) => <PosterCard key={x.id} s={x} />)}
      </Rail>
    </article>
  );
}

// params are read inside Suspense so every link shares one instant navigation shell
export default function TitlePage({ params }: PageProps<"/stream/title/[id]">) {
  return (
    <Suspense fallback={<StreamDetailSkeleton />}>
      <TitleContent params={params} />
    </Suspense>
  );
}
