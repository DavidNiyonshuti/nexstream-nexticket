import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { asset } from "@/lib/asset";

/** Nexventures front door: pick a platform. */
export default function Home() {
  return (
    <main className="grid min-h-dvh md:grid-cols-2">
      <Link href="/stream" className="group flex flex-col justify-between bg-ns-bg p-8 text-ns-text md:p-14">
        <span className="font-ns-body text-sm text-ns-muted">Watch</span>
        {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
        <img src={asset("/brand/nexstream-logo-reversed.svg")} alt="NexStream" className="w-[min(80%,420px)] transition-transform duration-500 group-hover:scale-[1.03]" />
        <span className="inline-flex items-center gap-2 font-ns-body font-semibold">
          Open NexStream <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
      <Link href="/tickets" className="group flex flex-col justify-between bg-nt-bg p-8 text-nt-forest md:p-14">
        <span className="font-nt-body text-sm text-nt-muted">Go</span>
        {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
        <img src={asset("/brand/nexticket-logo-primary.svg")} alt="NexTicket" className="w-[min(80%,420px)] transition-transform duration-500 group-hover:scale-[1.03]" />
        <span className="inline-flex items-center gap-2 font-nt-body font-semibold">
          Open NexTicket <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" />
        </span>
      </Link>
      <Link href="/signin/admin" className="fixed bottom-4 right-4 rounded-full bg-white/80 px-3 py-1.5 text-xs font-medium text-zinc-600 ring-1 ring-black/10 backdrop-blur hover:text-zinc-900">
        Admin
      </Link>
    </main>
  );
}
