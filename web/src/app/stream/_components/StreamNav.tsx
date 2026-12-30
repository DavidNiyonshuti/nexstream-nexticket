"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { History, Home, Radio, Search, CalendarClock } from "lucide-react";
import { PlatformJump } from "@/components/PlatformJump";
import { ThemeToggle } from "@/components/Theme";
import { asset } from "@/lib/asset";

const links = [
  { href: "/stream", label: "Home", icon: Home },
  { href: "/stream/browse/live", label: "Live", icon: Radio },
  { href: "/stream/browse/upcoming", label: "Upcoming", icon: CalendarClock },
  { href: "/stream/browse/replays", label: "Replays", icon: History },
];

export function StreamNav() {
  const path = usePathname();
  const router = useRouter();
  const active = (href: string) => (href === "/stream" ? path === "/stream" : path.startsWith(href));

  return (
    <>
      {/* floating glass header — total height 76px (home hero tucks under it) */}
      <header className="sticky top-0 z-40 px-3 pb-2 pt-3 md:px-6">
        <nav className="flex h-14 items-center gap-3 rounded-2xl bg-ns-bg/55 pl-4 pr-2 ring-1 ring-white/10 backdrop-blur-2xl backdrop-saturate-150 md:gap-6 md:pl-5">
          <Link href="/stream" aria-label="NexStream home" className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
            <img src={asset("/brand/nexstream-logo-reversed.svg")} alt="NexStream" className="show-dark h-[18px] w-auto md:h-5" />
            {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
            <img src={asset("/brand/nexstream-logo-primary.svg")} alt="NexStream" className="show-light h-[18px] w-auto md:h-5" />
          </Link>

          <ul className="hidden items-center gap-1 rounded-full bg-white/5 p-1 ring-1 ring-white/5 md:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={active(l.href) ? "page" : undefined}
                  className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active(l.href) ? "bg-white text-ns-bg" : "text-white/70 hover:text-white"
                  }`}
                >
                  {l.href === "/stream/browse/live" && <span className="size-1.5 rounded-full bg-ns-red" />}
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <form
            role="search"
            className="ml-auto hidden lg:block"
            onSubmit={(e) => {
              e.preventDefault();
              const q = new FormData(e.currentTarget).get("q")?.toString().trim() ?? "";
              router.push(`/stream/search${q ? `?q=${encodeURIComponent(q)}` : ""}`);
            }}
          >
            <label className="flex h-10 w-64 items-center gap-2 rounded-full bg-white/5 px-3.5 text-sm ring-1 ring-white/10 focus-within:ring-white/30 xl:w-80">
              <Search className="size-4 text-white/60" />
              <input name="q" placeholder="Search streams" aria-label="Search streams" className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-white/45" />
            </label>
          </form>

          <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
            <Link href="/stream/search" aria-label="Search" className="flex size-10 items-center justify-center rounded-full text-white/75 hover:bg-white/10 hover:text-white lg:hidden">
              <Search className="size-5" />
            </Link>
            <Link href="/stream/creators" className="hidden items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-2 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white xl:inline-flex">
              <span className="size-1.5 rounded-full bg-ns-red" /> Go live
            </Link>
            <ThemeToggle platform="stream" className="text-white/75 hover:bg-white/10 hover:text-white" />
            <PlatformJump to="tickets" compact />
            <Link href="/stream/login" className="whitespace-nowrap rounded-full bg-white px-4 py-2 text-sm font-semibold text-ns-bg hover:bg-white/90">
              Sign in
            </Link>
          </div>
        </nav>
      </header>

      {/* phones: app-style bottom tab bar */}
      <nav aria-label="Primary" className="fixed inset-x-3 bottom-3 z-40 md:hidden">
        <ul className="grid grid-cols-5 rounded-2xl bg-ns-bg/60 p-1.5 ring-1 ring-white/10 backdrop-blur-2xl backdrop-saturate-150">
          {[...links, { href: "/stream/search", label: "Search", icon: Search }].map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={active(href) ? "page" : undefined}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold ${active(href) ? "bg-white/12 text-white" : "text-white/55"}`}
              >
                <Icon className="size-5" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
