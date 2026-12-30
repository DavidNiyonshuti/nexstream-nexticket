"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft, Check, CreditCard, Download, Lock, Minus, Play, Plus, Smartphone, Timer, Wallet, X,
} from "lucide-react";
import { rwf } from "@/lib/img";
import { decodePicks, MAX_TICKETS, rand } from "@/lib/venues";
import { asset } from "@/lib/asset";

export type SectionInfo = { name: string; tierName: string; price: number; color: string; kind: "seated" | "zone"; remaining: number };
export type CheckoutEvent = {
  id: string; title: string; image: string; venue: string; city: string; when: string; streamId?: string;
  tiers: { id: string; name: string; price: number; left: number }[];
};

type Line = {
  key: string;
  label: string;
  sub: string;
  price: number;
  qty: number;
  max: number;         // 1 for a specific seat
  color?: string;
};

const HOLD_SECONDS = 600;
const FEE = 0.05;
const STEPS = ["Tickets", "Details", "Payment", "Done"] as const;

function initialLines(params: URLSearchParams, ev: CheckoutEvent, sections: Record<string, SectionInfo>): Line[] {
  const picks = decodePicks(params.get("seats"));
  if (picks.length) {
    return picks.flatMap((p): Line[] => {
      const s = sections[p.section];
      if (!s) return [];
      if (p.kind === "seat") {
        const where = p.row === "Box" ? s.name : `${s.name} · Row ${p.row} · Seat ${p.n}`;
        return [{ key: p.key, label: where, sub: s.tierName, price: s.price, qty: 1, max: 1, color: s.color }];
      }
      return [{ key: `${p.section}*`, label: s.name, sub: s.tierName, price: s.price, qty: p.qty, max: Math.min(MAX_TICKETS, s.remaining), color: s.color }];
    });
  }
  const tier = ev.tiers.find((t) => t.id === params.get("tier")) ?? ev.tiers[0];
  const qty = Math.max(1, Math.min(Number(params.get("qty")) || 1, MAX_TICKETS, tier.left || 1));
  return [{ key: `tier:${tier.id}`, label: tier.name, sub: "General admission", price: tier.price, qty, max: Math.min(MAX_TICKETS, tier.left || 1) }];
}

/** QR-style code drawn from a seeded hash. Decorative: real codes come from the ticketing API. */
function QrCode({ seed, size = 132 }: { seed: string; size?: number }) {
  const n = 25;
  const cells: [number, number][] = [];
  const finder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= n - 7 && y < 7) || (x < 7 && y >= n - 7);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    if (finder(x, y)) continue;
    if (rand(`${seed}:${x}:${y}`) < 0.5) cells.push([x, y]);
  }
  const eye = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x} y={y} width={7} height={7} rx={1.6} fill="#0b1f18" />
      <rect x={x + 1} y={y + 1} width={5} height={5} rx={1.1} fill="#fff" />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.7} fill="#0b1f18" />
    </g>
  );
  return (
    <svg viewBox={`-1 -1 ${n + 2} ${n + 2}`} width={size} height={size} role="img" aria-label="Ticket QR code" className="rounded-xl bg-white">
      {cells.map(([x, y]) => <rect key={`${x}.${y}`} x={x} y={y} width={1} height={1} fill="#0b1f18" />)}
      {eye(0, 0)}{eye(n - 7, 0)}{eye(0, n - 7)}
    </svg>
  );
}

export function Checkout({ event, sections }: { event: CheckoutEvent; sections: Record<string, SectionInfo> }) {
  const params = useSearchParams();
  const [lines, setLines] = useState<Line[]>(() => initialLines(new URLSearchParams(params.toString()), event, sections));
  const [step, setStep] = useState(0);
  const [left, setLeft] = useState(HOLD_SECONDS);
  const [details, setDetails] = useState({ name: "", email: "", phone: "" });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [method, setMethod] = useState<"momo" | "airtel" | "card">("momo");
  const [payPhone, setPayPhone] = useState("");
  const [paying, setPaying] = useState(false);
  const [toast, setToast] = useState("");

  // reservation hold: ticks client-side only, stops once the order is done
  useEffect(() => {
    if (step === 3) return;
    const id = setInterval(() => setLeft((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(id);
  }, [step]);

  const count = lines.reduce((n, l) => n + l.qty, 0);
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  const fee = Math.round(subtotal * FEE);
  const total = subtotal + fee;
  const expired = left === 0 && step < 3;
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");

  const order = useMemo(
    () => `NX-${Math.floor(rand(`${event.id}|${lines.map((l) => `${l.key}x${l.qty}`).join(",")}|${details.email}`) * 9e6 + 1e6)}`,
    [event.id, lines, details.email],
  );

  function validateDetails() {
    const e: Record<string, string> = {};
    if (details.name.trim().length < 2) e.name = "Enter your name";
    if (!/^\S+@\S+\.\S+$/.test(details.email)) e.email = "Enter a valid email";
    if (!/^\+?[\d\s]{9,15}$/.test(details.phone.trim())) e.phone = "Enter a valid phone number";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function pay() {
    if (method !== "card" && !/^\+?[\d\s]{9,15}$/.test(payPhone.trim())) {
      setErrors({ payPhone: "Enter the number to charge" });
      return;
    }
    setErrors({});
    setPaying(true);
    setTimeout(() => { setPaying(false); setStep(3); }, 1400);
  }

  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(""), 2000); };
  const field = (err?: string) =>
    `w-full rounded-xl bg-white px-4 py-3.5 ring-1 placeholder:text-nt-muted focus:outline-none focus:ring-2 focus:ring-nt-success ${err ? "ring-[#e5484d]" : "ring-nt-border"}`;

  const tickets = lines.flatMap((l) => Array.from({ length: l.qty }, (_, i) => ({ ...l, i })));

  return (
    <div className="min-h-dvh pb-28 lg:pb-12">
      {/* minimal glass header */}
      <header className="sticky top-0 z-40 px-3 pt-3 md:px-6">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 rounded-full bg-white/70 pl-4 pr-2 ring-1 ring-black/5 backdrop-blur-xl md:h-16 md:pl-6">
          <Link href={`/tickets/event/${event.id}`} aria-label="Back to event" className="flex size-9 items-center justify-center rounded-full hover:bg-nt-forest-50">
            <ArrowLeft className="size-5" />
          </Link>
          {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
          <img src={asset("/brand/nexticket-logo-primary.svg")} alt="NexTicket" className="h-6 w-auto" />
          <span className="ml-1 hidden items-center gap-1.5 text-sm text-nt-muted sm:inline-flex"><Lock className="size-3.5" /> Secure checkout</span>
          {step < 3 && (
            <span
              role="timer"
              aria-label="Tickets held for"
              className={`tabular ml-auto inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold ${left < 60 ? "bg-[#fde8e8] text-[#b42318]" : "bg-nt-forest-50 text-nt-forest"}`}
            >
              <Timer className="size-4" /> {mm}:{ss}
            </span>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 pt-8 md:px-8">
        {/* stepper */}
        <ol className="flex items-center gap-2 text-sm" aria-label="Checkout steps">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-1 items-center gap-2" aria-current={i === step ? "step" : undefined}>
              <span className={`flex size-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                i < step ? "bg-nt-success text-white" : i === step ? "bg-nt-forest text-white" : "bg-nt-forest-50 text-nt-muted"
              }`}>
                {i < step ? <Check className="size-4" /> : i + 1}
              </span>
              <span className={`hidden font-medium sm:inline ${i === step ? "text-nt-text" : "text-nt-muted"}`}>{label}</span>
              {i < STEPS.length - 1 && <span className={`h-px flex-1 ${i < step ? "bg-nt-success" : "bg-nt-border"}`} />}
            </li>
          ))}
        </ol>

        {expired ? (
          <div className="mt-10 rounded-3xl bg-white/75 p-10 text-center ring-1 ring-black/5 backdrop-blur-xl">
            <Timer className="mx-auto size-10 text-nt-muted" />
            <p className="mt-4 font-nt-display text-3xl font-semibold">Your hold expired</p>
            <p className="mt-2 text-nt-muted">Tickets were released. Start again to pick them up.</p>
            <button onClick={() => { setLeft(HOLD_SECONDS); setStep(0); }} className="mt-6 rounded-full bg-nt-forest px-6 py-3.5 font-semibold text-white hover:bg-nt-night">
              Start again
            </button>
          </div>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_380px]">
            <div className="min-w-0">
              {/* 1 · tickets */}
              {step === 0 && (
                <section>
                  <h1 className="font-nt-display text-3xl font-semibold tracking-tight md:text-4xl">Your tickets</h1>
                  {lines.length === 0 ? (
                    <div className="mt-6 rounded-3xl bg-white/75 p-8 text-center ring-1 ring-black/5">
                      <p className="text-nt-muted">No tickets selected.</p>
                      <Link href={`/tickets/event/${event.id}#tickets`} className="mt-4 inline-block font-semibold text-nt-success">Choose tickets</Link>
                    </div>
                  ) : (
                    <ul className="mt-6 space-y-3">
                      {lines.map((l) => (
                        <li key={l.key} className="flex items-center gap-4 rounded-2xl bg-white/80 p-4 ring-1 ring-black/5">
                          {l.color && <span className="size-3 shrink-0 rounded-full" style={{ background: l.color }} />}
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-semibold">{l.label}</p>
                            <p className="text-sm text-nt-muted">{l.sub} · {rwf(l.price)}</p>
                          </div>
                          {l.max > 1 ? (
                            <div className="flex items-center gap-1 rounded-full bg-nt-forest-50 p-1">
                              <button aria-label="Fewer" disabled={l.qty <= 1} onClick={() => setLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, qty: x.qty - 1 } : x)))} className="flex size-8 items-center justify-center rounded-full hover:bg-white disabled:opacity-40"><Minus className="size-4" /></button>
                              <span className="tabular w-7 text-center font-semibold">{l.qty}</span>
                              <button aria-label="More" disabled={l.qty >= l.max || count >= MAX_TICKETS} onClick={() => setLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, qty: x.qty + 1 } : x)))} className="flex size-8 items-center justify-center rounded-full hover:bg-white disabled:opacity-40"><Plus className="size-4" /></button>
                            </div>
                          ) : (
                            <span className="text-sm font-semibold">× 1</span>
                          )}
                          <button aria-label={`Remove ${l.label}`} onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} className="flex size-9 items-center justify-center rounded-full text-nt-muted hover:bg-nt-forest-50 hover:text-nt-text">
                            <X className="size-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <button disabled={!count} onClick={() => setStep(1)} className="mt-6 w-full rounded-full bg-nt-forest py-4 font-semibold text-white hover:bg-nt-night disabled:opacity-40 sm:w-auto sm:px-10">
                    Continue
                  </button>
                </section>
              )}

              {/* 2 · details */}
              {step === 1 && (
                <form
                  noValidate
                  onSubmit={(e) => { e.preventDefault(); if (validateDetails()) setStep(2); }}
                >
                  <h1 className="font-nt-display text-3xl font-semibold tracking-tight md:text-4xl">Your details</h1>
                  <p className="mt-1 text-nt-muted">Tickets are sent here.</p>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    {([
                      ["name", "Full name", "text", "name"],
                      ["email", "Email", "email", "email"],
                      ["phone", "Phone", "tel", "tel"],
                    ] as const).map(([k, label, type, ac]) => (
                      <label key={k} className={k === "name" ? "sm:col-span-2" : ""}>
                        <span className="mb-1.5 block text-sm font-medium">{label}</span>
                        <input
                          type={type}
                          autoComplete={ac}
                          value={details[k]}
                          onChange={(e) => setDetails((d) => ({ ...d, [k]: e.target.value }))}
                          aria-invalid={!!errors[k]}
                          className={field(errors[k])}
                          placeholder={k === "phone" ? "+250 7xx xxx xxx" : ""}
                        />
                        {errors[k] && <span className="mt-1 block text-sm text-[#b42318]">{errors[k]}</span>}
                      </label>
                    ))}
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" onClick={() => setStep(0)} className="rounded-full px-6 py-4 font-semibold ring-1 ring-nt-border hover:bg-white">Back</button>
                    <button type="submit" className="flex-1 rounded-full bg-nt-forest py-4 font-semibold text-white hover:bg-nt-night sm:flex-none sm:px-10">Continue</button>
                  </div>
                </form>
              )}

              {/* 3 · payment (UI only) */}
              {step === 2 && (
                <section>
                  <h1 className="font-nt-display text-3xl font-semibold tracking-tight md:text-4xl">Payment</h1>
                  <p className="mt-2 inline-flex rounded-full bg-[#fff4e0] px-3 py-1 text-sm font-semibold text-[#8a5300]">Demo · no payment is taken</p>
                  <fieldset className="mt-6 grid gap-3 sm:grid-cols-3">
                    <legend className="sr-only">Payment method</legend>
                    {([
                      ["momo", "MTN MoMo", Smartphone],
                      ["airtel", "Airtel Money", Smartphone],
                      ["card", "Card", CreditCard],
                    ] as const).map(([id, label, Icon]) => (
                      <label key={id} className={`flex cursor-pointer items-center gap-3 rounded-2xl p-4 ring-1 transition-colors ${method === id ? "bg-nt-mint-50 ring-2 ring-nt-success" : "bg-white/80 ring-black/5 hover:bg-white"}`}>
                        <input type="radio" name="method" value={id} checked={method === id} onChange={() => setMethod(id)} className="sr-only" />
                        <Icon className="size-5 text-nt-forest" />
                        <span className="font-semibold">{label}</span>
                      </label>
                    ))}
                  </fieldset>

                  <div className="mt-6 rounded-3xl bg-white/80 p-5 ring-1 ring-black/5">
                    {method === "card" ? (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <label className="sm:col-span-2">
                          <span className="mb-1.5 block text-sm font-medium">Card number</span>
                          <input inputMode="numeric" autoComplete="off" placeholder="Demo only · do not enter a real card" className={field()} />
                        </label>
                        <label>
                          <span className="mb-1.5 block text-sm font-medium">Expiry</span>
                          <input autoComplete="off" placeholder="MM / YY (demo)" className={field()} />
                        </label>
                        <label>
                          <span className="mb-1.5 block text-sm font-medium">CVC</span>
                          <input autoComplete="off" placeholder="Demo" className={field()} />
                        </label>
                      </div>
                    ) : (
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-medium">{method === "momo" ? "MTN MoMo" : "Airtel Money"} number</span>
                        <input
                          type="tel" autoComplete="off" value={payPhone} onChange={(e) => setPayPhone(e.target.value)}
                          placeholder={method === "momo" ? "078 xxx xxxx" : "073 xxx xxxx"} aria-invalid={!!errors.payPhone} className={field(errors.payPhone)}
                        />
                        {errors.payPhone ? (
                          <span className="mt-1 block text-sm text-[#b42318]">{errors.payPhone}</span>
                        ) : (
                          <span className="mt-1 block text-sm text-nt-muted">You’d approve the prompt on your phone.</span>
                        )}
                      </label>
                    )}
                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button type="button" onClick={() => setStep(1)} className="rounded-full px-6 py-4 font-semibold ring-1 ring-nt-border hover:bg-white">Back</button>
                    <button onClick={pay} disabled={paying} className="flex-1 rounded-full bg-nt-forest py-4 font-semibold text-white hover:bg-nt-night disabled:opacity-70 sm:flex-none sm:px-10">
                      {paying ? "Processing…" : `Pay ${rwf(total)}`}
                    </button>
                  </div>
                </section>
              )}

              {/* 4 · confirmation */}
              {step === 3 && (
                <section>
                  <div className="flex items-center gap-3">
                    <span className="flex size-12 items-center justify-center rounded-full bg-nt-mint text-nt-forest"><Check className="size-6" strokeWidth={3} /></span>
                    <div>
                      <h1 className="font-nt-display text-3xl font-semibold tracking-tight md:text-4xl">You’re in!</h1>
                      <p className="text-nt-muted">Order {order} · sent to {details.email}</p>
                    </div>
                  </div>

                  <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                    {tickets.map((t, n) => (
                      <li key={`${t.key}-${t.i}`} className="overflow-hidden rounded-3xl bg-white ring-1 ring-black/5">
                        <div className="flex items-start justify-between gap-3 bg-nt-forest p-4 text-white">
                          <div className="min-w-0">
                            <p className="truncate font-nt-display text-lg font-semibold">{event.title}</p>
                            <p className="text-sm text-white/75">{event.when}</p>
                          </div>
                          <span className="shrink-0 rounded-full bg-nt-mint px-2.5 py-1 text-xs font-bold text-nt-forest">#{n + 1}</span>
                        </div>
                        {/* perforation */}
                        <div className="relative h-0 border-t-2 border-dashed border-nt-border">
                          <span className="absolute -left-3 -top-3 size-6 rounded-full bg-nt-bg" />
                          <span className="absolute -right-3 -top-3 size-6 rounded-full bg-nt-bg" />
                        </div>
                        <div className="flex items-center gap-4 p-4">
                          <QrCode seed={`${order}-${t.key}-${t.i}`} size={112} />
                          <div className="min-w-0 text-sm">
                            <p className="font-semibold">{t.label}</p>
                            <p className="text-nt-muted">{t.sub}</p>
                            <p className="mt-2 text-nt-muted">{event.venue}</p>
                            <p className="mt-2 text-xs text-nt-muted">{details.name}</p>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <button onClick={() => flash("Wallet passes arrive with the app")} className="inline-flex items-center gap-2 rounded-full bg-nt-text px-6 py-3.5 font-semibold text-white hover:bg-black"><Wallet className="size-5" /> Add to wallet</button>
                    <button onClick={() => flash("PDF download coming soon")} className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-semibold ring-1 ring-nt-border hover:bg-white"><Download className="size-5" /> Download</button>
                  </div>
                  {toast && <p role="status" className="mt-3 text-sm text-nt-muted">{toast}</p>}

                  {event.streamId && (
                    <Link href={`/stream/title/${event.streamId}`} className="mt-8 flex items-center justify-between gap-4 rounded-3xl bg-ns-bg p-5 text-ns-text">
                      <div>
                        {/* eslint-disable-next-line @next/next/no-img-element -- brand SVG */}
                        <img src={asset("/brand/nexstream-logo-reversed.svg")} alt="NexStream" className="h-4 w-auto" />
                        <p className="mt-2 font-ns-display text-lg font-bold">Friends can’t come? It’s streaming live.</p>
                      </div>
                      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15"><Play className="size-5 fill-white" /></span>
                    </Link>
                  )}

                  <Link href="/tickets" className="mt-6 inline-block font-semibold text-nt-success hover:text-nt-forest">Back to events</Link>
                </section>
              )}
            </div>

            {/* sticky glass summary */}
            <aside className="lg:sticky lg:top-28 lg:self-start">
              <div className="overflow-hidden rounded-3xl bg-white/75 ring-1 ring-black/5 backdrop-blur-xl">
                <div className="flex gap-4 p-5">
                  <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-nt-forest-50">
                    <Image src={event.image} alt="" fill sizes="80px" className="object-cover" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-nt-display text-lg font-semibold leading-snug">{event.title}</p>
                    <p className="text-sm text-nt-muted">{event.when}</p>
                    <p className="truncate text-sm text-nt-muted">{event.venue} · {event.city}</p>
                  </div>
                </div>
                <dl className="space-y-2 border-t border-black/5 p-5 text-sm">
                  {lines.map((l) => (
                    <div key={l.key} className="flex justify-between gap-3">
                      <dt className="min-w-0 truncate text-nt-muted">{l.qty} × {l.label}</dt>
                      <dd className="tabular shrink-0">{rwf(l.price * l.qty)}</dd>
                    </div>
                  ))}
                  <div className="flex justify-between gap-3 pt-2"><dt className="text-nt-muted">Subtotal</dt><dd className="tabular">{rwf(subtotal)}</dd></div>
                  <div className="flex justify-between gap-3"><dt className="text-nt-muted">Service fee (5%)</dt><dd className="tabular">{rwf(fee)}</dd></div>
                  <div className="flex items-baseline justify-between gap-3 border-t border-black/5 pt-3">
                    <dt className="font-semibold">Total</dt>
                    <dd className="tabular font-nt-display text-2xl font-bold">{rwf(total)}</dd>
                  </div>
                </dl>
              </div>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
