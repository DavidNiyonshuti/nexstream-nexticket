"use client";

import { useState } from "react";
import { Armchair, Sparkles } from "lucide-react";
import type { Tier } from "@/lib/tickets-data";
import type { RPlan } from "@/lib/venues";
import { SeatMap } from "./SeatMap";
import { TicketPanel } from "./TicketPanel";

/**
 * Venues with a floor plan. The plan is always on screen:
 * "Pick seats" selects individual seats; "Best available" keeps the plan,
 * highlights where the chosen tier sits, and lets you pick a tier from the map.
 */
export function TicketChooser({ plan, tiers, eventId }: { plan: RPlan; tiers: Tier[]; eventId: string }) {
  const [tab, setTab] = useState<"seats" | "best">("seats");
  const [tier, setTier] = useState(tiers[0].id);
  const tabs = [
    { id: "seats" as const, label: "Pick seats", icon: Armchair },
    { id: "best" as const, label: "Best available", icon: Sparkles },
  ];
  return (
    <div>
      <div role="tablist" aria-label="How to buy" className="inline-flex rounded-full bg-nt-forest-50 p-1">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              tab === id ? "bg-nt-surface text-nt-forest shadow-sm ring-1 ring-black/5" : "text-nt-muted hover:text-nt-text"
            }`}
          >
            <Icon className="size-4" /> {label}
          </button>
        ))}
      </div>
      <div className="mt-5" role="tabpanel">
        <SeatMap
          plan={plan}
          eventId={eventId}
          mode={tab}
          bestTier={tier}
          onPickTier={setTier}
          aside={<TicketPanel tiers={tiers} eventId={eventId} tier={tier} onTierChange={setTier} />}
        />
      </div>
    </div>
  );
}
