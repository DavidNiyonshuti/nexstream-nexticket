"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Check, CircleCheck, ImagePlus, Plus, Radio, Trash2, X } from "lucide-react";
import { Badge, accentBtn, btn, btnGhost, btnSecondary, input, label } from "@/components/dash/ui";
import { FEES, featureSlots, fmtRwf } from "@/lib/dash-data";
import { categories } from "@/lib/tickets-data";
import { planVenues } from "@/lib/hub-data";

type Tier = { key: number; name: string; price: string; qty: string; perks: string };
type Form = {
  title: string; category: string; description: string;
  start: string; end: string; venue: string; address: string; seating: "reserved" | "ga";
  tiers: Tier[]; salesStart: string; salesEnd: string; maxPerOrder: string;
  poster: string | null; posterName: string;
  stream: boolean; streamAccess: "free" | "paid"; streamPrice: string;
  feature: boolean; slotId: string; weeks: number; waiver: boolean; waiverReason: string;
};

const STEPS = ["Basics", "Date & venue", "Tickets", "Media", "Live stream", "Promote", "Review"] as const;
const tierSlots = featureSlots.filter((s) => s.platform === "tickets");
const cats = categories.filter((c) => c.slug !== "all");
let keySeq = 3;

const initial: Form = {
  title: "", category: "concerts", description: "",
  start: "2027-04-17T19:00", end: "2027-04-17T23:30", venue: "bk", address: "", seating: "reserved",
  tiers: [
    { key: 1, name: "General", price: "15000", qty: "800", perks: "Standing" },
    { key: 2, name: "VIP", price: "45000", qty: "120", perks: "Fast entry · front area" },
  ],
  salesStart: "2027-01-05T10:00", salesEnd: "2027-04-17T18:00", maxPerOrder: "10",
  poster: null, posterName: "",
  stream: false, streamAccess: "paid", streamPrice: "3000",
  feature: false, slotId: tierSlots[0].id, weeks: 2, waiver: false, waiverReason: "",
};

const num = (s: string) => Math.max(0, Number(s.replace(/[^\d]/g, "")) || 0);

export function PublishWizard() {
  const [step, setStep] = useState(0);
  const [f, setF] = useState<Form>(initial);
  const [touched, setTouched] = useState(false);
  const [published, setPublished] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));

  const venue = planVenues.find((v) => v.id === f.venue);
  const slot = tierSlots.find((s) => s.id === f.slotId)!;
  const featureFee = slot.free ? 0 : slot.feePerWeek * f.weeks;

  const errors: Record<number, string[]> = {
    0: [!f.title.trim() && "Add a title", f.description.trim().length < 10 && "Write a short description (10+ characters)"].filter(Boolean) as string[],
    1: [!f.start && "Pick a start time", f.end && f.end <= f.start && "End must be after start", f.venue === "other" && !f.address.trim() && "Add the venue address"].filter(Boolean) as string[],
    2: [
      f.tiers.length === 0 && "Add at least one ticket tier",
      f.tiers.some((t) => !t.name.trim()) && "Every tier needs a name",
      f.tiers.some((t) => num(t.qty) === 0) && "Every tier needs a quantity",
    ].filter(Boolean) as string[],
    3: [], 4: [], 5: [f.feature && f.waiver && !f.waiverReason.trim() && "Tell us why you're asking for a waiver"].filter(Boolean) as string[],
    6: [],
  };
  const stepErrors = errors[step] ?? [];
  const done = (i: number) => i < step && (errors[i] ?? []).length === 0;

  function next() {
    setTouched(true);
    if (stepErrors.length) return;
    setTouched(false);
    setStep((s) => Math.min(STEPS.length - 1, s + 1));
    window.scrollTo({ top: 0 });
  }
  function goto(i: number) { setTouched(false); setStep(i); window.scrollTo({ top: 0 }); }

  if (published) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-zinc-200 bg-white p-8 text-center">
        <CircleCheck className="mx-auto size-10 text-[#006c10]" />
        <h2 className="mt-3 text-lg font-semibold text-zinc-900">{f.title} is live</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Tickets go on sale {f.salesStart.replace("T", " at ")}.
          {f.feature && ` Your featuring request (${slot.name}, ${f.weeks} wk) is with the NexTicket team for review.`}
          {f.stream && " A linked stream was created in Studio as a draft."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/hub/events" className={`${btn} ${accentBtn.hub}`}>Go to events</Link>
          {f.stream && <Link href="/studio/streams/new" className={btnSecondary}>Set up the stream</Link>}
          <button className={btnSecondary} onClick={() => { setF(initial); setStep(0); setPublished(false); }}>Create another</button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-6 pb-24 lg:grid-cols-[220px_1fr]">
      {/* step rail */}
      <nav aria-label="Steps" className="lg:sticky lg:top-20 lg:self-start">
        <ol className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
          {STEPS.map((s, i) => (
            <li key={s}>
              <button
                onClick={() => (i <= step || done(i - 1) ? goto(i) : undefined)}
                aria-current={i === step ? "step" : undefined}
                className={`flex w-full items-center gap-2.5 whitespace-nowrap rounded-md px-2.5 py-2 text-left text-sm ${i === step ? "bg-zinc-100 font-medium text-zinc-900" : i < step ? "text-zinc-700 hover:bg-zinc-50" : "cursor-default text-zinc-400"}`}
              >
                <span className={`flex size-5 shrink-0 items-center justify-center rounded-full border text-[11px] ${done(i) ? "border-[#0e4b32] bg-[#0e4b32] text-white" : i === step ? "border-zinc-900 text-zinc-900" : "border-zinc-300"}`}>
                  {done(i) ? <Check className="size-3" /> : i + 1}
                </span>
                {s}
              </button>
            </li>
          ))}
        </ol>
      </nav>

      <div className="min-w-0">
        <div className="rounded-xl border border-zinc-200 bg-white">
          <header className="border-b border-zinc-100 px-5 py-4">
            <p className="text-xs text-zinc-500">Step {step + 1} of {STEPS.length}</p>
            <h2 className="text-base font-semibold text-zinc-900">{STEPS[step]}</h2>
          </header>
          <div className="space-y-5 p-5">
            {step === 0 && (
              <>
                <div>
                  <label className={label} htmlFor="title">Event title</label>
                  <input id="title" className={input} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Kigali Summer Jam" />
                </div>
                <div>
                  <label className={label} htmlFor="cat">Category</label>
                  <select id="cat" className={input} value={f.category} onChange={(e) => set("category", e.target.value)}>
                    {cats.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="desc">Short description</label>
                  <textarea id="desc" rows={4} className={`${input} h-auto py-2`} value={f.description} onChange={(e) => set("description", e.target.value)} placeholder="One or two lines buyers see on the event page." />
                  <p className="mt-1 text-xs text-zinc-500">{f.description.length}/280</p>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={label} htmlFor="start">Starts</label>
                    <input id="start" type="datetime-local" className={input} value={f.start} onChange={(e) => set("start", e.target.value)} />
                  </div>
                  <div>
                    <label className={label} htmlFor="end">Ends</label>
                    <input id="end" type="datetime-local" className={input} value={f.end} onChange={(e) => set("end", e.target.value)} />
                  </div>
                </div>
                <p className="-mt-2 text-xs text-zinc-500">Time zone: Africa/Kigali (CAT, UTC+2)</p>
                <fieldset>
                  <legend className={label}>Venue</legend>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {[...planVenues, { id: "other", name: "Other venue", city: "", note: "Enter the address" }].map((v) => (
                      <label key={v.id} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${f.venue === v.id ? "border-zinc-900 ring-1 ring-zinc-900" : "border-zinc-200 hover:bg-zinc-50"}`}>
                        <input type="radio" name="venue" className="mt-0.5 accent-zinc-900" checked={f.venue === v.id} onChange={() => set("venue", v.id)} />
                        <span className="min-w-0">
                          <span className="flex flex-wrap items-center gap-2 text-sm font-medium text-zinc-900">{v.name}{v.id !== "other" && <Badge tone="good">Seat map available</Badge>}</span>
                          <span className="block text-xs text-zinc-500">{v.city ? `${v.city} · ` : ""}{v.note}</span>
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                {f.venue === "other" ? (
                  <div>
                    <label className={label} htmlFor="addr">Venue address</label>
                    <input id="addr" className={input} value={f.address} onChange={(e) => set("address", e.target.value)} placeholder="Street, area, city" />
                  </div>
                ) : (
                  <fieldset>
                    <legend className={label}>Seating at {venue?.name}</legend>
                    <div className="inline-flex rounded-lg border border-zinc-200 p-0.5">
                      {([["reserved", "Sell reserved seats using the seat map"], ["ga", "General admission"]] as const).map(([id, l]) => (
                        <button key={id} type="button" onClick={() => set("seating", id)} aria-pressed={f.seating === id}
                          className={`rounded-md px-3 py-1.5 text-sm ${f.seating === id ? "bg-zinc-900 text-white" : "text-zinc-600 hover:text-zinc-900"}`}>{l}</button>
                      ))}
                    </div>
                    {f.seating === "reserved" && <p className="mt-2 text-xs text-zinc-500">Buyers pick seats on the interactive plan (2D and 3D). Map sections to tiers in the next step.</p>}
                  </fieldset>
                )}
              </>
            )}

            {step === 2 && (
              <>
                <div className="space-y-3">
                  {f.tiers.map((t, i) => {
                    const price = num(t.price);
                    return (
                      <div key={t.key} className="rounded-lg border border-zinc-200 p-3">
                        <div className="grid gap-3 sm:grid-cols-[1.3fr_1fr_0.8fr_auto]">
                          <div>
                            <label className={label} htmlFor={`tn${t.key}`}>Tier name</label>
                            <input id={`tn${t.key}`} className={input} value={t.name} onChange={(e) => set("tiers", f.tiers.map((x) => x.key === t.key ? { ...x, name: e.target.value } : x))} />
                          </div>
                          <div>
                            <label className={label} htmlFor={`tp${t.key}`}>Price (RWF)</label>
                            <input id={`tp${t.key}`} inputMode="numeric" className={`${input} tabular`} value={t.price} onChange={(e) => set("tiers", f.tiers.map((x) => x.key === t.key ? { ...x, price: e.target.value.replace(/[^\d]/g, "") } : x))} placeholder="0 = free" />
                          </div>
                          <div>
                            <label className={label} htmlFor={`tq${t.key}`}>Quantity</label>
                            <input id={`tq${t.key}`} inputMode="numeric" className={`${input} tabular`} value={t.qty} onChange={(e) => set("tiers", f.tiers.map((x) => x.key === t.key ? { ...x, qty: e.target.value.replace(/[^\d]/g, "") } : x))} />
                          </div>
                          <div className="flex items-end">
                            <button type="button" aria-label={`Remove ${t.name || "tier"}`} disabled={f.tiers.length === 1}
                              onClick={() => set("tiers", f.tiers.filter((x) => x.key !== t.key))} className={`${btnGhost} px-2.5`}>
                              <Trash2 className="size-4" />
                            </button>
                          </div>
                        </div>
                        <div className="mt-3">
                          <label className={label} htmlFor={`tk${t.key}`}>Perks <span className="font-normal text-zinc-400">(optional)</span></label>
                          <input id={`tk${t.key}`} className={input} value={t.perks} onChange={(e) => set("tiers", f.tiers.map((x) => x.key === t.key ? { ...x, perks: e.target.value } : x))} />
                        </div>
                        <p className="tabular mt-2.5 text-xs text-zinc-500">
                          {price === 0 ? "Free tier · no fees" : <>Buyer pays <span className="font-medium text-zinc-800">{fmtRwf(price * (1 + FEES.ticketServiceFee))}</span> (incl. 5% service fee) · You receive <span className="font-medium text-zinc-800">{fmtRwf(price * (1 - FEES.ticketCommission))}</span> (after 3% commission)</>}
                          {i === 0 && f.seating === "reserved" && f.venue !== "other" && " · mapped to the cheapest sections"}
                        </p>
                      </div>
                    );
                  })}
                  <button type="button" className={btnSecondary} onClick={() => set("tiers", [...f.tiers, { key: ++keySeq, name: "", price: "", qty: "", perks: "" }])}>
                    <Plus className="size-4" />Add tier
                  </button>
                </div>
                <div className="grid gap-4 border-t border-zinc-100 pt-5 sm:grid-cols-3">
                  <div>
                    <label className={label} htmlFor="ss">Sales start</label>
                    <input id="ss" type="datetime-local" className={input} value={f.salesStart} onChange={(e) => set("salesStart", e.target.value)} />
                  </div>
                  <div>
                    <label className={label} htmlFor="se">Sales end</label>
                    <input id="se" type="datetime-local" className={input} value={f.salesEnd} onChange={(e) => set("salesEnd", e.target.value)} />
                  </div>
                  <div>
                    <label className={label} htmlFor="mx">Max per order</label>
                    <input id="mx" inputMode="numeric" className={`${input} tabular`} value={f.maxPerOrder} onChange={(e) => set("maxPerOrder", e.target.value.replace(/[^\d]/g, ""))} />
                  </div>
                </div>
              </>
            )}

            {step === 3 && (
              <div>
                <p className={label}>Poster</p>
                {f.poster ? (
                  <div className="flex items-start gap-4">
                    {/* eslint-disable-next-line @next/next/no-img-element -- local object URL preview */}
                    <img src={f.poster} alt="Poster preview" className="aspect-[3/4] w-40 rounded-lg border border-zinc-200 object-cover" />
                    <div className="text-sm">
                      <p className="font-medium text-zinc-900">{f.posterName}</p>
                      <button type="button" className={`${btnGhost} mt-2 -ml-3`} onClick={() => { if (f.poster) URL.revokeObjectURL(f.poster); set("poster", null); }}>
                        <X className="size-4" />Remove
                      </button>
                    </div>
                  </div>
                ) : (
                  <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center hover:bg-zinc-50">
                    <ImagePlus className="size-6 text-zinc-400" />
                    <span className="mt-2 text-sm font-medium text-zinc-900">Upload a poster</span>
                    <span className="mt-0.5 text-xs text-zinc-500">JPG or PNG, 1200 × 1600 or larger, up to 10 MB</span>
                    <input type="file" accept="image/*" className="sr-only" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) setF((x) => ({ ...x, poster: URL.createObjectURL(file), posterName: file.name }));
                    }} />
                  </label>
                )}
                <p className="mt-3 text-xs text-zinc-500">Used on the event page, cards and the home carousel if featured. Keep text off the edges.</p>
              </div>
            )}

            {step === 4 && (
              <>
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" className="mt-1 size-4 accent-zinc-900" checked={f.stream} onChange={(e) => set("stream", e.target.checked)} />
                  <span>
                    <span className="block text-sm font-medium text-zinc-900">Also stream this event on NexStream</span>
                    <span className="block text-sm text-zinc-500">Sell an online pass to people who can&rsquo;t make it.</span>
                  </span>
                </label>
                {f.stream && (
                  <div className="space-y-4 rounded-lg border border-zinc-200 p-4">
                    <div className="flex gap-3">
                      <Radio className="mt-0.5 size-5 shrink-0 text-zinc-400" />
                      <p className="text-sm text-zinc-600">
                        We&rsquo;ll create a linked stream in Studio. You connect OBS there with a stream key; cameras, sound and switching happen in OBS, and NexStream handles delivery, chat and the replay.{" "}
                        <Link href="/studio/streams/new" className="font-medium text-zinc-900 underline underline-offset-4">How streaming works</Link>
                      </p>
                    </div>
                    <fieldset>
                      <legend className={label}>Stream access</legend>
                      <div className="inline-flex rounded-lg border border-zinc-200 p-0.5">
                        {(["paid", "free"] as const).map((a) => (
                          <button key={a} type="button" onClick={() => set("streamAccess", a)} aria-pressed={f.streamAccess === a}
                            className={`rounded-md px-3 py-1.5 text-sm ${f.streamAccess === a ? "bg-zinc-900 text-white" : "text-zinc-600"}`}>{a === "paid" ? "Paid pass" : "Free"}</button>
                        ))}
                      </div>
                    </fieldset>
                    {f.streamAccess === "paid" && (
                      <div className="max-w-xs">
                        <label className={label} htmlFor="sp">Pass price (RWF)</label>
                        <input id="sp" inputMode="numeric" className={`${input} tabular`} value={f.streamPrice} onChange={(e) => set("streamPrice", e.target.value.replace(/[^\d]/g, ""))} />
                        <p className="mt-1 text-xs text-zinc-500">You receive {fmtRwf(num(f.streamPrice) * (1 - 0.2))} per pass (NexStream keeps 20%).</p>
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {step === 5 && (
              <>
                <label className="flex cursor-pointer items-start gap-3">
                  <input type="checkbox" className="mt-1 size-4 accent-zinc-900" checked={f.feature} onChange={(e) => set("feature", e.target.checked)} />
                  <span>
                    <span className="block text-sm font-medium text-zinc-900">Request featuring on NexTicket</span>
                    <span className="block text-sm text-zinc-500">The NexTicket team reviews requests within 24 hours. You&rsquo;re only charged if approved.</span>
                  </span>
                </label>
                {f.feature && (
                  <div className="space-y-4">
                    <div className="grid gap-2 sm:grid-cols-3">
                      {tierSlots.map((s) => (
                        <label key={s.id} className={`cursor-pointer rounded-lg border p-3 ${f.slotId === s.id ? "border-zinc-900 ring-1 ring-zinc-900" : "border-zinc-200 hover:bg-zinc-50"}`}>
                          <input type="radio" name="slot" className="sr-only" checked={f.slotId === s.id} onChange={() => set("slotId", s.id)} />
                          <span className="block text-sm font-medium text-zinc-900">{s.name}</span>
                          <span className="block text-xs text-zinc-500">{s.where}</span>
                          <span className="tabular mt-2 block text-sm text-zinc-900">{s.free ? "Free" : `${fmtRwf(s.feePerWeek)} / week`}</span>
                        </label>
                      ))}
                    </div>
                    <div className="max-w-xs">
                      <label className={label} htmlFor="wk">Duration</label>
                      <select id="wk" className={input} value={f.weeks} onChange={(e) => set("weeks", Number(e.target.value))}>
                        {[1, 2, 3, 4].map((w) => <option key={w} value={w}>{w} week{w > 1 ? "s" : ""}</option>)}
                      </select>
                    </div>
                    <div className="flex items-center justify-between rounded-lg bg-zinc-50 px-4 py-3 text-sm">
                      <span className="text-zinc-600">Featuring fee</span>
                      <span className="tabular font-semibold text-zinc-900">{featureFee === 0 ? "Free" : fmtRwf(featureFee)}</span>
                    </div>
                    {!slot.free && (
                      <div>
                        <label className="flex cursor-pointer items-center gap-2.5 text-sm text-zinc-700">
                          <input type="checkbox" className="size-4 accent-zinc-900" checked={f.waiver} onChange={(e) => set("waiver", e.target.checked)} />
                          Ask for a fee waiver
                        </label>
                        {f.waiver && (
                          <textarea rows={3} className={`${input} mt-2 h-auto py-2`} value={f.waiverReason} onChange={(e) => set("waiverReason", e.target.value)} placeholder="e.g. community or charity event" aria-label="Waiver reason" />
                        )}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}

            {step === 6 && (
              <dl className="divide-y divide-zinc-100 text-sm">
                {[
                  { k: "Basics", v: `${f.title || "Untitled"} · ${cats.find((c) => c.slug === f.category)?.label}`, s: 0 },
                  { k: "When", v: `${f.start.replace("T", " ")} → ${f.end.replace("T", " ")} (Kigali)`, s: 1 },
                  { k: "Where", v: f.venue === "other" ? f.address : `${venue?.name} · ${f.seating === "reserved" ? "reserved seating" : "general admission"}`, s: 1 },
                  { k: "Tickets", v: f.tiers.map((t) => `${t.name} ${num(t.price) ? fmtRwf(num(t.price)) : "Free"} × ${num(t.qty)}`).join(", "), s: 2 },
                  { k: "Capacity", v: `${f.tiers.reduce((n, t) => n + num(t.qty), 0).toLocaleString("en-US")} tickets · max ${f.maxPerOrder} per order`, s: 2 },
                  { k: "Poster", v: f.poster ? f.posterName : "None yet (you can add it later)", s: 3 },
                  { k: "Live stream", v: f.stream ? (f.streamAccess === "paid" ? `Paid pass ${fmtRwf(num(f.streamPrice))}` : "Free stream") : "Not streamed", s: 4 },
                  { k: "Featuring", v: f.feature ? `${slot.name} · ${f.weeks} wk · ${featureFee ? fmtRwf(featureFee) : "Free"}${f.waiver ? " · waiver requested" : ""}` : "Not requested", s: 5 },
                ].map((r) => (
                  <div key={r.k} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-start sm:gap-6">
                    <dt className="w-28 shrink-0 text-zinc-500">{r.k}</dt>
                    <dd className="flex-1 text-zinc-900">{r.v}</dd>
                    <button type="button" onClick={() => goto(r.s)} className="self-start text-sm font-medium text-zinc-600 underline underline-offset-4 hover:text-zinc-900">Edit</button>
                  </div>
                ))}
              </dl>
            )}

            {touched && stepErrors.length > 0 && (
              <div role="alert" className="rounded-lg border border-[#f5c2c2] bg-[#fdecec] px-4 py-3 text-sm text-[#8f1d1e]">
                <ul className="list-disc space-y-0.5 pl-4">{stepErrors.map((e) => <li key={e}>{e}</li>)}</ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* sticky footer */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 bg-white/95 backdrop-blur lg:left-60">
        <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-4 py-3 md:px-6">
          {step === 0 ? (
            <Link href="/hub/events" className={btnGhost}>Cancel</Link>
          ) : (
            <button className={btnSecondary} onClick={() => goto(step - 1)}><ArrowLeft className="size-4" />Back</button>
          )}
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-zinc-500 sm:inline">Draft saved</span>
            {step < STEPS.length - 1 ? (
              <button className={`${btn} ${accentBtn.hub}`} onClick={next}>Continue</button>
            ) : (
              <button className={`${btn} ${accentBtn.hub}`} onClick={() => { setPublished(true); window.scrollTo({ top: 0 }); }}>Publish event</button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
