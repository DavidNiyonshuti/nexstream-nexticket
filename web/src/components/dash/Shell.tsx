"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Bell, CalendarDays, ChevronsUpDown, CreditCard, ExternalLink, FileText, Gauge, LayoutGrid, Megaphone, Menu,
  Plus, Radio, Scale, Search, Settings, ShieldCheck, Ticket, Users, Video, Wallet, X,
} from "lucide-react";
import { asset } from "@/lib/asset";
import { accentBtn, btn, type Product } from "./ui";

type Item = { href: string; label: string; icon: typeof Gauge; badge?: string };

const NAV: Record<Product, { sections: { title?: string; items: Item[] }[]; create?: { href: string; label: string }; site: { href: string; label: string } }> = {
  studio: {
    sections: [
      { items: [
        { href: "/studio", label: "Overview", icon: Gauge },
        { href: "/studio/streams", label: "Streams", icon: Video },
        { href: "/studio/earnings", label: "Earnings", icon: Wallet },
        { href: "/studio/featuring", label: "Featuring", icon: Megaphone },
      ] },
      { title: "Channel", items: [{ href: "/studio/settings", label: "Settings", icon: Settings }] },
    ],
    create: { href: "/studio/streams/new", label: "New stream" },
    site: { href: "/stream", label: "View NexStream" },
  },
  hub: {
    sections: [
      { items: [
        { href: "/hub", label: "Overview", icon: Gauge },
        { href: "/hub/events", label: "Events", icon: CalendarDays },
        { href: "/hub/orders", label: "Orders", icon: Ticket },
        { href: "/hub/payouts", label: "Payouts", icon: Wallet },
        { href: "/hub/featuring", label: "Featuring", icon: Megaphone },
      ] },
      { title: "Organisation", items: [{ href: "/hub/settings", label: "Settings", icon: Settings }] },
    ],
    create: { href: "/hub/events/new", label: "New event" },
    site: { href: "/tickets", label: "View NexTicket" },
  },
  admin: {
    sections: [
      { items: [
        { href: "/admin", label: "Overview", icon: Gauge },
        { href: "/admin/catalogue", label: "Catalogue", icon: LayoutGrid },
        { href: "/admin/compare", label: "Compare earnings", icon: Scale },
      ] },
      { title: "Review", items: [
        { href: "/admin/featuring", label: "Featuring", icon: Megaphone, badge: "5" },
        { href: "/admin/partners", label: "Partners", icon: Users, badge: "4" },
      ] },
      { title: "Platform", items: [
        { href: "/admin/fees", label: "Fees & slots", icon: CreditCard },
        { href: "/admin/audit", label: "Audit log", icon: FileText },
      ] },
    ],
    site: { href: "/", label: "View sites" },
  },
};

const BRAND: Record<Product, { logo: string; tag: string; org: string; user: string; initials: string }> = {
  studio: { logo: "/brand/nexstream-logo-primary.svg", tag: "Studio", org: "Nex Live", user: "Aline Mukamana", initials: "AM" },
  hub: { logo: "/brand/nexticket-logo-primary.svg", tag: "Organizer", org: "Nex Live", user: "Aline Mukamana", initials: "AM" },
  admin: { logo: "", tag: "Admin", org: "Nexventures", user: "Jean Paul Habimana", initials: "JH" },
};

export function Shell({ product, children }: { product: Product; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const nav = NAV[product], b = BRAND[product];
  const isActive = (href: string) => (href === `/${product}` ? path === href || path === `${href}/` : path.startsWith(href));

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-14 items-center gap-2 px-4">
        {b.logo ? (
          // eslint-disable-next-line @next/next/no-img-element -- brand SVG
          <img src={asset(b.logo)} alt="" className="h-4 w-auto" />
        ) : (
          <span className="flex items-center gap-2 text-sm font-semibold text-zinc-900"><ShieldCheck className="size-4" />Nexventures</span>
        )}
        <span className="rounded border border-zinc-200 px-1.5 py-0.5 text-[11px] font-medium text-zinc-600">{b.tag}</span>
      </div>

      <button className="mx-3 mb-2 flex items-center gap-2.5 rounded-lg border border-zinc-200 bg-white px-2.5 py-2 text-left hover:bg-zinc-50">
        <span className="flex size-7 items-center justify-center rounded-md bg-zinc-900 text-[11px] font-semibold text-white">{b.org.split(" ").map((w) => w[0]).join("").slice(0, 2)}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-zinc-900">{b.org}</span>
          <span className="block text-xs text-zinc-500">{product === "admin" ? "Platform admin" : "Verified partner"}</span>
        </span>
        <ChevronsUpDown className="size-4 text-zinc-400" />
      </button>

      <nav className="flex-1 overflow-y-auto px-3 py-2" aria-label={`${b.tag} navigation`}>
        {nav.sections.map((sec, i) => (
          <div key={i} className={i ? "mt-5" : ""}>
            {sec.title && <p className="mb-1 px-2.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">{sec.title}</p>}
            <ul className="space-y-0.5">
              {sec.items.map(({ href, label, icon: Icon, badge }) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm ${active ? "bg-zinc-100 font-medium text-zinc-900" : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"}`}
                    >
                      <Icon className="size-4 shrink-0" aria-hidden />
                      <span className="flex-1">{label}</span>
                      {badge && <span className="rounded bg-zinc-900 px-1.5 text-[11px] font-medium leading-5 text-white">{badge}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-zinc-200 p-3">
        <Link href={nav.site.href} className="flex h-8 items-center gap-2.5 rounded-md px-2.5 text-sm text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900">
          <ExternalLink className="size-4" />{nav.site.label}
        </Link>
        <div className="mt-2 flex items-center gap-2.5 px-2.5">
          <span className="flex size-7 items-center justify-center rounded-full bg-zinc-200 text-[11px] font-semibold text-zinc-700">{b.initials}</span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium text-zinc-900">{b.user}</span>
            <span className="block text-xs text-zinc-500">{product === "admin" ? "Super admin" : "Owner"}</span>
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#f9f9f9] font-[family-name:var(--font-inter)] text-zinc-900 [color-scheme:light]">
      {/* desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 hidden w-60 border-r border-zinc-200 bg-[#fbfbfb] lg:block">{sidebar}</aside>

      {/* mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal aria-label="Navigation">
          <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 bg-black/30" />
          <aside className="absolute inset-y-0 left-0 w-72 bg-[#fbfbfb] shadow-xl">
            <button aria-label="Close menu" onClick={() => setOpen(false)} className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-md hover:bg-zinc-100"><X className="size-4" /></button>
            {sidebar}
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-zinc-200 bg-white/95 px-4 backdrop-blur md:px-6">
          <button aria-label="Open menu" onClick={() => setOpen(true)} className="flex size-9 items-center justify-center rounded-md hover:bg-zinc-100 lg:hidden"><Menu className="size-5" /></button>
          <label className="relative hidden max-w-sm flex-1 sm:block">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <input placeholder={product === "admin" ? "Search events, streams, partners…" : "Search…"} className="h-9 w-full rounded-lg border border-zinc-200 bg-zinc-50 pl-8 pr-12 text-sm placeholder:text-zinc-400 focus:border-zinc-300 focus:bg-white focus:outline-none" />
            <kbd className="absolute right-2 top-1/2 -translate-y-1/2 rounded border border-zinc-200 bg-white px-1.5 text-[11px] text-zinc-500">⌘K</kbd>
          </label>
          <div className="ml-auto flex items-center gap-2">
            {product === "studio" && (
              <span className="hidden items-center gap-1.5 rounded-md border border-zinc-200 px-2 py-1 text-xs text-zinc-600 md:inline-flex">
                <Radio className="size-3.5 text-zinc-400" />Encoder offline
              </span>
            )}
            <button aria-label="Notifications" className="relative flex size-9 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100">
              <Bell className="size-4.5" />
              <span className="absolute right-2 top-2 size-1.5 rounded-full bg-[#dc3c3d]" />
            </button>
            {nav.create && (
              <Link href={nav.create.href} className={`${btn} ${accentBtn[product]}`}>
                <Plus className="size-4" /><span className="hidden sm:inline">{nav.create.label}</span>
              </Link>
            )}
          </div>
        </header>
        <main className="mx-auto max-w-[1280px] px-4 py-6 md:px-6 md:py-8">{children}</main>
      </div>
    </div>
  );
}
