/** Organizer Hub sample data (orders). Deterministic, derived from dash-data. */
import { FEES, myEvents, seeded } from "./dash-data";
import { CATALOGUE_NOW } from "./time";

export type Order = {
  id: string;
  buyer: string;
  email: string;
  eventId: string;
  eventTitle: string;
  tier: string;
  qty: number;
  amount: number;          // incl. 5% service fee
  status: "Paid" | "Refunded";
  checkedIn: boolean;
  time: string;            // ISO
};

const FIRST = ["Aline", "Eric", "Grace", "Jean", "Diane", "Patrick", "Claudine", "Olivier", "Sandrine", "Yves", "Keza", "Moses", "Ange", "Didier", "Umutoni", "Fabrice", "Nadine", "Thierry", "Belise", "Kevin"];
const LAST = "MNUHKBRGITSD";

const now = Date.parse(CATALOGUE_NOW);

function ordersFor(evIndex: number): Order[] {
  const e = myEvents[evIndex];
  const r = seeded(`orders-${e.id}`);
  const count = e.ended ? 8 : 10;
  const eventTime = Date.parse(e.date);
  return Array.from({ length: count }, (_, i) => {
    const tier = e.byTier[Math.floor(r() * e.byTier.length)];
    const qty = 1 + Math.floor(r() * (r() > 0.7 ? 4 : 2));
    const first = FIRST[Math.floor(r() * FIRST.length)];
    const last = LAST[Math.floor(r() * LAST.length)];
    // ended events: orders before the event; upcoming: orders in the last ~5 days
    const minutesAgo = e.ended
      ? Math.round((now - eventTime) / 60000 + 600 + r() * 20000)
      : Math.round(5 + r() * 7200 * (1 + i * 0.3));
    const refunded = r() < 0.06;
    return {
      id: `NT-${(48213 + evIndex * 977 + i * 131).toString().padStart(5, "0")}`,
      buyer: `${first} ${last}.`,
      email: `${first.toLowerCase()}.${last.toLowerCase()}@mail.rw`,
      eventId: e.id,
      eventTitle: e.title,
      tier: tier.name,
      qty,
      amount: Math.round(tier.price * qty * (1 + FEES.ticketServiceFee)),
      status: refunded ? "Refunded" : "Paid",
      checkedIn: e.ended && !refunded && r() < 0.9,
      time: new Date(now - minutesAgo * 60000).toISOString(),
    };
  });
}

export const orders: Order[] = myEvents.flatMap((_, i) => ordersFor(i)).sort((a, b) => b.time.localeCompare(a.time));
export const recentOrders = orders.slice(0, 12);
export const ordersForEvent = (id: string) => orders.filter((o) => o.eventId === id);

/** "12 min ago" relative to the catalogue clock (deterministic, prerender-safe). */
export function ago(iso: string) {
  const m = Math.max(1, Math.round((now - Date.parse(iso)) / 60000));
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d < 30 ? `${d} d ago` : new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Kigali" }).format(new Date(iso));
}

export const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Kigali" }).format(new Date(iso));
export const fmtDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kigali" }).format(new Date(iso));

/** Venues with an interactive seat map (from venues.ts EVENT_PLANS). */
export const planVenues = [
  { id: "bk", name: "BK Arena", city: "Kigali", note: "Floor + 8 seated sections" },
  { id: "amahoro", name: "Amahoro Stadium", city: "Kigali", note: "Field, stands and boxes" },
  { id: "ishyo", name: "Ishyo Arts Centre", city: "Kigali", note: "Stalls rows A–L + 4 boxes" },
  { id: "century", name: "Century Cinema", city: "Kigali", note: "Reserved cinema seating" },
];
