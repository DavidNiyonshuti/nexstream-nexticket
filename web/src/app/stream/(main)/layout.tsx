import Link from "next/link";
import { Apple, ArrowUpRight, Globe, Play } from "lucide-react";
import { socials } from "@/components/SocialIcons";
import { StreamNav } from "../_components/StreamNav";
import { ThemeScope } from "@/components/Theme";
import { asset } from "@/lib/asset";

const cols = [
  { title: "Watch", links: [["Live now", "/stream/browse/live"], ["Upcoming", "/stream/browse/upcoming"], ["Replays", "/stream/browse/replays"], ["Search", "/stream/search"]] },
  { title: "Categories", links: [["Music", "/stream/browse/music"], ["Sports", "/stream/browse/sports"], ["Talks", "/stream/browse/talks"], ["Comedy", "/stream/browse/comedy"]] },
  { title: "Company", links: [["About", "/"], ["Become a creator", "/stream/creators"], ["Careers", "/"], ["Press", "/"]] },
  { title: "Help", links: [["Help centre", "/"], ["Devices", "/"], ["Account", "/stream/login"], ["Contact", "/"]] },
] as const;

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeScope platform="stream" className="min-h-dvh bg-ns-bg text-ns-text">
      <StreamNav />
      <main className="pb-24 md:pb-0">{children}</main>

      <footer className="mt-24 px-3 pb-28 md:px-6 md:pb-6">
        <div className="rounded-3xl bg-ns-surface p-6 ring-1 ring-ns-border md:p-10">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
              <img src={asset("/brand/nexstream-logo-reversed.svg")} alt="NexStream" className="show-dark h-6 w-auto" />
              {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
              <img src={asset("/brand/nexstream-logo-primary.svg")} alt="NexStream" className="show-light h-6 w-auto" />
              <p className="mt-4 max-w-xs text-sm text-ns-muted">Live events, streamed. Replays whenever you want.</p>
              <div className="mt-6 flex gap-2">
                {socials.map(({ label, Icon }) => (
                  <a key={label} href="#" aria-label={label} className="flex size-10 items-center justify-center rounded-full bg-ns-surface-2 text-ns-muted hover:text-ns-text">
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <a href="#" className="inline-flex items-center gap-2 rounded-xl bg-ns-bg px-3.5 py-2 text-left ring-1 ring-ns-border hover:bg-ns-surface-2">
                  <Apple className="size-5" /><span className="text-xs leading-tight text-ns-muted">Download on<br /><b className="text-sm text-ns-text">App Store</b></span>
                </a>
                <a href="#" className="inline-flex items-center gap-2 rounded-xl bg-ns-bg px-3.5 py-2 text-left ring-1 ring-ns-border hover:bg-ns-surface-2">
                  <Play className="size-5" /><span className="text-xs leading-tight text-ns-muted">Get it on<br /><b className="text-sm text-ns-text">Google Play</b></span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
              {cols.map((c) => (
                <div key={c.title}>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-ns-muted">{c.title}</h3>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {c.links.map(([label, href]) => (
                      <li key={label}><Link href={href} className="text-ns-text/85 hover:text-ns-text">{label}</Link></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* cross-platform card */}
          <div className="mt-10 flex flex-col gap-4 rounded-2xl bg-nt-mint p-5 text-nt-forest sm:flex-row sm:items-center sm:justify-between">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
              <img src={asset("/brand/nexticket-logo-mono-black.svg")} alt="NexTicket" className="h-5 w-auto" />
              <p className="mt-2 font-nt-display text-lg font-semibold">Rather be there? Get tickets.</p>
            </div>
            <Link href="/tickets" className="inline-flex items-center gap-2 self-start rounded-full bg-nt-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-nt-night sm:self-auto">Open NexTicket <ArrowUpRight className="size-4" /></Link>
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-ns-border pt-6 text-xs text-ns-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Nexventures Ltd. Kigali, Rwanda.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/" className="hover:text-ns-text">Privacy</Link>
              <Link href="/" className="hover:text-ns-text">Terms</Link>
              <Link href="/" className="hover:text-ns-text">Cookies</Link>
              <span className="inline-flex items-center gap-1.5"><Globe className="size-3.5" /> English · RWF</span>
            </div>
          </div>
        </div>
      </footer>
    </ThemeScope>
  );
}
