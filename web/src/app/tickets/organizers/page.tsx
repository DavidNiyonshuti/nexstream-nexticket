import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Armchair, QrCode, Radio, Wallet } from "lucide-react";
import { img } from "@/lib/img";
import { PartnerAuthForm } from "@/components/PartnerAuthForm";
import { asset } from "@/lib/asset";

export const metadata: Metadata = { title: "Organizers" };

const perks = [
  { icon: Armchair, t: "Seat maps & tiers", d: "Arenas, theatres or open grounds." },
  { icon: QrCode, t: "QR check-in", d: "Scan at the door with any phone." },
  { icon: Wallet, t: "Fast payouts", d: "MoMo or bank, within 48 hours." },
  { icon: Radio, t: "Stream it", d: "Sell online passes on NexStream." },
];

/** Organizer sign in / apply. Distinct from the fan sign-in at /tickets/login. */
export default function OrganizersPage() {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.05fr]">
      <div className="flex flex-col px-5 py-8 md:px-12">
        <Link href="/tickets" aria-label="NexTicket home" className="flex items-center gap-3 self-start">
          {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
          <img src={asset("/brand/nexticket-logo-primary.svg")} alt="NexTicket" className="h-7 w-auto" />
          <span className="rounded-full bg-nt-mint px-2.5 py-1 text-xs font-bold text-nt-forest">Organizers</span>
        </Link>
        <div className="mx-auto my-auto w-full max-w-sm py-12">
          <h1 className="font-nt-display text-4xl font-bold tracking-tight text-nt-forest">Organizer hub</h1>
          <p className="mt-2 text-nt-muted">Sign in, or apply to sell tickets.</p>
          <PartnerAuthForm dashboard="/hub" kind="organizer" tone="light" home="/tickets" />
          <p className="mt-8 border-t border-nt-border pt-4 text-center text-xs text-nt-muted">
            Buying tickets? <Link href="/tickets/login" className="font-semibold text-nt-success underline-offset-4 hover:underline">Fan sign in</Link>
          </p>
        </div>
      </div>

      <div className="relative hidden p-4 lg:block">
        <div className="relative flex size-full flex-col justify-end overflow-hidden rounded-[32px] p-8">
          <Image src={img("1540575467063-178a50c2df87")} alt="" fill priority sizes="50vw" className="object-cover" />
          <div className="absolute inset-0 bg-nt-night/45" />
          <div className="relative">
            <h2 className="font-nt-display text-5xl font-bold leading-[1.02] text-white">Hosting something?<br />Sell out here.</h2>
            <ul className="mt-8 grid grid-cols-2 gap-3">
              {perks.map(({ icon: Icon, t, d }) => (
                <li key={t} className="rounded-2xl bg-white/20 p-4 text-white ring-1 ring-white/30 backdrop-blur-xl">
                  <Icon className="size-5" />
                  <p className="mt-2.5 font-semibold">{t}</p>
                  <p className="text-sm text-white/80">{d}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
