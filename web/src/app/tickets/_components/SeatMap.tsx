"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ArrowRight, Box, Expand, Minus, Plus, RotateCcw, RotateCw, Shrink, Square, X, ZoomIn, ZoomOut, Maximize2 } from "lucide-react";
import { rwf } from "@/lib/img";
import { encodePicks, MAX_TICKETS, pickCount, type Pick, type RPlan, type RSeat, type RSection } from "@/lib/venues";

const SELECTED = "#2ae196";
const SELECTED_STROKE = "#0e4b32";
const SOLD = "#cbd5d1";

type Hover = { section: RSection; seat?: RSeat } | null;

/**
 * Interactive floor plan. Click a section to zoom in, click seats to select.
 * Zones (standing / stands) take a quantity instead of seats.
 * Keyboard: Tab to a section or seat, Enter/Space to act, Esc to zoom out.
 */
type Orbit = { rx: number; rz: number };

// portrait screens: in full-screen the plan turns 90° so its long side runs down the screen
const portraitQuery = "(orientation: portrait) and (max-width: 767px)";
function subscribePortrait(fn: () => void) {
  const mq = window.matchMedia(portraitQuery);
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
}
const usePortrait = () =>
  useSyncExternalStore(subscribePortrait, () => window.matchMedia(portraitQuery).matches, () => false);
const PRESETS: { label: string; o: Orbit }[] = [
  { label: "Audience", o: { rx: 55, rz: 0 } },
  { label: "Side", o: { rx: 58, rz: -70 } },
  { label: "From stage", o: { rx: 52, rz: 180 } },
];

export function SeatMap({ plan, eventId, mode = "seats", bestTier, onPickTier, aside }: {
  plan: RPlan;
  eventId: string;
  /** "seats": pick individual seats. "best": the map stays visible, highlights a tier, and picks tiers. */
  mode?: "seats" | "best";
  bestTier?: string;
  onPickTier?: (tierId: string) => void;
  /** right-hand panel used in "best" mode (the tier picker) */
  aside?: React.ReactNode;
}) {
  const [picks, setPicks] = useState<Pick[]>([]);
  const [focusState, setFocus] = useState<string | null>(null);
  const focus = mode === "best" ? null : focusState;
  const best = mode === "best";

  // 3D orbit view (CSS perspective; drag to rotate, seats stay clickable)
  const [is3d, setIs3d] = useState(false);
  const [orbit, setOrbit] = useState<Orbit>(PRESETS[0].o);
  const [dragging, setDragging] = useState(false);
  // full-screen picker (big map on phones)
  const [full, setFull] = useState(false);
  const portrait = usePortrait();
  const turned = full && portrait;
  useEffect(() => {
    if (!full) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setFull(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.documentElement.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [full]);
  const drag = useRef<{ x: number; y: number; moved: boolean; start: Orbit } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [hover, setHover] = useState<Hover>(null);
  const [note, setNote] = useState("");

  const byId = useMemo(() => Object.fromEntries(plan.sections.map((s) => [s.id, s])), [plan.sections]);
  const selected = useMemo(() => new Set(picks.flatMap((p) => (p.kind === "seat" ? [p.key] : []))), [picks]);
  const count = pickCount(picks);
  const total = picks.reduce((sum, p) => sum + byId[p.section].price * (p.kind === "seat" ? 1 : p.qty), 0);
  const focused = focus ? byId[focus] : null;

  // camera: zoom into the focused section's bounding box, or manual zoom around centre
  const view = useMemo(() => {
    if (focused) {
      const [x, y, w, h] = focused.bbox;
      const pad = 40;
      const s = Math.min(4, Math.min(plan.width / (w + pad * 2), plan.height / (h + pad * 2)));
      const cx = x + w / 2, cy = y + h / 2;
      return { s, tx: plan.width / 2 - cx * s, ty: plan.height / 2 - cy * s };
    }
    return { s: zoom, tx: (plan.width / 2) * (1 - zoom), ty: (plan.height / 2) * (1 - zoom) };
  }, [focused, zoom, plan.width, plan.height]);

  const flash = (msg: string) => {
    setNote(msg);
    setTimeout(() => setNote(""), 2200);
  };

  function toggleSeat(section: RSection, seat: RSeat) {
    if (seat.sold) return;
    if (selected.has(seat.id)) {
      setPicks((p) => p.filter((x) => !(x.kind === "seat" && x.key === seat.id)));
      return;
    }
    if (count >= MAX_TICKETS) return flash(`Max ${MAX_TICKETS} tickets per order`);
    setPicks((p) => [...p, { kind: "seat", key: seat.id, section: section.id, row: seat.row, n: seat.n }]);
  }

  function zoneQty(section: RSection, delta: number) {
    setPicks((p) => {
      const cur = p.find((x) => x.kind === "zone" && x.section === section.id);
      const curQty = cur && cur.kind === "zone" ? cur.qty : 0;
      const next = curQty + delta;
      if (delta > 0 && pickCount(p) >= MAX_TICKETS) { flash(`Max ${MAX_TICKETS} tickets per order`); return p; }
      if (delta > 0 && next > section.remaining) { flash("No more available here"); return p; }
      const rest = p.filter((x) => !(x.kind === "zone" && x.section === section.id));
      return next <= 0 ? rest : [...rest, { kind: "zone", section: section.id, qty: next }];
    });
  }

  function onSection(s: RSection) {
    if (best) { onPickTier?.(s.tierId); return; }
    if (focus === s.id) return;
    setFocus(s.id);
  }

  const zoneQtyOf = (id: string) => {
    const z = picks.find((x) => x.kind === "zone" && x.section === id);
    return z && z.kind === "zone" ? z.qty : 0;
  };

  const status = hover
    ? hover.seat
      ? `${hover.section.name} · Row ${hover.seat.row} · Seat ${hover.seat.n} · ${hover.seat.sold ? "Sold" : rwf(hover.section.price)}`
      : `${hover.section.name} · ${hover.section.tierName} · ${rwf(hover.section.price)} · ${hover.section.remaining} left`
    : focused
      ? `${focused.name} · ${focused.tierName} · ${rwf(focused.price)}`
      : best
        ? "Highlighted: where your tier sits. Tap a section to switch."
        : is3d ? "Drag to rotate · tap a section to zoom in" : "Tap a section to zoom in";

  const checkoutHref = `/tickets/checkout/${eventId}?seats=${encodeURIComponent(encodePicks(picks))}`;

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
      {/* map */}
      <div className="min-w-0">
        <div
          className={full
            ? "fixed inset-0 z-[70] flex flex-col bg-nt-surface"
            : "relative overflow-hidden rounded-3xl bg-nt-surface ring-1 ring-nt-border"}
          role={full ? "dialog" : undefined}
          aria-modal={full || undefined}
          aria-label={full ? `${plan.venue} seat picker` : undefined}
          onKeyDown={(e) => { if (e.key === "Escape") setFocus(null); }}
        >
          <div className="absolute left-3 top-3 z-10 flex gap-1 rounded-full bg-white/75 p-1 ring-1 ring-black/5 backdrop-blur-xl">
            <button aria-pressed={!is3d} onClick={() => setIs3d(false)} className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${!is3d ? "bg-nt-forest text-white" : "text-nt-muted hover:text-nt-text"}`}><Square className="size-3.5" />2D</button>
            <button aria-pressed={is3d} onClick={() => setIs3d(true)} className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-semibold ${is3d ? "bg-nt-forest text-white" : "text-nt-muted hover:text-nt-text"}`}><Box className="size-3.5" />3D</button>
          </div>
          {is3d && (
            <div className={`absolute left-1/2 z-10 flex -translate-x-1/2 items-center ${full ? "bottom-[9.5rem]" : "bottom-14"} gap-1 rounded-full bg-white/75 p-1 ring-1 ring-black/5 backdrop-blur-xl`}>
              <button aria-label="Rotate left" onClick={() => setOrbit((o) => ({ ...o, rz: o.rz - 45 }))} className="flex size-9 items-center justify-center rounded-full hover:bg-nt-forest-50"><RotateCcw className="size-4" /></button>
              {PRESETS.map((p) => (
                <button key={p.label} onClick={() => setOrbit(p.o)} className="hidden h-9 rounded-full px-3 text-xs font-semibold text-nt-muted hover:bg-nt-forest-50 hover:text-nt-text sm:block">{p.label}</button>
              ))}
              <button aria-label="Rotate right" onClick={() => setOrbit((o) => ({ ...o, rz: o.rz + 45 }))} className="flex size-9 items-center justify-center rounded-full hover:bg-nt-forest-50"><RotateCw className="size-4" /></button>
            </div>
          )}
          <div className="absolute right-3 top-3 z-10 flex gap-1.5 rounded-full bg-white/75 p-1 ring-1 ring-black/5 backdrop-blur-xl">
            <button aria-label="Zoom in" onClick={() => { setFocus(null); setZoom((z) => Math.min(3, z + 0.5)); }} className="flex size-9 items-center justify-center rounded-full hover:bg-nt-forest-50"><ZoomIn className="size-4" /></button>
            <button aria-label="Zoom out" onClick={() => { setFocus(null); setZoom((z) => Math.max(1, z - 0.5)); }} className="flex size-9 items-center justify-center rounded-full hover:bg-nt-forest-50"><ZoomOut className="size-4" /></button>
            <button aria-label="Show whole venue" onClick={() => { setFocus(null); setZoom(1); }} className="flex size-9 items-center justify-center rounded-full hover:bg-nt-forest-50"><Maximize2 className="size-4" /></button>
            <button aria-label={full ? "Exit full screen" : "Full screen"} aria-pressed={full} onClick={() => setFull((f) => !f)} className="flex size-9 items-center justify-center rounded-full bg-nt-forest text-white hover:bg-nt-night">
              {full ? <Shrink className="size-4" /> : <Expand className="size-4" />}
            </button>
          </div>

          <div
            className={`relative ${full ? "flex min-h-0 flex-1 items-center justify-center overflow-hidden px-2 pt-14" : ""} ${is3d ? "cursor-grab touch-none bg-nt-forest-50" : ""} ${dragging ? "cursor-grabbing" : ""}`}
            style={{ perspective: is3d ? "1400px" : undefined }}
            onPointerDown={(e) => {
              if (!is3d) return;
              drag.current = { x: e.clientX, y: e.clientY, moved: false, start: orbit };
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d) return;
              const dx = e.clientX - d.x, dy = e.clientY - d.y;
              if (!d.moved && Math.hypot(dx, dy) < 5) return;
              if (!d.moved) { d.moved = true; setDragging(true); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }
              setOrbit({ rz: d.start.rz + dx * 0.35, rx: Math.max(15, Math.min(72, d.start.rx - dy * 0.25)) });
            }}
            onPointerUp={() => { setDragging(false); setTimeout(() => { drag.current = null; }, 0); }}
            onPointerCancel={() => { setDragging(false); drag.current = null; }}
            onClickCapture={(e) => { if (drag.current?.moved) { e.stopPropagation(); e.preventDefault(); } }}
          >
          <div
            className={turned ? "relative shrink-0" : full ? "relative w-full max-w-[min(100%,calc((100dvh-180px)*10/7))]" : "relative"}
            style={{
              width: turned ? "min(calc(100dvh - 230px), calc((100vw - 16px) * 10 / 7))" : undefined,
              transform: is3d
                ? `translateY(4%) rotateX(${orbit.rx}deg) rotateZ(${orbit.rz + (turned ? 90 : 0)}deg) scale(${full ? 1.04 : 0.82})`
                : turned ? "rotate(90deg)" : "none",
              transformStyle: "preserve-3d",
              transition: dragging ? "none" : "transform 700ms cubic-bezier(.22,1,.36,1)",
            }}
          >
          {is3d && (
            /* venue slab: gives the plan depth under the perspective tilt */
            <div aria-hidden className="absolute inset-0 rounded-[28px] bg-nt-forest-100" style={{ transform: "translateZ(-22px)", boxShadow: "0 40px 60px rgba(11,31,24,.25)" }} />
          )}
          <svg viewBox={`0 0 ${plan.width} ${plan.height}`} className={`relative block aspect-[10/7] w-full select-none ${is3d ? "" : "touch-manipulation"}`} role="group" aria-label={`${plan.venue} seating plan`}>
            <rect width={plan.width} height={plan.height} rx={is3d ? 28 : 0} style={{ fill: "var(--color-nt-bg)" }} onClick={() => setFocus(null)} />
            <g style={{ transform: `translate(${view.tx}px, ${view.ty}px) scale(${view.s})`, transformOrigin: "0 0", transition: "transform 450ms cubic-bezier(.22,1,.36,1)" }}>
              {/* landmark */}
              <path d={plan.landmark.d} fill={plan.landmark.kind === "pitch" ? "#d4dfda" : "#0b1f18"} />
              {plan.extras.map((x, i) => <path key={i} d={x.d} fill="none" stroke="#ffffff" strokeWidth={3} />)}
              <text x={plan.landmark.lx} y={plan.landmark.ly} textAnchor="middle" dominantBaseline="middle" fontSize={18} fontWeight={700} letterSpacing={3} fill={plan.landmark.kind === "stage" ? "#ffffff" : "#5b6f67"} style={{ pointerEvents: "none" }}>
                {plan.landmark.label.toUpperCase()}
              </text>

              {plan.sections.map((s) => {
                const isFocus = focus === s.id;
                const qty = zoneQtyOf(s.id);
                const soldOut = s.remaining === 0;
                return (
                  <g key={s.id} opacity={best && bestTier && s.tierId !== bestTier ? 0.28 : 1} style={{ transition: "opacity 300ms" }}>
                    <path
                      d={s.d}
                      role="button"
                      tabIndex={focus && !isFocus ? -1 : 0}
                      aria-label={`${s.name}, ${s.tierName}, ${rwf(s.price)}, ${s.remaining} available`}
                      fill={s.kind === "zone" ? (qty ? SELECTED : s.color) : s.color}
                      fillOpacity={best && s.tierId === bestTier ? 0.35 : s.kind === "zone" ? (soldOut ? 0.08 : qty ? 0.55 : isFocus ? 0.32 : 0.2) : isFocus ? 0.1 : 0.06}
                      stroke={qty ? SELECTED_STROKE : s.color}
                      strokeWidth={isFocus ? 2.5 : 1.5}
                      className="cursor-pointer outline-none focus-visible:[stroke-width:4]"
                      onClick={(e) => { e.stopPropagation(); onSection(s); }}
                      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSection(s); } }}
                      onMouseEnter={() => setHover({ section: s })}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover({ section: s })}
                      onBlur={() => setHover(null)}
                    >
                      <title>{`${s.name} · ${rwf(s.price)}`}</title>
                    </path>
                    <text x={s.lx} y={s.ly} textAnchor="middle" dominantBaseline="middle" fontSize={s.kind === "zone" ? 16 : 12} fontWeight={700} fill={qty ? SELECTED_STROKE : s.color} style={{ pointerEvents: "none" }}>
                      {s.kind === "zone" ? `${s.name}${qty ? ` · ${qty}` : ""}` : s.name.replace("Section ", "")}
                    </text>
                    {s.kind === "zone" && (
                      <text x={s.lx} y={s.ly + 20} textAnchor="middle" fontSize={12} fill="#5b6f67" style={{ pointerEvents: "none" }}>
                        {soldOut ? "Sold out" : rwf(s.price)}
                      </text>
                    )}

                    {s.seats.map((seat) => {
                      const sel = selected.has(seat.id);
                      const common = {
                        role: "button",
                        tabIndex: isFocus && !seat.sold ? 0 : -1,
                        "aria-label": `${s.name}, row ${seat.row}, seat ${seat.n}, ${seat.sold ? "sold" : rwf(s.price)}`,
                        "aria-pressed": sel,
                        "aria-disabled": seat.sold,
                        fill: seat.sold ? SOLD : sel ? SELECTED : s.color,
                        stroke: sel ? SELECTED_STROKE : "none",
                        strokeWidth: sel ? 2 : 0,
                        className: `outline-none ${seat.sold ? "cursor-not-allowed" : "cursor-pointer hover:opacity-75 focus-visible:stroke-[#0b1f18] focus-visible:[stroke-width:3]"}`,
                        onClick: (e: React.MouseEvent) => { e.stopPropagation(); if (focus !== s.id && s.seats.length > 1) { setFocus(s.id); return; } toggleSeat(s, seat); },
                        onKeyDown: (e: React.KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); toggleSeat(s, seat); } },
                        onMouseEnter: () => setHover({ section: s, seat }),
                        onMouseLeave: () => setHover(null),
                        onFocus: () => setHover({ section: s, seat }),
                        style: best ? { pointerEvents: "none" as const } : undefined,
                      } as const;
                      return s.seatShape === "rect" ? (
                        <rect key={seat.id} x={seat.x - s.seatSize / 2} y={seat.y - s.seatSize / 2} width={s.seatSize} height={s.seatSize * (s.seats.length === 1 ? 0.8 : 0.85)} rx={s.seatSize * 0.22} {...common}>
                          <title>{`Row ${seat.row} · Seat ${seat.n}`}</title>
                        </rect>
                      ) : (
                        <circle key={seat.id} cx={seat.x} cy={seat.y} r={s.seatSize} {...common}>
                          <title>{`Row ${seat.row} · Seat ${seat.n}`}</title>
                        </circle>
                      );
                    })}
                  </g>
                );
              })}
            </g>
          </svg>
          </div>
          </div>

          {/* status bar (doubles as tooltip, works on touch) */}
          <div className="flex items-center justify-between gap-3 border-t border-nt-border bg-white/80 px-4 py-2.5 text-sm backdrop-blur-xl" aria-live="polite">
            <span className="truncate">{note || status}</span>
            {focused && (
              <button onClick={() => setFocus(null)} className="shrink-0 font-semibold text-nt-success hover:text-nt-forest">All sections</button>
            )}
          </div>

          {/* full screen: everything needed to finish, without leaving the map */}
          {full && (
            <div className="space-y-3 border-t border-nt-border bg-nt-surface px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3">
              {!best && focused?.kind === "zone" && (
                <div className="flex items-center justify-between gap-3">
                  <p className="min-w-0 truncate text-sm"><b>{focused.name}</b> · {rwf(focused.price)}</p>
                  <div className="flex items-center gap-1 rounded-full bg-nt-forest-50 p-1">
                    <button aria-label="Fewer" disabled={!zoneQtyOf(focused.id)} onClick={() => zoneQty(focused, -1)} className="flex size-9 items-center justify-center rounded-full disabled:opacity-40"><Minus className="size-4" /></button>
                    <span className="tabular w-7 text-center font-semibold">{zoneQtyOf(focused.id)}</span>
                    <button aria-label="More" disabled={focused.remaining === 0} onClick={() => zoneQty(focused, 1)} className="flex size-9 items-center justify-center rounded-full disabled:opacity-40"><Plus className="size-4" /></button>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-nt-muted">{best ? "Best available" : `${count} of ${MAX_TICKETS} seats`}</p>
                  <p className="tabular font-nt-display text-xl font-bold">{best ? "Pick a section" : count > 0 ? rwf(total) : "–"}</p>
                </div>
                <button onClick={() => setFull(false)} className="rounded-full px-4 py-3 text-sm font-semibold ring-1 ring-nt-border">Done</button>
                {!best && count > 0 && (
                  <Link href={checkoutHref} className="inline-flex items-center gap-1.5 rounded-full bg-nt-forest px-5 py-3 text-sm font-semibold text-white">
                    Continue <ArrowRight className="size-4" />
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>

        {/* phones: open the big picker */}
        <button
          onClick={() => setFull(true)}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-nt-forest py-3.5 font-semibold text-white sm:hidden"
        >
          <Expand className="size-4" /> {best ? "View plan full screen" : "Choose seats full screen"}
        </button>

        {/* legend */}
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-nt-muted">
          {plan.tiers.map((t) => (
            <li key={t.id} className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full" style={{ background: t.color }} />{t.name} · {rwf(t.price)}</li>
          ))}
          <li className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full ring-2 ring-nt-forest" style={{ background: SELECTED }} />Selected</li>
          <li className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full" style={{ background: SOLD }} />Sold</li>
        </ul>

        {/* zone quantity control when a zone is focused */}
        {!best && focused?.kind === "zone" && (
          <div className="mt-4 flex items-center justify-between gap-4 rounded-2xl bg-nt-surface p-4 ring-1 ring-nt-border">
            <div>
              <p className="font-semibold">{focused.name}</p>
              <p className="text-sm text-nt-muted">{focused.tierName} · {rwf(focused.price)} · {focused.remaining} left</p>
            </div>
            <div className="flex items-center gap-1 rounded-full bg-nt-forest-50 p-1">
              <button aria-label="Fewer" disabled={!zoneQtyOf(focused.id)} onClick={() => zoneQty(focused, -1)} className="flex size-9 items-center justify-center rounded-full hover:bg-nt-surface disabled:opacity-40"><Minus className="size-4" /></button>
              <span className="tabular w-8 text-center font-semibold">{zoneQtyOf(focused.id)}</span>
              <button aria-label="More" disabled={focused.remaining === 0} onClick={() => zoneQty(focused, 1)} className="flex size-9 items-center justify-center rounded-full hover:bg-nt-surface disabled:opacity-40"><Plus className="size-4" /></button>
            </div>
          </div>
        )}
      </div>

      {/* selection — or, in "best" mode, the tier picker passed in */}
      {best && aside ? (
        <div className="lg:sticky lg:top-28 lg:self-start">{aside}</div>
      ) : (
      <aside className="flex flex-col rounded-3xl bg-white/70 p-5 ring-1 ring-black/5 backdrop-blur-xl lg:sticky lg:top-28 lg:self-start">
        <div className="flex items-baseline justify-between">
          <h3 className="font-nt-display text-lg font-semibold">Your seats</h3>
          <span className="text-sm text-nt-muted">{count}/{MAX_TICKETS}</span>
        </div>
        {picks.length === 0 ? (
          <p className="mt-3 text-sm text-nt-muted">Nothing selected yet.</p>
        ) : (
          <ul className="mt-3 max-h-64 space-y-2 overflow-y-auto pr-1">
            {picks.map((p) => {
              const s = byId[p.section];
              const key = p.kind === "seat" ? p.key : `${p.section}*`;
              return (
                <li key={key} className="flex items-center gap-3 rounded-xl bg-nt-surface p-2.5 ring-1 ring-nt-border">
                  <span className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block truncate font-medium">{p.kind === "seat" ? (p.row === "Box" ? s.name : `${s.name} · ${p.row}${p.n}`) : `${s.name} × ${p.qty}`}</span>
                    <span className="text-nt-muted">{rwf(s.price * (p.kind === "seat" ? 1 : p.qty))}</span>
                  </span>
                  <button
                    aria-label="Remove"
                    onClick={() => setPicks((all) => all.filter((x) => (x.kind === "seat" ? x.key : `${x.section}*`) !== key))}
                    className="flex size-8 items-center justify-center rounded-full text-nt-muted hover:bg-nt-forest-50 hover:text-nt-text"
                  >
                    <X className="size-4" />
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <div className="mt-4 flex items-baseline justify-between border-t border-nt-border pt-4">
          <span className="text-nt-muted">Total</span>
          <span className="tabular font-nt-display text-2xl font-bold">{count > 0 ? rwf(total) : "–"}</span>
        </div>
        {count > 0 ? (
          <Link href={checkoutHref} className="mt-4 inline-flex items-center justify-center gap-2 rounded-full bg-nt-forest py-3.5 font-semibold text-white hover:bg-nt-night">
            Continue <ArrowRight className="size-4" />
          </Link>
        ) : (
          <span className="mt-4 inline-flex cursor-not-allowed items-center justify-center rounded-full bg-nt-forest/40 py-3.5 font-semibold text-white">Continue</span>
        )}
      </aside>
      )}
    </div>
  );
}
