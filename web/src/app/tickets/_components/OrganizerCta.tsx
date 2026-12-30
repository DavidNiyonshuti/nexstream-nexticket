import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Armchair, QrCode, Radio, Wallet } from "lucide-react";
import { img } from "@/lib/img";

const perks = [
  { icon: Armchair, label: "Seat maps & tiers" },
  { icon: QrCode, label: "QR check-in" },
  { icon: Wallet, label: "MoMo payouts in 48h" },
  { icon: Radio, label: "Stream it on NexStream" },
];

/** Prompts visitors to become organizers. */
export function OrganizerCta() {
  return (
    <section className="px-3 md:px-8">
      <div className="grid overflow-hidden rounded-[32px] bg-nt-forest text-white lg:grid-cols-[1.1fr_1fr]">
        <div className="flex flex-col justify-between gap-8 p-7 md:p-12">
          <div>
            <span className="inline-flex rounded-full bg-nt-mint px-3 py-1 text-xs font-bold text-nt-forest">For organizers</span>
            <h2 className="mt-5 font-nt-display text-4xl font-bold leading-[1.05] tracking-tight md:text-5xl">Hosting something?<br />Sell out here.</h2>
            <ul className="mt-7 grid gap-3 sm:grid-cols-2">
              {perks.map(({ icon: Icon, label }) => (
                <li key={label} className="flex items-center gap-3 rounded-2xl bg-white/10 p-3 ring-1 ring-white/10">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-nt-mint text-nt-forest"><Icon className="size-5" /></span>
                  <span className="text-sm font-medium">{label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/tickets/organizers" className="inline-flex items-center gap-2 rounded-full bg-nt-mint px-6 py-3.5 font-semibold text-nt-forest hover:bg-[#59e8ad]">
              Become an organizer <ArrowRight className="size-4" />
            </Link>
            <Link href="/tickets/organizers" className="rounded-full px-5 py-3.5 font-semibold text-white ring-1 ring-white/25 hover:bg-white/10">
              Organizer sign in
            </Link>
          </div>
        </div>

        <div className="relative min-h-[300px]">
          <Image src={img("1540575467063-178a50c2df87")} alt="" fill sizes="(min-width: 1024px) 45vw, 100vw" className="object-cover" />
          {/* glass stat cards */}
          <div className="absolute inset-x-5 bottom-5 grid grid-cols-3 gap-2 md:inset-x-8 md:bottom-8">
            {[["0", "setup fee"], ["48h", "payouts"], ["120k+", "fans"]].map(([v, l]) => (
              <div key={l} className="rounded-2xl bg-white/20 p-3 text-center ring-1 ring-white/30 backdrop-blur-xl">
                <p className="font-nt-display text-2xl font-bold">{v}</p>
                <p className="text-xs text-white/85">{l}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
