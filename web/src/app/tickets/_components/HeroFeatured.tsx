"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, MapPin, Play } from "lucide-react";
import { Countdown } from "@/components/Countdown";

export type HeroItem = {
  id: string;
  title: string;
  category: string;
  when: string;        // preformatted "Sat 16 Jan · 18:00"
  date: string;        // ISO for countdown
  venue: string;
  image: string;
  poster?: string;
  price: string;
  streamed: boolean;
};

/**
 * Featured events. Blurred copy of the art as backdrop (blur, never gradients),
 * a poster card (2:3 when we have one, 16:9 otherwise) and a frosted info panel.
 */
export function HeroFeatured({ items }: { items: HeroItem[] }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || items.length < 2) return;
    const id = setInterval(() => setI((n) => (n + 1) % items.length), 7500);
    return () => clearInterval(id);
  }, [paused, items.length]);

  const e = items[i];
  const art = e.poster ?? e.image;

  return (
    <section
      className="relative isolate overflow-hidden rounded-[32px] bg-nt-night"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured events"
    >
      {items.map((x, n) => (
        <Image
          key={x.id}
          src={x.poster ?? x.image}
          alt=""
          fill
          priority={n === 0}
          sizes="100vw"
          className="-z-10 scale-110 object-cover blur-2xl transition-opacity duration-1000"
          style={{ opacity: n === i ? 1 : 0 }}
        />
      ))}
      <div className="absolute inset-0 -z-10 bg-nt-night/40" />

      <div className="flex flex-col items-center gap-6 p-4 sm:p-6 md:flex-row md:items-stretch md:gap-8 md:p-10">
        {/* poster / art card */}
        <Link
          key={`${e.id}-art`}
          href={`/tickets/event/${e.id}`}
          className={`relative shrink-0 animate-[heroIn_.6s_ease-out] overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/20 ${
            e.poster ? "aspect-[2/3] w-44 sm:w-52 md:w-64" : "aspect-video w-full md:w-[440px] md:self-center"
          }`}
        >
          <Image src={art} alt={e.title} fill sizes="(min-width: 768px) 440px, 100vw" className="object-cover" />
        </Link>

        {/* glass panel */}
        <div key={e.id} className="flex w-full min-w-0 flex-1 animate-[heroIn_.6s_ease-out] flex-col justify-between gap-6 rounded-3xl bg-white/12 p-5 text-white ring-1 ring-white/25 backdrop-blur-2xl backdrop-saturate-150 md:p-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="rounded-full bg-nt-mint px-3 py-1 text-nt-forest">Featured</span>
              <span className="rounded-full bg-white/15 px-3 py-1 capitalize ring-1 ring-white/20">{e.category}</span>
              {e.streamed && (
                <span className="inline-flex items-center gap-1 rounded-full bg-black/40 px-3 py-1 ring-1 ring-white/15">
                  <Play className="size-3 fill-ns-live text-ns-live" /> Also streaming
                </span>
              )}
            </div>
            <h2 className="mt-4 font-nt-display text-4xl font-bold leading-[1.02] tracking-tight md:text-6xl">{e.title}</h2>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-white/80">
              <span>{e.when}</span>
              <span className="inline-flex items-center gap-1"><MapPin className="size-4" />{e.venue}</span>
            </p>
          </div>

          <Countdown to={e.date} variant="blocks" tone="glass" doneLabel="Happening now" />

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs text-white/70">from</p>
              <p className="text-xl font-semibold">{e.price}</p>
            </div>
            <Link href={`/tickets/event/${e.id}`} className="inline-flex items-center gap-2 rounded-full bg-nt-mint px-6 py-3.5 font-semibold text-nt-forest hover:bg-[#59e8ad]">
              Get tickets <ArrowRight className="size-4" />
            </Link>
          </div>

          {items.length > 1 && (
            <div className="flex gap-2" role="tablist" aria-label="Featured events">
              {items.map((x, n) => (
                <button
                  key={x.id}
                  role="tab"
                  aria-selected={n === i}
                  aria-label={x.title}
                  onClick={() => setI(n)}
                  className={`h-1.5 rounded-full transition-all ${n === i ? "w-8 bg-white" : "w-3 bg-white/40 hover:bg-white/70"}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      <style>{`@keyframes heroIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}`}</style>
    </section>
  );
}
