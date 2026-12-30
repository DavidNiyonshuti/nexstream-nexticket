"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, CircleCheck, ExternalLink, ImagePlus, Loader2, X } from "lucide-react";
import { Card, accentBtn, btn, btnGhost, btnSecondary, input, label } from "@/components/dash/ui";
import { fmtRwf } from "@/lib/dash-data";
import { HealthRows, IngestFields, SignalPill, useSignal } from "../../_components/Encoder";

type Slot = { id: string; name: string; where: string; feePerWeek: number; free: boolean };
type Ev = { id: string; title: string; date: string };

const STEPS = ["Details", "Schedule & access", "Connect OBS", "Promote", "Review"] as const;
const CATEGORIES = ["music", "sports", "talks", "comedy", "culture", "festivals"] as const;
const DRAFT_ID = "draft-nexlive";

type Form = {
  title: string; category: string; description: string;
  cover: string | null; coverName: string; poster: string | null; posterName: string;
  date: string; time: string; access: "free" | "paid"; price: string; eventId: string; replay: boolean;
  feature: boolean; slotId: string; weeks: number; waiver: boolean; waiverReason: string;
};

export function Wizard({ events, slots, fallbackImage }: { events: Ev[]; slots: Slot[]; fallbackImage: string }) {
  const [step, setStep] = useState(0);
  const [done, setDone] = useState<Set<number>>(new Set());
  const [published, setPublished] = useState(false);
  const [error, setError] = useState("");
  const [f, setF] = useState<Form>({
    title: "", category: "", description: "", cover: null, coverName: "", poster: null, posterName: "",
    date: "2027-01-24", time: "19:00", access: "paid", price: "3000", eventId: "", replay: true,
    feature: false, slotId: slots[0]?.id ?? "", weeks: 1, waiver: false, waiverReason: "",
  });
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const signal = useSignal();
  const contentRef = useRef<HTMLDivElement>(null);

  const price = Number(f.price) || 0;
  const slot = slots.find((s) => s.id === f.slotId);
  const fee = slot ? (slot.free ? 0 : slot.feePerWeek * f.weeks) : 0;
  const linkedEvent = events.find((e) => e.id === f.eventId);

  function validate(i: number) {
    if (i === 0) {
      if (!f.title.trim()) return "Add a title.";
      if (!f.category) return "Pick a category.";
      if (!f.cover) return "Add a landscape cover (16:9).";
      if (!f.poster) return "Add a portrait poster (2:3).";
    }
    if (i === 1) {
      if (!f.date || !f.time) return "Set a date and start time.";
      if (f.access === "paid" && price < 500) return "Paid passes start at RWF 500.";
    }
    if (i === 3 && f.feature && f.waiver && !f.waiverReason.trim()) return "Say why you're asking for a waiver.";
    return "";
  }
  function go(to: number) {
    setError("");
    setStep(to);
    contentRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }
  function next() {
    const e = validate(step);
    if (e) { setError(e); return; }
    setDone((d) => new Set(d).add(step));
    if (step === STEPS.length - 1) { setPublished(true); return; }
    go(step + 1);
  }

  const when = useMemo(() => {
    if (!f.date) return "";
    const d = new Date(`${f.date}T${f.time || "00:00"}:00+02:00`);
    return new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Africa/Kigali" }).format(d);
  }, [f.date, f.time]);

  if (published) {
    return (
      <Card>
        <div className="mx-auto max-w-md py-8 text-center">
          <CircleCheck className="mx-auto size-10 text-[#006c10]" />
          <h2 className="mt-3 text-lg font-semibold">Stream scheduled</h2>
          <p className="mt-1 text-sm text-zinc-500">
            {f.title} goes live {when} (Kigali). Viewers see a countdown until then.
            {f.feature && slot && " Your featuring request is with the admin team; you’ll hear back within 24 hours."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link href="/studio/streams" className={`${btn} ${accentBtn.studio}`}>Manage streams</Link>
            <Link href="/stream/browse/upcoming" className={btnSecondary}><ExternalLink className="size-4" />View on NexStream</Link>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
      {/* step rail */}
      <nav aria-label="Steps" className="lg:sticky lg:top-20 lg:self-start">
        <ol className="flex gap-1 overflow-x-auto lg:flex-col">
          {STEPS.map((s, i) => {
            const isDone = done.has(i), active = i === step;
            return (
              <li key={s} className="shrink-0">
                <button
                  type="button"
                  onClick={() => (isDone || i < step ? go(i) : undefined)}
                  aria-current={active ? "step" : undefined}
                  disabled={!isDone && i > step}
                  className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm ${active ? "bg-zinc-100 font-medium text-zinc-900" : "text-zinc-600 enabled:hover:bg-zinc-50 disabled:text-zinc-400"}`}
                >
                  <span className={`flex size-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${isDone ? "bg-zinc-900 text-white" : active ? "border border-zinc-900 text-zinc-900" : "border border-zinc-300 text-zinc-400"}`}>
                    {isDone ? <Check className="size-3" /> : i + 1}
                  </span>
                  <span className="whitespace-nowrap">{s}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      <div ref={contentRef} className="min-w-0 scroll-mt-20">
        {step === 0 && (
          <Card title="Details" description="What viewers see on the stream page.">
            <div className="space-y-4">
              <div>
                <label htmlFor="title" className={label}>Title</label>
                <input id="title" className={input} value={f.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Kigali Live Sessions: Episode 4" maxLength={80} />
              </div>
              <div>
                <label htmlFor="category" className={label}>Category</label>
                <select id="category" className={input} value={f.category} onChange={(e) => set("category", e.target.value)}>
                  <option value="">Select…</option>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c[0].toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="desc" className={label}>Description</label>
                <textarea id="desc" rows={4} className={`${input} h-auto py-2`} value={f.description} onChange={(e) => set("description", e.target.value)} placeholder="One or two sentences." maxLength={280} />
                <p className="mt-1 text-right text-xs text-zinc-400">{f.description.length}/280</p>
              </div>

              {/* Artwork: both shapes are required, each is used in different places */}
              <fieldset>
                <legend className={label}>Artwork</legend>
                <p className="-mt-1 mb-3 text-xs text-zinc-500">Upload both. NexStream picks the right shape for each screen.</p>
                <div className="grid gap-4 sm:grid-cols-[8fr_3fr]">{/* 16:9 and 2:3 tiles come out the same height */}
                  <ArtworkUpload
                    id="cover" title="Landscape cover" ratio="16:9" size="1920 × 1080"
                    usedFor="Desktop hero, stream cards, player"
                    aspect="aspect-video" value={f.cover}
                    onPick={(url, name) => { if (f.cover) URL.revokeObjectURL(f.cover); setF((x) => ({ ...x, cover: url, coverName: name })); }}
                    onClear={() => { if (f.cover) URL.revokeObjectURL(f.cover); setF((x) => ({ ...x, cover: null, coverName: "" })); }}
                  />
                  <ArtworkUpload
                    id="poster" title="Portrait poster" ratio="2:3" size="1080 × 1620"
                    usedFor="Phone hero, poster cards, Top 10"
                    aspect="aspect-[2/3]" value={f.poster}
                    onPick={(url, name) => { if (f.poster) URL.revokeObjectURL(f.poster); setF((x) => ({ ...x, poster: url, posterName: name })); }}
                    onClear={() => { if (f.poster) URL.revokeObjectURL(f.poster); setF((x) => ({ ...x, poster: null, posterName: "" })); }}
                  />
                </div>
              </fieldset>
            </div>
          </Card>
        )}

        {step === 1 && (
          <Card title="Schedule & access" description="Times are Africa/Kigali (CAT, UTC+2).">
            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-3">
                <div><label htmlFor="date" className={label}>Date</label><input id="date" type="date" className={input} value={f.date} onChange={(e) => set("date", e.target.value)} /></div>
                <div><label htmlFor="time" className={label}>Start time</label><input id="time" type="time" className={input} value={f.time} onChange={(e) => set("time", e.target.value)} /></div>
                <div><span className={label}>Time zone</span><div className={`${input} flex items-center text-zinc-500`}>Africa/Kigali</div></div>
              </div>

              <fieldset>
                <legend className={label}>Access</legend>
                <div className="grid gap-2 sm:grid-cols-2">
                  {(["free", "paid"] as const).map((a) => (
                    <label key={a} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 ${f.access === a ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 hover:bg-zinc-50"}`}>
                      <input type="radio" name="access" checked={f.access === a} onChange={() => set("access", a)} className="mt-0.5 accent-zinc-900" />
                      <span>
                        <span className="block text-sm font-medium">{a === "free" ? "Free" : "Paid pass"}</span>
                        <span className="block text-xs text-zinc-500">{a === "free" ? "Anyone signed in can watch. Tips stay on." : "Viewers buy a pass to watch live and the replay."}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {f.access === "paid" && (
                  <div className="mt-3 grid gap-3 sm:grid-cols-[200px_1fr] sm:items-end">
                    <div>
                      <label htmlFor="price" className={label}>Pass price (RWF)</label>
                      <input id="price" inputMode="numeric" className={`${input} tabular`} value={f.price} onChange={(e) => set("price", e.target.value.replace(/\D/g, ""))} />
                    </div>
                    <p className="pb-2 text-sm text-zinc-500">You receive <span className="tabular font-medium text-zinc-900">{fmtRwf(price * 0.8)}</span> per pass after the 20% platform fee.</p>
                  </div>
                )}
              </fieldset>

              <div>
                <label htmlFor="event" className={label}>Linked NexTicket event <span className="font-normal text-zinc-400">(optional)</span></label>
                <select id="event" className={input} value={f.eventId} onChange={(e) => set("eventId", e.target.value)}>
                  <option value="">None</option>
                  {events.map((e) => <option key={e.id} value={e.id}>{e.title} · {e.date.slice(0, 10)}</option>)}
                </select>
                <p className="mt-1 text-xs text-zinc-500">Ticket buyers see a “Watch live” link, and the stream page shows “Get tickets”.</p>
              </div>

              <label className="flex items-start gap-3 rounded-lg border border-zinc-200 p-3">
                <input type="checkbox" checked={f.replay} onChange={(e) => set("replay", e.target.checked)} className="mt-0.5 accent-zinc-900" />
                <span>
                  <span className="block text-sm font-medium">Keep a replay</span>
                  <span className="block text-xs text-zinc-500">Available right after the stream ends. Add chapters later from the stream page.</span>
                </span>
              </label>
            </div>
          </Card>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <Card title="Connect OBS" description="Cameras, sound and switching all happen in OBS. NexStream receives one finished feed.">
              <ol className="space-y-6">
                <ObsStep n={1} title="Install OBS Studio">
                  <p>Free for Windows, macOS and Linux. Use version 30 or newer.</p>
                  <a href="https://obsproject.com" target="_blank" rel="noopener noreferrer" className={`${btnSecondary} mt-2`}><ExternalLink className="size-4" />obsproject.com</a>
                </ObsStep>

                <ObsStep n={2} title="Settings → Stream">
                  <p>Set <b>Service</b> to <Code>Custom…</Code>, then paste the server and stream key.</p>
                  <div className="mt-3 rounded-lg border border-zinc-200 p-4"><IngestFields id={DRAFT_ID} /></div>
                </ObsStep>

                <ObsStep n={3} title="Settings → Output, Video and Audio">
                  <p>Set Output mode to <Code>Advanced</Code>, then:</p>
                  <ObsPanel title="Settings" rows={[
                    ["Output · Encoder", "x264 (or NVIDIA NVENC H.264)"],
                    ["Output · Rate control", "CBR"],
                    ["Output · Bitrate", "6000 Kbps"],
                    ["Output · Keyframe interval", "2 s"],
                    ["Video · Output resolution", "1920×1080"],
                    ["Video · FPS", "60 (or 30 on slower machines)"],
                    ["Audio · Sample rate", "48 kHz"],
                    ["Audio · Bitrate", "160 Kbps AAC"],
                  ]} />
                  <p className="mt-2 text-xs text-zinc-500">Upload speed should be at least 1.5× the bitrate (about 9 Mbps for 1080p60).</p>
                </ObsStep>

                <ObsStep n={4} title="Add cameras and sound">
                  <ul className="list-disc space-y-1 pl-5">
                    <li>Cameras: <b>Sources → + → Video Capture Device</b>. Use a USB/HDMI capture card for each camera, or <b>NDI Source</b> for network cameras.</li>
                    <li>Sound: <b>Audio Input Capture</b> for your mixer or interface. Avoid camera mics for the main mix.</li>
                    <li>In the <b>Audio Mixer</b>, keep peaks around −12 dB. Never let the meter hit red.</li>
                  </ul>
                  <ObsPanel title="Audio Mixer" meters />
                </ObsStep>

                <ObsStep n={5} title="Set up switching">
                  <ul className="list-disc space-y-1 pl-5">
                    <li>Make one <b>Scene</b> per camera angle, plus <Code>Starting soon</Code> and <Code>Be right back</Code>.</li>
                    <li>Turn on <b>Studio Mode</b>: you prepare the next shot in Preview, then cut it to Program.</li>
                    <li>Set the transition to <Code>Fade</Code>, 300 ms, and assign hotkeys (e.g. 1–4) to scenes in Settings → Hotkeys.</li>
                  </ul>
                  <ObsPanel title="Scenes" scenes={["Starting soon", "Wide · Cam 1", "Stage · Cam 2", "Crowd · Cam 3", "Be right back"]} />
                </ObsStep>

                <ObsStep n={6} title="Start streaming">
                  <p>Show <Code>Starting soon</Code>, then click <b>Start Streaming</b> in OBS. Viewers won’t see anything until the scheduled time or until you press <b>Go live now</b>.</p>
                </ObsStep>
              </ol>
            </Card>

            <Card title="Connection check" action={<SignalPill state={signal.state} />}>
              <div className="grid gap-5 md:grid-cols-[1fr_260px]">
                <div className="relative flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-zinc-900 text-sm text-zinc-400">
                  {signal.state === "receiving" ? (
                    <>
                      {/* eslint-disable-next-line @next/next/no-img-element -- mock preview frame */}
                      <img src={f.cover ?? fallbackImage} alt="Preview of the incoming feed" className="absolute inset-0 size-full object-cover" />
                      <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 text-[11px] font-medium text-white">Preview · not public</span>
                    </>
                  ) : signal.state === "connecting" ? (
                    <span className="inline-flex items-center gap-2"><Loader2 className="size-4 animate-spin" />Negotiating with encoder…</span>
                  ) : (
                    <span>Waiting for signal…</span>
                  )}
                </div>
                <div>
                  <HealthRows state={signal.state} />
                  {signal.state === "offline" && (
                    <button type="button" onClick={signal.start} className={`${btn} ${accentBtn.studio} mt-3 w-full`}>I’ve started streaming in OBS</button>
                  )}
                  {signal.state === "receiving" && (
                    <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-[#006c10]"><CircleCheck className="size-4" />Signal looks good</p>
                  )}
                </div>
              </div>
              {signal.state !== "receiving" && <p className="mt-3 text-xs text-zinc-500">You can skip this and connect any time before going live.</p>}
            </Card>
          </div>
        )}

        {step === 3 && (
          <Card title="Promote" description="Optional. Ask for a featured placement on NexStream.">
            <label className="flex items-start gap-3 rounded-lg border border-zinc-200 p-3">
              <input type="checkbox" checked={f.feature} onChange={(e) => set("feature", e.target.checked)} className="mt-0.5 accent-zinc-900" />
              <span>
                <span className="block text-sm font-medium">Request featuring</span>
                <span className="block text-xs text-zinc-500">The admin team reviews requests within 24 hours. You’re only charged if approved.</span>
              </span>
            </label>
            {f.feature && (
              <div className="mt-4 space-y-4">
                <fieldset>
                  <legend className={label}>Placement</legend>
                  <div className="grid gap-2">
                    {slots.map((s) => (
                      <label key={s.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 ${f.slotId === s.id ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 hover:bg-zinc-50"}`}>
                        <input type="radio" name="slot" checked={f.slotId === s.id} onChange={() => set("slotId", s.id)} className="accent-zinc-900" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium">{s.name}</span>
                          <span className="block text-xs text-zinc-500">{s.where}</span>
                        </span>
                        <span className="tabular text-sm text-zinc-700">{s.free ? "Free" : `${fmtRwf(s.feePerWeek)}/wk`}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="grid gap-4 sm:grid-cols-[160px_1fr] sm:items-end">
                  <div>
                    <label htmlFor="weeks" className={label}>Weeks</label>
                    <select id="weeks" className={input} value={f.weeks} onChange={(e) => set("weeks", Number(e.target.value))}>
                      {[1, 2, 3, 4].map((w) => <option key={w} value={w}>{w}</option>)}
                    </select>
                  </div>
                  <p className="pb-2 text-sm text-zinc-500">Fee <span className="tabular font-medium text-zinc-900">{fee === 0 ? "Free" : fmtRwf(fee)}</span>{f.waiver && fee > 0 && " · waiver requested"}</p>
                </div>
                {fee > 0 && (
                  <div>
                    <label className="flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={f.waiver} onChange={(e) => set("waiver", e.target.checked)} className="accent-zinc-900" />
                      Ask for a fee waiver
                    </label>
                    {f.waiver && (
                      <textarea rows={2} className={`${input} mt-2 h-auto py-2`} placeholder="Reason, e.g. community or charity event" value={f.waiverReason} onChange={(e) => set("waiverReason", e.target.value)} aria-label="Waiver reason" />
                    )}
                  </div>
                )}
              </div>
            )}
          </Card>
        )}

        {step === 4 && (
          <Card title="Review" description="Check everything, then publish.">
            <dl className="divide-y divide-zinc-100 text-sm">
              <Row k="Title" v={f.title} edit={() => go(0)} />
              <Row k="Category" v={f.category ? f.category[0].toUpperCase() + f.category.slice(1) : "—"} edit={() => go(0)} />
              <Row k="Landscape cover" v={f.coverName || "Not added"} edit={() => go(0)} />
              <Row k="Portrait poster" v={f.posterName || "Not added"} edit={() => go(0)} />
              <Row k="Starts" v={`${when} · Africa/Kigali`} edit={() => go(1)} />
              <Row k="Access" v={f.access === "free" ? "Free" : `${fmtRwf(price)} pass · you get ${fmtRwf(price * 0.8)}`} edit={() => go(1)} />
              <Row k="Linked event" v={linkedEvent?.title ?? "None"} edit={() => go(1)} />
              <Row k="Replay" v={f.replay ? "Kept after the stream" : "Off"} edit={() => go(1)} />
              <Row k="Encoder" v={signal.state === "receiving" ? "Connected · 1080p60 · 6.0 Mbps" : "Not tested yet"} edit={() => go(2)} />
              <Row k="Featuring" v={f.feature && slot ? `${slot.name} · ${f.weeks} wk · ${fee === 0 ? "Free" : fmtRwf(fee)}${f.waiver ? " (waiver requested)" : ""}` : "None"} edit={() => go(3)} />
            </dl>
          </Card>
        )}

        {/* footer */}
        <div className="sticky bottom-0 z-10 mt-4 flex items-center justify-between gap-3 border-t border-zinc-200 bg-[#f9f9f9]/95 py-3 backdrop-blur">
          <button type="button" onClick={() => go(Math.max(0, step - 1))} disabled={step === 0} className={btnGhost}><ArrowLeft className="size-4" />Back</button>
          <div className="flex items-center gap-3">
            {error && <p className="text-sm text-[#c22f30]" role="alert">{error}</p>}
            <button type="button" onClick={next} className={`${btn} ${accentBtn.studio}`}>
              {step === STEPS.length - 1 ? "Publish stream" : step === 2 && signal.state !== "receiving" ? "Skip for now" : "Continue"}
              {step < STEPS.length - 1 && <ArrowRight className="size-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ObsStep({ n, title, children }: { n: number; title: string; children: React.ReactNode }) {
  return (
    <li className="grid grid-cols-[28px_1fr] gap-3">
      <span className="flex size-7 items-center justify-center rounded-full border border-zinc-300 text-xs font-semibold text-zinc-700">{n}</span>
      <div className="min-w-0 text-sm text-zinc-600">
        <h3 className="mb-1 pt-1 text-sm font-semibold text-zinc-900">{title}</h3>
        {children}
      </div>
    </li>
  );
}

function Code({ children }: { children: React.ReactNode }) {
  return <code className="rounded border border-zinc-200 bg-zinc-50 px-1 py-0.5 font-mono text-[12px] text-zinc-800">{children}</code>;
}

/** Small mock of an OBS window, in place of a screenshot. */
function ObsPanel({ title, rows, scenes, meters }: { title: string; rows?: [string, string][]; scenes?: string[]; meters?: boolean }) {
  return (
    <div className="mt-3 max-w-md overflow-hidden rounded-lg border border-[#3b3f4a] bg-[#272a33] text-[12px] text-[#d8dae0]" aria-label={`OBS ${title} panel (illustration)`}>
      <div className="flex items-center gap-1.5 border-b border-[#3b3f4a] bg-[#1f2128] px-3 py-1.5">
        <span className="size-2 rounded-full bg-[#4a4e59]" /><span className="size-2 rounded-full bg-[#4a4e59]" /><span className="size-2 rounded-full bg-[#4a4e59]" />
        <span className="ml-2 text-[11px] text-[#9da1ad]">{title}</span>
      </div>
      {rows && (
        <dl className="divide-y divide-[#343743]">
          {rows.map(([k, v]) => <div key={k} className="flex justify-between gap-3 px-3 py-1.5"><dt className="text-[#9da1ad]">{k}</dt><dd className="text-right">{v}</dd></div>)}
        </dl>
      )}
      {scenes && (
        <ul className="p-1.5">
          {scenes.map((s, i) => <li key={s} className={`rounded px-2 py-1 ${i === 1 ? "bg-[#3c4ad1] text-white" : ""}`}>{s}</li>)}
        </ul>
      )}
      {meters && (
        <div className="space-y-2 p-3">
          {[["Mixer · Main", 68], ["Host mic", 54], ["Desktop audio", 22]].map(([n, v]) => (
            <div key={n as string}>
              <div className="mb-1 flex justify-between text-[11px] text-[#9da1ad]"><span>{n}</span><span>−12 dB</span></div>
              <div className="flex h-1.5 gap-px overflow-hidden rounded-sm bg-[#1f2128]">
                <div className="bg-[#4caf50]" style={{ width: `${Math.min(v as number, 60)}%` }} />
                {(v as number) > 60 && <div className="bg-[#e0b030]" style={{ width: `${(v as number) - 60}%` }} />}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Row({ k, v, edit }: { k: string; v: string; edit: () => void }) {
  return (
    <div className="flex items-start gap-4 py-2.5">
      <dt className="w-32 shrink-0 text-zinc-500">{k}</dt>
      <dd className="min-w-0 flex-1 break-words text-zinc-900">{v || "—"}</dd>
      <button type="button" onClick={edit} className="shrink-0 text-xs font-medium text-zinc-600 hover:text-zinc-900">Edit</button>
    </div>
  );
}

/** One artwork drop zone with local preview. Declared outside the wizard so it keeps state. */
function ArtworkUpload({ id, title, ratio, size, usedFor, aspect, value, onPick, onClear }: {
  id: string; title: string; ratio: string; size: string; usedFor: string; aspect: string;
  value: string | null; onPick: (url: string, name: string) => void; onClear: () => void;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <span className="text-[13px] font-medium text-zinc-800">{title}</span>
        <span className="text-xs text-zinc-400">{ratio} · {size}</span>
      </div>
      <input
        type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id={id}
        onChange={(e) => { const file = e.target.files?.[0]; if (file) onPick(URL.createObjectURL(file), file.name); e.target.value = ""; }}
      />
      {value ? (
        <div className={`relative ${aspect} overflow-hidden rounded-lg border border-zinc-200`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- local preview of an uploaded file */}
          <img src={value} alt={`${title} preview`} className="size-full object-cover" />
          <button type="button" onClick={onClear} aria-label={`Remove ${title.toLowerCase()}`} className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-md bg-white/90 text-zinc-700 shadow-sm">
            <X className="size-4" />
          </button>
        </div>
      ) : (
        <label htmlFor={id} className={`flex ${aspect} cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 px-3 text-center text-sm text-zinc-500 hover:bg-zinc-100`}>
          <ImagePlus className="size-5" />
          <span>Upload {title.toLowerCase()}</span>
          <span className="text-xs text-zinc-400">JPG, PNG or WebP</span>
        </label>
      )}
      <p className="mt-1.5 text-xs text-zinc-500">Used for: {usedFor}</p>
    </div>
  );
}
