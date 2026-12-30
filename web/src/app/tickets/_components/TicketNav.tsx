"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { Menu, Search, X } from "lucide-react";
import { PlatformJump } from "@/components/PlatformJump";
import { ThemeToggle } from "@/components/Theme";
import { asset } from "@/lib/asset";

const links = [
  { href: "/tickets", label: "Discover" },
  { href: "/tickets/browse/concerts", label: "Concerts" },
  { href: "/tickets/browse/sports", label: "Sports" },
  { href: "/tickets/browse/conferences", label: "Conferences" },
  { href: "/tickets/browse/all", label: "All" },
];

function SearchField({ onDone, className = "" }: { onDone?: () => void; className?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  return (
    <form
      role="search"
      className={`flex items-center gap-2 rounded-full bg-nt-forest-50/80 px-3.5 ring-1 ring-black/5 focus-within:bg-white focus-within:ring-2 focus-within:ring-nt-success ${className}`}
      onSubmit={(e) => {
        e.preventDefault();
        router.push(`/tickets/search${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
        onDone?.();
      }}
    >
      <Search className="size-4 shrink-0 text-nt-muted" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Search events"
        aria-label="Search events"
        className="w-full min-w-0 bg-transparent py-2 text-sm outline-none placeholder:text-nt-muted"
      />
    </form>
  );
}

/** Floating glass header. Desktop: nav pills + search. Phones: menu sheet. */
export function TicketNav() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/tickets" ? path === "/tickets" : path.startsWith(href));

  return (
    <header className="sticky top-0 z-40 px-3 pt-3 md:px-6">
      <div className="mx-auto max-w-7xl rounded-[28px] bg-white/70 shadow-[0_8px_30px_rgba(11,31,24,0.06)] ring-1 ring-black/5 backdrop-blur-xl backdrop-saturate-150">
        <nav className="flex h-14 items-center gap-3 pl-4 pr-2 md:h-16 md:gap-5 md:pl-6">
          <Link href="/tickets" aria-label="NexTicket home" className="shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
            <img src={asset("/brand/nexticket-logo-primary.svg")} alt="NexTicket" className="show-light h-6 w-auto md:h-7" />
            {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
            <img src={asset("/brand/nexticket-logo-reversed.svg")} alt="NexTicket" className="show-dark h-6 w-auto md:h-7" />
          </Link>

          <ul className="hidden items-center gap-0.5 rounded-full bg-nt-forest-50/70 p-1 lg:flex">
            {links.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  aria-current={isActive(l.href) ? "page" : undefined}
                  className={`block rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    isActive(l.href) ? "bg-white text-nt-forest shadow-sm ring-1 ring-black/5" : "text-nt-muted hover:text-nt-text"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <SearchField className="ml-auto hidden w-56 md:flex xl:w-72" />

          <div className="ml-auto flex items-center gap-1.5 md:ml-0">
            <Link href="/tickets/search" aria-label="Search" className="flex size-10 items-center justify-center rounded-full text-nt-muted hover:bg-nt-forest-50 md:hidden">
              <Search className="size-5" />
            </Link>
            <Link href="/tickets/organizers" className="hidden whitespace-nowrap rounded-full px-3 py-2.5 text-sm font-semibold text-nt-forest hover:bg-nt-forest-50 xl:inline-block">
              Sell tickets
            </Link>
            <ThemeToggle platform="tickets" className="text-nt-muted hover:bg-nt-forest-50 hover:text-nt-text" />
            <PlatformJump to="stream" compact />
            <Link href="/tickets/login" className="hidden whitespace-nowrap rounded-full bg-nt-forest px-4 py-2.5 text-sm font-semibold text-white hover:bg-nt-night sm:inline-block">
              Sign in
            </Link>
            <button
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              onClick={() => setOpen((o) => !o)}
              className="flex size-10 items-center justify-center rounded-full hover:bg-nt-forest-50 lg:hidden"
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        {open && (
          <div className="border-t border-black/5 px-3 pb-3 pt-2 lg:hidden">
            <SearchField onDone={() => setOpen(false)} className="mb-2 md:hidden" />
            <ul className="grid grid-cols-2 gap-1">
              {links.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={`block rounded-2xl px-4 py-3 text-sm font-medium ${isActive(l.href) ? "bg-nt-forest-50 text-nt-forest" : "hover:bg-nt-forest-50"}`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/tickets/organizers" onClick={() => setOpen(false)} className="mt-2 block rounded-2xl bg-nt-mint-50 px-4 py-3 text-center text-sm font-semibold text-nt-forest ring-1 ring-nt-border">
              Become an organizer
            </Link>
            <Link href="/tickets/login" onClick={() => setOpen(false)} className="mt-2 block rounded-2xl bg-nt-forest px-4 py-3 text-center text-sm font-semibold text-white sm:hidden">
              Sign in
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
