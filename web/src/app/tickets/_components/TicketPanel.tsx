"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import { rwf } from "@/lib/img";
import type { Tier } from "@/lib/tickets-data";

/** Tier picker + quantity + total → checkout. */
export function TicketPanel({ tiers, eventId, tier: controlled, onTierChange }: {
  tiers: Tier[];
  eventId: string;
  /** optional: controlled from outside (e.g. the floor plan highlights this tier) */
  tier?: string;
  onTierChange?: (id: string) => void;
}) {
  const [own, setOwn] = useState(tiers[0].id);
  const tier = controlled ?? own;
  const setTier = (id: string) => { setOwn(id); onTierChange?.(id); };
  const [qty, setQty] = useState(1);
  const sel = tiers.find((t) => t.id === tier)!;
  const max = Math.min(10, sel.left);
  const total = sel.price * qty;

  return (
    <div className="rounded-3xl bg-white/75 p-5 ring-1 ring-black/5 backdrop-blur-xl md:p-6">
      <h2 className="font-nt-display text-xl font-semibold">Tickets</h2>
      <fieldset className="mt-4 space-y-2.5">
        <legend className="sr-only">Ticket type</legend>
        {tiers.map((t) => {
          const active = t.id === tier;
          return (
            <label
              key={t.id}
              className={`flex cursor-pointer items-center gap-3 rounded-2xl p-4 ring-1 transition-colors ${
                active ? "bg-nt-mint-50 ring-2 ring-nt-success" : "ring-nt-border hover:bg-nt-forest-50"
              }`}
            >
              <input
                type="radio" name="tier" value={t.id} checked={active}
                onChange={() => { setTier(t.id); setQty(1); }}
                className="sr-only"
              />
              <span className={`flex size-5 shrink-0 items-center justify-center rounded-full ${active ? "bg-nt-success text-white" : "ring-1 ring-nt-border"}`}>
                {active && <Check className="size-3.5" strokeWidth={3} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{t.name}</span>
                <span className="block truncate text-sm text-nt-muted">{t.perks}</span>
              </span>
              <span className="text-right">
                <span className="block font-semibold">{rwf(t.price)}</span>
                {t.left < 25 && <span className="block text-xs font-semibold text-[#9a5b00]">{t.left} left</span>}
              </span>
            </label>
          );
        })}
      </fieldset>

      <div className="mt-5 flex items-center justify-between">
        <span className="text-sm text-nt-muted">Quantity</span>
        <div className="flex items-center gap-1 rounded-full bg-nt-forest-50 p-1">
          <button aria-label="Fewer" disabled={qty <= 1} onClick={() => setQty((q) => q - 1)} className="flex size-9 items-center justify-center rounded-full hover:bg-nt-surface disabled:opacity-40">
            <Minus className="size-4" />
          </button>
          <span className="tabular w-8 text-center font-semibold" aria-live="polite">{qty}</span>
          <button aria-label="More" disabled={qty >= max} onClick={() => setQty((q) => q + 1)} className="flex size-9 items-center justify-center rounded-full hover:bg-nt-surface disabled:opacity-40">
            <Plus className="size-4" />
          </button>
        </div>
      </div>

      <div className="mt-5 flex items-baseline justify-between border-t border-nt-border pt-5">
        <span className="text-nt-muted">Total</span>
        <span className="tabular font-nt-display text-2xl font-bold">{rwf(total)}</span>
      </div>

      <Link
        href={`/tickets/checkout/${eventId}?tier=${tier}&qty=${qty}`}
        className="mt-5 flex w-full items-center justify-center rounded-full bg-nt-forest py-4 font-semibold text-white transition-colors hover:bg-nt-night"
      >
        {sel.price === 0 ? "Reserve" : "Get tickets"}
      </Link>
      <p className="mt-3 text-center text-xs text-nt-muted">Mobile tickets · instant QR</p>
    </div>
  );
}
