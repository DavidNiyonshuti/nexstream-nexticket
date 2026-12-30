/**
 * Dashboard data (sample). Deterministic: seeded from ids so server and client
 * render the same numbers. Everything is derived from the real catalogue in
 * stream-data.ts / tickets-data.ts so dashboards, apps and admin agree.
 */
import { streams, type Stream } from "./stream-data";
import { events, isEnded, type Event } from "./tickets-data";
import { CATALOGUE_NOW } from "./time";

// ───────────────────────────── seeded random
export function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ───────────────────────────── money & numbers
export const fmtRwf = (n: number) => `RWF ${Math.round(n).toLocaleString("en-US")}`;
export const fmtRwfShort = (n: number) =>
  n >= 1e9 ? `RWF ${(n / 1e9).toFixed(1)}B` : n >= 1e6 ? `RWF ${(n / 1e6).toFixed(1)}M` : n >= 1e3 ? `RWF ${Math.round(n / 1e3)}K` : `RWF ${n}`;
export const fmtNum = (n: number) => Math.round(n).toLocaleString("en-US");
export const pct = (a: number, b: number) => (b === 0 ? 0 : ((a - b) / b) * 100);

// ───────────────────────────── platform economics
export const FEES = {
  streamPlatformShare: 0.2,   // NexStream keeps 20% of pass sales + tips
  ticketServiceFee: 0.05,     // buyer pays 5% service fee (platform)
  ticketCommission: 0.03,     // organiser pays 3% commission (platform)
};

// ───────────────────────────── calendar: last 90 days to CATALOGUE_NOW
const DAY = 86400000;
const end = Date.parse(CATALOGUE_NOW);
export const days: string[] = Array.from({ length: 90 }, (_, i) => new Date(end - (89 - i) * DAY).toISOString().slice(0, 10));
export const dayLabel = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(iso));

function series(seed: string, base: number, spikeDays: string[] = [], growth = 0.004) {
  const r = seeded(seed);
  return days.map((d, i) => {
    const weekend = [5, 6].includes(new Date(d).getUTCDay()) ? 1.45 : 1;
    const spike = spikeDays.some((s) => Math.abs(Date.parse(s) - Date.parse(d)) < 2 * DAY) ? 3.2 : 1;
    return Math.round(base * (1 + i * growth) * weekend * spike * (0.7 + r() * 0.6));
  });
}

// ───────────────────────────── owners (creators / organisers)
export type Partner = {
  id: string;
  name: string;
  kind: "creator" | "organizer";
  joined: string;
  status: "active" | "pending" | "suspended";
  email: string;
  verified: boolean;
};

const streamOwner: Record<string, string> = {
  "patriots-vs-reg": "rbl", "basketball-final-2026": "rbl", "kigali-criterium": "rcf",
  "late-session-jazz": "jazz", "jazz-junction-live": "jazz",
  "ai-builders-panel": "founders", "tech-summit-keynotes": "summit", "fintech-forum-2026": "summit",
  "nye-kigali-2027": "nexlive", "afrobeats-live-kigali": "nexlive", "wildfire-live": "nexlive",
  "kigali-fiesta-2026": "nexlive", "unplugged-mike-kayihura": "nexlive",
  "stand-up-kigali": "standup", "comedy-fest-2026": "standup",
  "derby-day": "rpl", "police-vs-kiyovu": "rpl", "city-run-live": "runrw",
  "red-curtain-live": "ishyo", "christmas-carols": "choir", "art-week-opening": "inema",
  "frequency-live": "frequency", "gisenyi-beach-fest": "kivu",
};

export const partners: Partner[] = [
  { id: "nexlive", name: "Nex Live", kind: "creator", joined: "2025-03-02", status: "active", email: "hello@nexlive.rw", verified: true },
  { id: "rbl", name: "Rwanda Basketball League", kind: "creator", joined: "2025-06-11", status: "active", email: "media@rbl.rw", verified: true },
  { id: "rpl", name: "Rwanda Premier League", kind: "creator", joined: "2025-01-20", status: "active", email: "broadcast@rpl.rw", verified: true },
  { id: "jazz", name: "Kigali Jazz Collective", kind: "creator", joined: "2025-08-30", status: "active", email: "band@kjc.rw", verified: false },
  { id: "founders", name: "Kigali Founders", kind: "creator", joined: "2025-10-04", status: "active", email: "team@kigalifounders.rw", verified: false },
  { id: "summit", name: "Summit Africa", kind: "creator", joined: "2025-05-15", status: "active", email: "events@summitafrica.com", verified: true },
  { id: "standup", name: "Stand-Up Kigali", kind: "creator", joined: "2025-07-07", status: "active", email: "laugh@standupkigali.rw", verified: false },
  { id: "rcf", name: "Rwanda Cycling Federation", kind: "creator", joined: "2026-02-12", status: "active", email: "media@ferwacy.rw", verified: true },
  { id: "runrw", name: "Run Rwanda", kind: "creator", joined: "2026-04-01", status: "active", email: "hi@runrwanda.rw", verified: false },
  { id: "ishyo", name: "Ishyo Theatre", kind: "creator", joined: "2026-01-09", status: "active", email: "stage@ishyo.rw", verified: false },
  { id: "choir", name: "Kigali Choir", kind: "creator", joined: "2026-09-22", status: "active", email: "choir@kigali.rw", verified: false },
  { id: "inema", name: "Inema Arts Center", kind: "creator", joined: "2026-03-18", status: "active", email: "art@inema.rw", verified: false },
  { id: "frequency", name: "Frequency", kind: "creator", joined: "2026-05-30", status: "active", email: "crew@frequency.rw", verified: false },
  { id: "kivu", name: "Kivu Events", kind: "creator", joined: "2025-11-11", status: "active", email: "hello@kivuevents.rw", verified: true },
  // applicants awaiting review
  { id: "app-umuco", name: "Umuco Dance Crew", kind: "creator", joined: "2026-12-28", status: "pending", email: "crew@umuco.rw", verified: false },
  { id: "app-kgl-esports", name: "Kigali Esports", kind: "creator", joined: "2026-12-27", status: "pending", email: "ops@kgl-esports.rw", verified: false },
  { id: "app-hope", name: "Hope Gospel Events", kind: "organizer", joined: "2026-12-29", status: "pending", email: "hope@gospel.rw", verified: false },
  { id: "app-rubavu", name: "Rubavu Night Runs", kind: "organizer", joined: "2026-12-26", status: "pending", email: "run@rubavu.rw", verified: false },
];

/** Organisers come straight from the events' organizer field. */
const orgId = (name: string) => `org-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
for (const name of [...new Set(events.map((e) => e.organizer))]) {
  if (!partners.some((p) => p.id === orgId(name))) {
    const r = seeded(name);
    partners.push({
      id: orgId(name), name, kind: "organizer", joined: `2025-${String(1 + Math.floor(r() * 12)).padStart(2, "0")}-1${Math.floor(r() * 9)}`,
      status: "active", email: `team@${name.toLowerCase().replace(/[^a-z]/g, "")}.rw`, verified: r() > 0.4,
    });
  }
}
export const partnerById = (id: string) => partners.find((p) => p.id === id);
export const ownerOfStream = (s: Stream) => partnerById(streamOwner[s.id] ?? "nexlive")!;
export const ownerOfEvent = (e: Event) => partnerById(orgId(e.organizer))!;

// ───────────────────────────── per-item performance
export type StreamStats = {
  id: string; title: string; status: Stream["status"]; category: string; startsAt: string; owner: string; ownerId: string;
  access: "free" | "paid"; passPrice: number; passesSold: number; tips: number; gross: number; platform: number; net: number;
  views: number; peak: number; avgWatchMin: number;
};
export function streamStats(s: Stream): StreamStats {
  const r = seeded(`ss-${s.id}`);
  const paid = s.status !== "live" || s.category !== "talks" ? r() > 0.25 : false;
  const passPrice = paid ? [2000, 3000, 5000, 8000][Math.floor(r() * 4)] : 0;
  const reach = s.status === "upcoming" ? Math.round(400 + r() * 3000) : s.views;
  // ~1–3% of viewers buy a pass; tips average a few hundred RWF per 100 views
  const passesSold = paid ? Math.round(reach * (0.01 + r() * 0.02)) : 0;
  const tips = Math.round(reach * (0.8 + r() * 2.5));
  const gross = passesSold * passPrice + tips;
  const platform = Math.round(gross * FEES.streamPlatformShare);
  const owner = ownerOfStream(s);
  return {
    id: s.id, title: s.title, status: s.status, category: s.category, startsAt: s.startsAt, owner: owner.name, ownerId: owner.id,
    access: paid ? "paid" : "free", passPrice, passesSold, tips, gross, platform, net: gross - platform,
    views: s.views, peak: s.watching ?? Math.round(s.views * (0.12 + r() * 0.2)), avgWatchMin: Math.round(18 + r() * 70),
  };
}

export type EventStats = {
  id: string; title: string; ended: boolean; category: string; date: string; venue: string; owner: string; ownerId: string;
  capacity: number; sold: number; gross: number; fees: number; commission: number; net: number; checkIns: number;
  byTier: { name: string; price: number; sold: number; capacity: number }[];
};
export function eventStats(e: Event): EventStats {
  const r = seeded(`es-${e.id}`);
  const ended = isEnded(e);
  const byTier = e.tiers.map((t) => {
    const capacity = t.left + Math.round(40 + r() * 900);
    const sold = capacity - t.left;
    return { name: t.name, price: t.price, sold, capacity };
  });
  const sold = byTier.reduce((n, t) => n + t.sold, 0);
  const gross = byTier.reduce((n, t) => n + t.sold * t.price, 0);
  const fees = Math.round(gross * FEES.ticketServiceFee);
  const commission = Math.round(gross * FEES.ticketCommission);
  const owner = ownerOfEvent(e);
  return {
    id: e.id, title: e.title, ended, category: e.category, date: e.date, venue: e.venue, owner: owner.name, ownerId: owner.id,
    capacity: byTier.reduce((n, t) => n + t.capacity, 0), sold, gross, fees, commission, net: gross - commission,
    checkIns: ended ? Math.round(sold * (0.82 + r() * 0.15)) : 0, byTier,
  };
}

export const allStreamStats = streams.map(streamStats);
export const allEventStats = events.map(eventStats);

// ───────────────────────────── daily revenue series (90 days)
const pastEventDays = events.filter(isEnded).map((e) => e.date.slice(0, 10));
const pastStreamDays = streams.filter((s) => s.status === "replay").map((s) => s.startsAt.slice(0, 10));

/** Gross per day across each whole platform. */
export const platformDaily = {
  stream: series("plat-stream", 420000, pastStreamDays),
  tickets: series("plat-tickets", 1350000, pastEventDays, 0.006),
};
/** Platform's own revenue per day (its cut). */
export const platformRevenueDaily = {
  stream: platformDaily.stream.map((v) => Math.round(v * FEES.streamPlatformShare)),
  tickets: platformDaily.tickets.map((v) => Math.round(v * (FEES.ticketServiceFee + FEES.ticketCommission))),
};

/** Signed-in demo accounts: the studio and the hub both belong to "Nex Live". */
export const ME = { creatorId: "nexlive", organizerId: orgId("Nex Live"), name: "Nex Live", user: "Aline Mukamana" };

export const myStreams = allStreamStats.filter((s) => s.ownerId === ME.creatorId);
export const myEvents = allEventStats.filter((e) => e.ownerId === ME.organizerId);
export const myStreamDaily = series("me-stream", 85000, myStreams.filter((s) => s.status === "replay").map((s) => s.startsAt.slice(0, 10)));
export const myTicketDaily = series("me-tickets", 520000, myEvents.filter((e) => e.ended).map((e) => e.date.slice(0, 10)), 0.008);

/** Sum of the last n days vs the n days before. */
export function windowCompare(values: number[], n = 30) {
  const cur = values.slice(-n).reduce((a, b) => a + b, 0);
  const prev = values.slice(-2 * n, -n).reduce((a, b) => a + b, 0);
  return { cur, prev, delta: pct(cur, prev) };
}

// ───────────────────────────── featuring
export type Slot = { id: string; platform: "stream" | "tickets"; name: string; where: string; feePerWeek: number; free: boolean; capacity: number };
export const featureSlots: Slot[] = [
  { id: "ns-hero", platform: "stream", name: "Home hero", where: "Top of NexStream home", feePerWeek: 150000, free: false, capacity: 3 },
  { id: "ns-upnext", platform: "stream", name: "Up next strip", where: "Countdown strip on home", feePerWeek: 90000, free: false, capacity: 1 },
  { id: "ns-category", platform: "stream", name: "Category spotlight", where: "First card in a category rail", feePerWeek: 40000, free: false, capacity: 6 },
  { id: "nt-hero", platform: "tickets", name: "Home carousel", where: "Top of NexTicket home", feePerWeek: 120000, free: false, capacity: 4 },
  { id: "nt-rail", platform: "tickets", name: "Coming up rail", where: "First rail on home", feePerWeek: 60000, free: false, capacity: 8 },
  { id: "nt-search", platform: "tickets", name: "Search boost", where: "Top of matching searches", feePerWeek: 30000, free: true, capacity: 10 },
];

export type FeatureRequest = {
  id: string; platform: "stream" | "tickets"; itemId: string; itemTitle: string; requester: string; requesterId: string;
  slotId: string; weeks: number; start: string; fee: number; paid: boolean; status: "pending" | "approved" | "rejected" | "live";
  submitted: string; note?: string;
};
const slotFee = (id: string) => featureSlots.find((s) => s.id === id)!.feePerWeek;
export const featureRequests: FeatureRequest[] = [
  { id: "FR-2041", platform: "tickets", itemId: "wildfire-world-tour", itemTitle: "Wildfire World Tour", requester: "Nex Live", requesterId: ME.organizerId, slotId: "nt-hero", weeks: 3, start: "2027-02-20", fee: slotFee("nt-hero") * 3, paid: true, status: "pending", submitted: "2026-12-29", note: "Tour announcement push." },
  { id: "FR-2040", platform: "stream", itemId: "derby-day", itemTitle: "APR vs Rayon Sports", requester: "Rwanda Premier League", requesterId: "rpl", slotId: "ns-hero", weeks: 1, start: "2027-02-01", fee: slotFee("ns-hero"), paid: true, status: "pending", submitted: "2026-12-29" },
  { id: "FR-2039", platform: "tickets", itemId: "lake-kivu-festival", itemTitle: "Lake Kivu Festival", requester: "Kivu Events", requesterId: orgId("Kivu Events"), slotId: "nt-rail", weeks: 4, start: "2027-02-27", fee: slotFee("nt-rail") * 4, paid: false, status: "pending", submitted: "2026-12-28", note: "Asking for a fee waiver (community event)." },
  { id: "FR-2038", platform: "stream", itemId: "jazz-junction-live", itemTitle: "Kigali Jazz Junction", requester: "Kigali Jazz Collective", requesterId: "jazz", slotId: "ns-category", weeks: 2, start: "2027-01-15", fee: slotFee("ns-category") * 2, paid: true, status: "pending", submitted: "2026-12-27" },
  { id: "FR-2037", platform: "stream", itemId: "tech-summit-keynotes", itemTitle: "Tech Summit Africa", requester: "Summit Africa", requesterId: "summit", slotId: "ns-upnext", weeks: 1, start: "2027-02-11", fee: slotFee("ns-upnext"), paid: true, status: "pending", submitted: "2026-12-27" },
  { id: "FR-2036", platform: "tickets", itemId: "afrobeats-festival", itemTitle: "Afrobeats Festival 2027", requester: "Nex Live", requesterId: ME.organizerId, slotId: "nt-hero", weeks: 4, start: "2026-12-19", fee: slotFee("nt-hero") * 4, paid: true, status: "live", submitted: "2026-12-12" },
  { id: "FR-2035", platform: "stream", itemId: "nye-kigali-2027", itemTitle: "New Year's Countdown", requester: "Nex Live", requesterId: ME.creatorId, slotId: "ns-hero", weeks: 1, start: "2026-12-26", fee: slotFee("ns-hero"), paid: true, status: "live", submitted: "2026-12-15" },
  { id: "FR-2034", platform: "stream", itemId: "patriots-vs-reg", itemTitle: "Patriots vs REG", requester: "Rwanda Basketball League", requesterId: "rbl", slotId: "ns-hero", weeks: 1, start: "2026-12-28", fee: slotFee("ns-hero"), paid: true, status: "live", submitted: "2026-12-14" },
  { id: "FR-2033", platform: "tickets", itemId: "comedy-night", itemTitle: "Comedy Night", requester: "Stand-Up Kigali", requesterId: orgId("Stand-Up Kigali"), slotId: "nt-rail", weeks: 2, start: "2027-01-08", fee: slotFee("nt-rail") * 2, paid: true, status: "approved", submitted: "2026-12-10" },
  { id: "FR-2032", platform: "tickets", itemId: "unplugged-sessions", itemTitle: "Unplugged Sessions", requester: "Nex Live", requesterId: ME.organizerId, slotId: "nt-rail", weeks: 1, start: "2026-12-22", fee: slotFee("nt-rail"), paid: false, status: "rejected", submitted: "2026-12-09", note: "Rail full that week; re-apply for January." },
];
export const slotById = (id: string) => featureSlots.find((s) => s.id === id)!;

// ───────────────────────────── payouts
export type Payout = { id: string; date: string; amount: number; method: string; status: "paid" | "processing" | "scheduled" };
function payouts(seed: string, avg: number): Payout[] {
  const r = seeded(seed);
  return Array.from({ length: 8 }, (_, i) => {
    const d = new Date(end - (i * 7 + 2) * DAY).toISOString().slice(0, 10);
    return {
      id: `PO-${seed.slice(0, 2).toUpperCase()}${4820 - i}`,
      date: d, amount: Math.round(avg * (0.6 + r() * 0.8)),
      method: i % 3 === 2 ? "Bank · I&M ••41" : "MTN MoMo ••5521",
      status: i === 0 ? "scheduled" : i === 1 ? "processing" : "paid",
    };
  });
}
export const myStreamPayouts = payouts("studio", 520000);
export const myTicketPayouts = payouts("hub", 3100000);

// ───────────────────────────── partner league tables (admin)
export function partnerTotals(kind: "creator" | "organizer") {
  const rows = partners.filter((p) => p.kind === kind && p.status === "active").map((p) => {
    if (kind === "creator") {
      const items = allStreamStats.filter((s) => s.ownerId === p.id);
      return { partner: p, items: items.length, gross: items.reduce((n, s) => n + s.gross, 0), platform: items.reduce((n, s) => n + s.platform, 0), audience: items.reduce((n, s) => n + s.views, 0) };
    }
    const items = allEventStats.filter((e) => e.ownerId === p.id);
    return { partner: p, items: items.length, gross: items.reduce((n, e) => n + e.gross, 0), platform: items.reduce((n, e) => n + e.fees + e.commission, 0), audience: items.reduce((n, e) => n + e.sold, 0) };
  });
  return rows.filter((r) => r.items > 0).sort((a, b) => b.gross - a.gross);
}
