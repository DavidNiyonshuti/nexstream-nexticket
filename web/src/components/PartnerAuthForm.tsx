"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, Eye, EyeOff, Loader2 } from "lucide-react";

type Kind = "creator" | "organizer";

const copy = {
  creator: {
    orgLabel: "Channel or company name",
    typeLabel: "What will you stream?",
    types: ["Concerts", "Sports", "Talks & conferences", "Comedy", "Culture", "Festivals"],
    done: "Application received",
    doneSub: "We review new creators within 2 working days. Meanwhile, take a look around your dashboard.",
  },
  organizer: {
    orgLabel: "Organisation name",
    typeLabel: "What do you organise?",
    types: ["Concerts", "Sports", "Conferences", "Comedy", "Theatre", "Festivals", "Other"],
    done: "Application received",
    doneSub: "We verify new organisers within 24 hours. Meanwhile, take a look around your dashboard.",
  },
} as const;

/**
 * Partner (creator / organiser) sign in + apply. Front end only:
 * validates, then shows a success state. Dashboards are built later.
 */
export function PartnerAuthForm({ kind, tone, home, dashboard }: { kind: Kind; tone: "dark" | "light"; home: string; dashboard: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "apply">("in");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState<null | "in" | "apply">(null);
  const c = copy[kind];
  const dark = tone === "dark";

  const field = dark
    ? "w-full rounded-xl bg-white/5 px-4 py-3.5 text-white ring-1 ring-white/10 placeholder:text-white/40 focus:outline-none focus:ring-2 focus:ring-ns-live"
    : "w-full rounded-xl bg-white px-4 py-3.5 text-nt-text ring-1 ring-nt-border placeholder:text-nt-muted focus:outline-none focus:ring-2 focus:ring-nt-success";
  const primary = dark ? "bg-ns-orange-600 text-white hover:bg-ns-orange" : "bg-nt-forest text-white hover:bg-nt-night";
  const muted = dark ? "text-white/60" : "text-nt-muted";
  const link = dark ? "text-white underline-offset-4 hover:underline" : "text-nt-success underline-offset-4 hover:underline";

  if (done) {
    return (
      <div className="mt-6 rounded-2xl p-6 text-center ring-1 ring-current/10" role="status">
        <BadgeCheck className={`mx-auto size-12 ${dark ? "text-ns-live" : "text-nt-success"}`} />
        <p className="mt-3 text-xl font-bold">{c.done}</p>
        <p className={`mt-1 text-sm ${muted}`}>{c.doneSub}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <Link href={dashboard} className={`inline-flex rounded-full px-5 py-3 font-semibold ${primary}`}>Preview your dashboard</Link>
          <Link href={home} className={`inline-flex rounded-full px-5 py-3 font-semibold ${muted}`}>Back to {kind === "creator" ? "NexStream" : "NexTicket"}</Link>
        </div>
      </div>
    );
  }

  return (
    <>
      <div role="tablist" aria-label="Sign in or apply" className={`mt-6 grid grid-cols-2 rounded-full p-1 ${dark ? "bg-white/5 ring-1 ring-white/10" : "bg-nt-forest-50"}`}>
        {(["in", "apply"] as const).map((m) => (
          <button
            key={m}
            role="tab"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={`rounded-full py-2.5 text-sm font-semibold transition-colors ${
              mode === m ? (dark ? "bg-white text-ns-bg" : "bg-white text-nt-forest shadow-sm") : muted
            }`}
          >
            {m === "in" ? "Sign in" : "Apply"}
          </button>
        ))}
      </div>

      <form
        className="mt-4 space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setBusy(true);
          setTimeout(() => {
            if (mode === "in") { router.push(dashboard); return; }
            setBusy(false); setDone(mode);
          }, 800);
        }}
      >
        {mode === "apply" && (
          <>
            <input className={field} name="name" placeholder="Your name" autoComplete="name" required />
            <input className={field} name="org" placeholder={c.orgLabel} autoComplete="organization" required />
            <select className={field} name="type" required defaultValue="" aria-label={c.typeLabel}>
              <option value="" disabled>{c.typeLabel}</option>
              {c.types.map((t) => <option key={t}>{t}</option>)}
            </select>
            <input className={field} type="tel" name="phone" placeholder="Phone (+250…)" autoComplete="tel" required />
          </>
        )}
        <input className={field} type="email" name="email" placeholder="Work email" autoComplete="email" required />
        <div className="relative">
          <input
            className={`${field} pr-12`}
            type={show ? "text" : "password"}
            name="password"
            placeholder="Password"
            autoComplete={mode === "in" ? "current-password" : "new-password"}
            minLength={8}
            required
          />
          <button type="button" aria-label={show ? "Hide password" : "Show password"} onClick={() => setShow((s) => !s)} className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 ${muted}`}>
            {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        </div>
        {mode === "apply" && (
          <label className={`flex items-start gap-2.5 text-sm ${muted}`}>
            <input type="checkbox" required className="mt-0.5 size-4 accent-current" />
            I agree to the partner terms.
          </label>
        )}
        <button type="submit" disabled={busy} className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-semibold transition-colors disabled:opacity-70 ${primary}`}>
          {busy && <Loader2 className="size-5 animate-spin" />}
          {mode === "in" ? "Sign in" : kind === "creator" ? "Apply as creator" : "Apply as organiser"}
        </button>
        {mode === "in" && (
          <p className={`pt-1 text-center text-sm ${muted}`}>
            New here? <button type="button" onClick={() => setMode("apply")} className={link}>Apply in 2 minutes</button>
          </p>
        )}
      </form>
    </>
  );
}
