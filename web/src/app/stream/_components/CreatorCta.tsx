import Image from "next/image";
import Link from "next/link";
import { ArrowRight, History, MessagesSquare, Radio, Ticket } from "lucide-react";
import { img } from "@/lib/img";

const perks = [
  { icon: Radio, label: "Go live in 4K" },
  { icon: Ticket, label: "Free or paid streams" },
  { icon: MessagesSquare, label: "Live chat & reactions" },
  { icon: History, label: "Replays with chapters" },
];

/** Prompts viewers to become creators (stream their own events). */
export function CreatorCta() {
  return (
    <section className="px-3 md:px-12">
      <div className="relative overflow-hidden rounded-[32px] ring-1 ring-white/10">
        <Image src={img("1598387993441-a364f854c3e1")} alt="" fill sizes="100vw" className="object-cover" />
        <div className="relative grid gap-8 bg-ns-bg/55 p-7 backdrop-blur-[2px] md:p-12 lg:grid-cols-[1.2fr_1fr] lg:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ns-red px-3 py-1 text-xs font-bold text-white">
              <span className="size-1.5 rounded-full bg-white" /> For creators
            </span>
            <h2 className="mt-5 font-ns-display text-4xl font-extrabold leading-[1.05] tracking-tight text-white md:text-6xl">Your stage.<br />Their screens.</h2>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/stream/creators" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 font-semibold text-ns-bg hover:bg-white/90">
                Become a creator <ArrowRight className="size-4" />
              </Link>
              <Link href="/stream/creators" className="rounded-full bg-white/10 px-5 py-3.5 font-semibold text-white ring-1 ring-white/20 backdrop-blur-xl hover:bg-white/20">
                Creator sign in
              </Link>
            </div>
          </div>
          <ul className="grid grid-cols-2 gap-2.5">
            {perks.map(({ icon: Icon, label }) => (
              <li key={label} className="rounded-2xl bg-white/10 p-4 text-white ring-1 ring-white/15 backdrop-blur-2xl">
                <Icon className="size-5 text-ns-live" />
                <p className="mt-3 text-sm font-semibold leading-snug">{label}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
