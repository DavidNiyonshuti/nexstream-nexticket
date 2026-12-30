import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { History, MessagesSquare, Radio, Ticket } from "lucide-react";
import { img } from "@/lib/img";
import { PartnerAuthForm } from "@/components/PartnerAuthForm";
import { asset } from "@/lib/asset";

export const metadata: Metadata = { title: "Creators" };

const perks = [
  { icon: Radio, t: "Go live in 4K", d: "From one phone to a full OB truck." },
  { icon: Ticket, t: "Free or paid", d: "Sell stream passes, or link NexTicket." },
  { icon: MessagesSquare, t: "Live chat", d: "Reactions, moderation, pinned messages." },
  { icon: History, t: "Replays", d: "Chapters and views, automatically." },
];

/** Creator sign in / apply. Distinct from the viewer sign-in at /stream/login. */
export default function CreatorsPage() {
  return (
    <div className="relative min-h-dvh overflow-hidden">
      <Image src={img("1598387993441-a364f854c3e1")} alt="" fill priority sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-ns-bg/50" />

      <div className="relative mx-auto grid min-h-dvh max-w-7xl gap-10 px-5 py-8 md:px-10 lg:grid-cols-[1.1fr_440px] lg:items-center">
        <div className="flex h-full flex-col">
          <Link href="/stream" aria-label="NexStream home" className="flex items-center gap-3 self-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
            <img src={asset("/brand/nexstream-logo-reversed.svg")} alt="NexStream" className="h-6 w-auto" />
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white ring-1 ring-white/15">Creators</span>
          </Link>
          <div className="my-auto py-12 lg:py-0">
            <h1 className="font-ns-display text-5xl font-extrabold leading-[1.02] tracking-tight text-white md:text-7xl">Your stage.<br />Their screens.</h1>
            <ul className="mt-10 grid max-w-xl gap-3 sm:grid-cols-2">
              {perks.map(({ icon: Icon, t, d }) => (
                <li key={t} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-2xl">
                  <Icon className="size-5 text-ns-live" />
                  <p className="mt-2.5 font-semibold text-white">{t}</p>
                  <p className="text-sm text-white/65">{d}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="rounded-[28px] bg-ns-bg/60 p-7 text-white ring-1 ring-white/15 backdrop-blur-2xl backdrop-saturate-150 md:p-8">
          <h2 className="font-ns-display text-2xl font-extrabold">Creator studio</h2>
          <p className="mt-1 text-sm text-white/60">Sign in, or apply to stream your events.</p>
          <PartnerAuthForm dashboard="/studio" kind="creator" tone="dark" home="/stream" />
          <p className="mt-6 border-t border-white/10 pt-4 text-center text-xs text-white/50">
            Just watching? <Link href="/stream/login" className="text-white underline-offset-4 hover:underline">Viewer sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
