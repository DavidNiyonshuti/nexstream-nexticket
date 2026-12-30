/**
 * Venue floor plans for NexTicket seat selection.
 *
 * Geometry is generated in a 1000×700 SVG space. Each section has a `cls`
 * (venue-level class, e.g. "side", "floor"); an event maps classes onto its own
 * tier ids, so the same venue can be sold differently (concert vs match).
 * "Sold" seats are deterministic (seeded by event + seat) so plans look real
 * and render identically on server and client.
 */
import { byId as eventById, type Event } from "./tickets-data";

/* ───────────────────────────── types */

export type RSeat = { id: string; row: string; n: number; x: number; y: number; sold: boolean };

export type RSection = {
  id: string;
  name: string;
  kind: "seated" | "zone";
  seatShape: "circle" | "rect";
  seatSize: number;
  tierId: string;
  tierName: string;
  price: number;
  color: string;
  d: string;                         // outline path
  lx: number; ly: number;            // label position
  bbox: [number, number, number, number];
  seats: RSeat[];                    // seated sections
  capacity: number;                  // zones
  remaining: number;                 // zones: available units; seated: unsold seats
};

export type RPlan = {
  venue: string;
  width: number;
  height: number;
  landmark: { label: string; d: string; lx: number; ly: number; kind: "stage" | "pitch" | "screen" };
  extras: { d: string }[];           // pitch markings etc.
  sections: RSection[];
  tiers: { id: string; name: string; price: number; color: string }[];
};

/* ───────────────────────────── helpers */

type Pt = [number, number];
type Seat = { row: string; n: number; x: number; y: number };
type SectionDef = {
  id: string;
  name: string;
  cls: string;
  kind: "seated" | "zone";
  seatShape?: "circle" | "rect";
  seatSize?: number;
  outline: Pt[];
  label?: Pt;
  seats?: Seat[];
  capacity?: number;
};
type Landmark = { label: string; outline: Pt[]; kind: "stage" | "pitch" | "screen"; labelAt?: Pt };
type VenueDef = {
  name: string;
  landmarks: Record<string, Landmark>;
  extras?: Record<string, Pt[][]>;
  sections: SectionDef[];
};

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
/** 0..1, deterministic per key */
export function rand(key: string) {
  let t = hash(key) + 0x6d2b79f5;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const r1 = (n: number) => Math.round(n * 10) / 10;
const path = (pts: Pt[]) => "M" + pts.map(([x, y]) => `${r1(x)} ${r1(y)}`).join("L") + "Z";
const rect = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
const centroid = (pts: Pt[]): Pt => [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
const ROWS = "ABCDEFGHIJKLMNOP".split("");
const rad = (deg: number) => (deg * Math.PI) / 180;

/** Elliptical ring sector outline. Angles in degrees, SVG orientation (0 = east, 90 = south). */
function ringSector(cx: number, cy: number, rxi: number, ryi: number, rxo: number, ryo: number, a0: number, a1: number): Pt[] {
  const steps = 14;
  const outer: Pt[] = [], inner: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = rad(a0 + ((a1 - a0) * i) / steps);
    outer.push([cx + rxo * Math.cos(a), cy + ryo * Math.sin(a)]);
    inner.push([cx + rxi * Math.cos(a), cy + ryi * Math.sin(a)]);
  }
  return [...outer, ...inner.reverse()];
}

/* ───────────────────────────── BK Arena: floor + horseshoe of seated sections */

function bkArena(): VenueDef {
  const cx = 500, cy = 350, rxi = 300, ryi = 200, step = 17, rows = 7;
  const start = 322, span = 256, n = 8, gap = 2.5;
  const per = (span - gap * (n - 1)) / n;
  const sections: SectionDef[] = [
    { id: "floor", name: "Floor", cls: "floor", kind: "zone", capacity: 1400, outline: rect(372, 190, 256, 320), label: [500, 350] },
  ];
  for (let i = 0; i < n; i++) {
    const a0 = start + i * (per + gap), a1 = a0 + per;
    const vip = i === 0 || i === n - 1;
    const seats: Seat[] = [];
    for (let r = 0; r < rows; r++) {
      const rx = rxi + step * (r + 0.5), ry = ryi + step * (r + 0.5);
      const count = Math.max(4, Math.floor((rad(per) * ((rx + ry) / 2)) / 19));
      for (let k = 0; k < count; k++) {
        const a = rad(a0 + (per * (k + 0.5)) / count);
        seats.push({ row: ROWS[r], n: k + 1, x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) });
      }
    }
    const mid = rad((a0 + a1) / 2);
    sections.push({
      id: `s${101 + i}`, name: `Section ${101 + i}`, cls: vip ? "vip" : "seated", kind: "seated", seatSize: 5.4,
      outline: ringSector(cx, cy, rxi - 4, ryi - 4, rxi + step * rows + 4, ryi + step * rows + 4, a0, a1),
      label: [cx + (rxi + step * rows + 24) * Math.cos(mid), cy + (ryi + step * rows + 20) * Math.sin(mid)],
      seats,
    });
  }
  return {
    name: "BK Arena",
    landmarks: { stage: { label: "Stage", outline: rect(412, 104, 176, 50), kind: "stage" } },
    sections,
  };
}

/* ───────────────────────────── Amahoro Stadium: stands as zones */

function amahoro(): VenueDef {
  return {
    name: "Amahoro Stadium",
    landmarks: {
      pitch: { label: "Pitch", outline: rect(290, 190, 420, 340), kind: "pitch" },
      stage: { label: "Stage", outline: rect(410, 196, 180, 46), kind: "stage", labelAt: [500, 219] },
    },
    extras: {
      pitch: [
        [[500, 190], [500, 530]],
        [[290, 300], [350, 300], [350, 420], [290, 420]],
        [[710, 300], [650, 300], [650, 420], [710, 420]],
      ],
    },
    sections: [
      { id: "pit", name: "Front pit", cls: "pit", kind: "zone", capacity: 400, outline: rect(330, 254, 340, 70) },
      { id: "field", name: "Field", cls: "field", kind: "zone", capacity: 2600, outline: rect(300, 334, 400, 186) },
      { id: "north", name: "North stand", cls: "end", kind: "zone", capacity: 3000, outline: [[270, 92], [730, 92], [710, 172], [290, 172]] },
      { id: "south", name: "South stand", cls: "end", kind: "zone", capacity: 3000, outline: [[290, 548], [710, 548], [730, 628], [270, 628]] },
      { id: "west-a", name: "West stand A", cls: "side", kind: "zone", capacity: 1500, outline: [[170, 172], [272, 192], [272, 312], [170, 312]] },
      { id: "vip-box", name: "VIP box", cls: "box", kind: "zone", capacity: 60, outline: rect(170, 322, 102, 76) },
      { id: "west-b", name: "West stand B", cls: "side", kind: "zone", capacity: 1500, outline: [[170, 408], [272, 408], [272, 528], [170, 548]] },
      { id: "east", name: "East stand", cls: "side", kind: "zone", capacity: 3200, outline: [[728, 192], [830, 172], [830, 548], [728, 528]] },
    ],
  };
}

/* ───────────────────────────── Ishyo Arts Centre: curved stalls + boxes */

function ishyo(): VenueDef {
  const cx = 500, cy = -140, base = 330, step = 33, spacing = 27;
  const seats: Seat[] = [];
  for (let r = 0; r < 12; r++) {
    const R = base + r * step;
    const count = 14 + r;
    const half = count / 2;
    for (let k = 0; k < count; k++) {
      // centre aisle: an extra half-seat gap either side of the middle
      const offset = (k - (count - 1) / 2) * spacing + (k < half ? -spacing / 2 : spacing / 2);
      const th = offset / R;
      seats.push({ row: ROWS[r], n: k + 1, x: cx + R * Math.sin(th), y: cy + R * Math.cos(th) });
    }
  }
  const box = (id: string, name: string, x: number, y: number): SectionDef => ({
    id, name, cls: "box", kind: "seated", seatShape: "rect", seatSize: 30,
    outline: rect(x, y, 84, 70), label: [x + 42, y - 10],
    seats: [{ row: "Box", n: Number(id.slice(-1)), x: x + 42, y: y + 35 }],
  });
  return {
    name: "Ishyo Arts Centre",
    landmarks: {
      stage: { label: "Stage", outline: [[250, 40], [750, 40], [730, 110], [500, 140], [270, 110]], kind: "stage", labelAt: [500, 85] },
    },
    sections: [
      {
        id: "stalls", name: "Stalls", cls: "stalls", kind: "seated", seatSize: 9,
        outline: ringSector(cx, cy, base - 18, base - 18, base + 11 * step + 18, base + 11 * step + 18, 90 - 31, 90 + 31),
        label: [500, 682], seats,
      },
      box("box-1", "Box 1", 48, 200), box("box-2", "Box 2", 48, 320),
      box("box-3", "Box 3", 868, 200), box("box-4", "Box 4", 868, 320),
    ],
  };
}

/* ───────────────────────────── Century Cinema: straight rows */

function century(): VenueDef {
  const make = (rows: number[]): Seat[] => {
    const out: Seat[] = [];
    for (const r of rows) {
      const y = 160 + r * 48 + (r >= 7 ? 22 : 0);
      for (let k = 0; k < 16; k++) out.push({ row: ROWS[r], n: k + 1, x: 190 + k * 40 + (k >= 8 ? 40 : 0), y });
    }
    return out;
  };
  return {
    name: "Century Cinema",
    landmarks: {
      screen: { label: "Screen", outline: [[200, 50], [800, 50], [790, 70], [500, 78], [210, 70]], kind: "screen", labelAt: [500, 104] },
    },
    sections: [
      { id: "std", name: "Standard", cls: "std", kind: "seated", seatSize: 15, seatShape: "rect", outline: rect(160, 132, 720, 350), label: [500, 126], seats: make([0, 1, 2, 3, 4, 5, 6]) },
      { id: "prem", name: "Premiere", cls: "prem", kind: "seated", seatSize: 19, seatShape: "rect", outline: rect(160, 500, 720, 168), label: [500, 494], seats: make([7, 8, 9]) },
    ],
  };
}

/* ───────────────────────────── per-event selling config */

const VENUES = { bk: bkArena, amahoro, ishyo, century } satisfies Record<string, () => VenueDef>;

const EVENT_PLANS: Record<string, { venue: keyof typeof VENUES; tiers: Record<string, string>; landmark: string; extras?: string }> = {
  "wildfire-world-tour": { venue: "bk", landmark: "stage", tiers: { floor: "ga", seated: "seat", vip: "vip" } },
  "afrobeats-festival": { venue: "amahoro", landmark: "stage", tiers: { pit: "vip", field: "ga", end: "ga", side: "ga", box: "vvip" } },
  "kigali-derby": { venue: "amahoro", landmark: "pitch", extras: "pitch", tiers: { end: "terr", side: "cov", box: "vip" } },
  "red-curtain-play": { venue: "ishyo", landmark: "stage", tiers: { stalls: "std", box: "box" } },
  "indie-film-night": { venue: "century", landmark: "screen", tiers: { std: "std", prem: "prem" } },
};

// flat, brand-safe tier colours (cheapest first)
const TIER_COLORS = ["#43735f", "#2f7fd8", "#c26a05", "#004b4b"];

export const hasPlan = (eventId: string) => eventId in EVENT_PLANS;

export function getPlan(eventId: string): RPlan | null {
  const cfg = EVENT_PLANS[eventId];
  const ev: Event | undefined = eventById(eventId);
  if (!cfg || !ev) return null;
  const v = VENUES[cfg.venue]();
  const tierOrder = [...ev.tiers].sort((a, b) => a.price - b.price);
  const color = (tierId: string) => TIER_COLORS[Math.max(0, tierOrder.findIndex((t) => t.id === tierId)) % TIER_COLORS.length];

  // the north stand sits behind the concert stage: not sold for the festival
  const defs = v.sections.filter((s) => cfg.tiers[s.cls] && !(cfg.landmark === "stage" && cfg.venue === "amahoro" && s.id === "north"));

  // sold ratios keep roughly tier.left seats available
  const seatsPerTier: Record<string, number> = {};
  const capPerTier: Record<string, number> = {};
  for (const s of defs) {
    const tid = cfg.tiers[s.cls];
    if (s.kind === "seated") seatsPerTier[tid] = (seatsPerTier[tid] ?? 0) + (s.seats?.length ?? 0);
    else capPerTier[tid] = (capPerTier[tid] ?? 0) + (s.capacity ?? 0);
  }

  const sections: RSection[] = defs.map((s) => {
    const tier = ev.tiers.find((t) => t.id === cfg.tiers[s.cls])!;
    const xs = s.outline.map((p) => p[0]), ys = s.outline.map((p) => p[1]);
    const bbox: [number, number, number, number] = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
    const [lx, ly] = s.label ?? centroid(s.outline);
    let seats: RSeat[] = [];
    let remaining: number;
    if (s.kind === "seated") {
      const total = seatsPerTier[tier.id] || 1;
      const soldFrac = Math.min(0.92, Math.max(0.12, 1 - tier.left / total));
      seats = (s.seats ?? []).map((st) => {
        const id = `${s.id}:${st.row}-${st.n}`;
        return { id, row: st.row, n: st.n, x: r1(st.x), y: r1(st.y), sold: rand(`${eventId}|${id}`) < soldFrac };
      });
      remaining = seats.filter((x) => !x.sold).length;
    } else {
      const share = (s.capacity ?? 0) / (capPerTier[tier.id] || 1);
      remaining = Math.min(s.capacity ?? 0, Math.round(tier.left * share));
    }
    return {
      id: s.id, name: s.name, kind: s.kind, seatShape: s.seatShape ?? "circle", seatSize: s.seatSize ?? 8,
      tierId: tier.id, tierName: tier.name, price: tier.price, color: color(tier.id),
      d: path(s.outline), lx: r1(lx), ly: r1(ly), bbox, seats, capacity: s.capacity ?? seats.length, remaining,
    };
  });

  const lm = v.landmarks[cfg.landmark];
  const [llx, lly] = lm.labelAt ?? centroid(lm.outline);
  const used = new Set(sections.map((s) => s.tierId));
  return {
    venue: v.name,
    width: 1000,
    height: 700,
    landmark: { label: lm.label, d: path(lm.outline), lx: r1(llx), ly: r1(lly), kind: lm.kind },
    extras: (cfg.extras ? v.extras?.[cfg.extras] ?? [] : []).map((line) => ({ d: "M" + line.map(([x, y]) => `${x} ${y}`).join("L") })),
    sections,
    tiers: tierOrder.filter((t) => used.has(t.id)).map((t) => ({ id: t.id, name: t.name, price: t.price, color: color(t.id) })),
  };
}

/* ───────────────────────────── selection encoding (URL: ?seats=…) */

/** Seated: "sectionId:ROW-N"; zones: "sectionId*QTY". */
export type Pick =
  | { kind: "seat"; key: string; section: string; row: string; n: number }
  | { kind: "zone"; section: string; qty: number };

export const MAX_TICKETS = 10;

export function encodePicks(picks: Pick[]) {
  return picks.map((p) => (p.kind === "seat" ? p.key : `${p.section}*${p.qty}`)).join(",");
}

export function decodePicks(raw: string | null): Pick[] {
  if (!raw) return [];
  return raw.split(",").flatMap((token): Pick[] => {
    const z = /^([\w-]+)\*(\d+)$/.exec(token);
    if (z) return [{ kind: "zone", section: z[1], qty: Math.max(1, Math.min(MAX_TICKETS, Number(z[2]))) }];
    const s = /^([\w-]+):([A-Za-z]+)-(\d+)$/.exec(token);
    if (s) return [{ kind: "seat", key: token, section: s[1], row: s[2], n: Number(s[3]) }];
    return [];
  });
}

export const pickCount = (picks: Pick[]) => picks.reduce((n, p) => n + (p.kind === "seat" ? 1 : p.qty), 0);
