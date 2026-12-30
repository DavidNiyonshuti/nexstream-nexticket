import Link from "next/link";
import { Apple, Globe, Play } from "lucide-react";
import { socials } from "@/components/SocialIcons";
import { PlatformJump } from "@/components/PlatformJump";
import { TicketNav } from "../_components/TicketNav";
import { ThemeScope } from "@/components/Theme";
import { asset } from "@/lib/asset";

const cols = [
  { title: "Discover", links: [["This week", "/tickets/search?when=week"], ["All events", "/tickets/browse/all"], ["Free events", "/tickets/search?free=1"], ["Past events", "/tickets/browse/past"]] },
  { title: "Categories", links: [["Concerts", "/tickets/browse/concerts"], ["Sports", "/tickets/browse/sports"], ["Conferences", "/tickets/browse/conferences"], ["Festivals", "/tickets/browse/festivals"]] },
  { title: "Company", links: [["About", "/"], ["Become an organizer", "/tickets/organizers"], ["Careers", "/"], ["Press", "/"]] },
  { title: "Help", links: [["Help centre", "/"], ["Refunds", "/"], ["My tickets", "/tickets/login"], ["Contact", "/"]] },
] as const;

export default function MainLayout({ children }: { children: React.ReactNode }) {
  return (
    <ThemeScope platform="tickets" className="min-h-dvh bg-nt-bg text-nt-text">
      <TicketNav />
      <main>{children}</main>

      <footer className="mt-24 px-3 pb-6 md:px-6">
        <div className="mx-auto max-w-7xl rounded-[32px] bg-nt-surface p-6 ring-1 ring-nt-border md:p-10">
          <div className="grid gap-10 lg:grid-cols-[1.2fr_2fr]">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
              <img src={asset("/brand/nexticket-logo-primary.svg")} alt="NexTicket" className="show-light h-7 w-auto" />
              {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
              <img src={asset("/brand/nexticket-logo-reversed.svg")} alt="NexTicket" className="show-dark h-7 w-auto" />
              <p className="mt-4 max-w-xs text-sm text-nt-muted">Concerts, matches and talks across Rwanda. Tickets in seconds.</p>
              <div className="mt-6 flex gap-2">
                {socials.map(({ label, Icon }) => (
                  <a key={label} href="#" aria-label={label} className="flex size-10 items-center justify-center rounded-full bg-nt-forest-50 text-nt-forest hover:bg-nt-mint-100">
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-2">
                <a href="#" className="inline-flex items-center gap-2 rounded-xl bg-nt-forest px-3.5 py-2 text-left text-white hover:bg-nt-night">
                  <Apple className="size-5" /><span className="text-xs leading-tight text-white/70">Download on<br /><b className="text-sm text-white">App Store</b></span>
                </a>
                <a href="#" className="inline-flex items-center gap-2 rounded-xl bg-nt-forest px-3.5 py-2 text-left text-white hover:bg-nt-night">
                  <Play className="size-5" /><span className="text-xs leading-tight text-white/70">Get it on<br /><b className="text-sm text-white">Google Play</b></span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
              {cols.map((c) => (
                <div key={c.title}>
                  <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-nt-muted">{c.title}</h3>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    {c.links.map(([label, href]) => (
                      <li key={label}><Link href={href} className="text-nt-text/80 hover:text-nt-forest">{label}</Link></li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* cross-platform */}
          <div className="mt-10 flex flex-col gap-4 rounded-2xl bg-ns-bg p-5 text-ns-text sm:flex-row sm:items-center sm:justify-between">
            <div>
              {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
              <img src={asset("/brand/nexstream-logo-reversed.svg")} alt="NexStream" className="h-4 w-auto" />
              <p className="mt-2 font-ns-display text-lg font-bold">Can’t make it? Watch it live.</p>
            </div>
            <PlatformJump to="stream" label="Open NexStream" className="self-start sm:self-auto" />
          </div>

          <div className="mt-8 flex flex-col gap-3 border-t border-nt-border pt-6 text-xs text-nt-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Nexventures Ltd. Kigali, Rwanda.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <Link href="/" className="hover:text-nt-text">Privacy</Link>
              <Link href="/" className="hover:text-nt-text">Terms</Link>
              <Link href="/" className="hover:text-nt-text">Cookies</Link>
              <span className="inline-flex items-center gap-1.5"><Globe className="size-3.5" /> English · RWF</span>
            </div>
          </div>
        </div>
      </footer>
    </ThemeScope>
  );
}
