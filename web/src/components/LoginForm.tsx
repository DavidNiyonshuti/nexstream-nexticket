"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";

/** Front-end only: validates and redirects. Auth is wired up with the dashboards later. */
export function LoginForm({ tone, redirect }: { tone: "dark" | "light"; redirect: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const dark = tone === "dark";

  const field = dark
    ? "w-full rounded-xl bg-ns-surface px-4 py-3.5 text-ns-text ring-1 ring-ns-border placeholder:text-ns-muted focus:outline-none focus:ring-2 focus:ring-ns-live"
    : "w-full rounded-xl bg-nt-surface px-4 py-3.5 text-nt-text ring-1 ring-nt-border placeholder:text-nt-muted focus:outline-none focus:ring-2 focus:ring-nt-success";
  const primary = dark
    ? "bg-ns-orange-600 text-white hover:bg-ns-orange"
    : "bg-nt-forest text-white hover:bg-nt-night";
  const link = dark ? "text-ns-text underline-offset-4 hover:underline" : "text-nt-success underline-offset-4 hover:underline";
  const muted = dark ? "text-ns-muted" : "text-nt-muted";

  return (
    <form
      className="mt-6 space-y-3"
      onSubmit={(e) => {
        e.preventDefault();
        setBusy(true);
        setTimeout(() => router.push(redirect), 700);
      }}
    >
      {mode === "up" && (
        <input className={field} name="name" placeholder="Name" autoComplete="name" required />
      )}
      <input className={field} type="email" name="email" placeholder="Email" autoComplete="email" required />
      <div className="relative">
        <input
          className={`${field} pr-12`}
          type={show ? "text" : "password"}
          name="password"
          placeholder="Password"
          autoComplete={mode === "in" ? "current-password" : "new-password"}
          minLength={6}
          required
        />
        <button
          type="button"
          aria-label={show ? "Hide password" : "Show password"}
          onClick={() => setShow((s) => !s)}
          className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 ${muted}`}
        >
          {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
        </button>
      </div>
      <button type="submit" disabled={busy} className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 font-semibold transition-colors disabled:opacity-70 ${primary}`}>
        {busy && <Loader2 className="size-5 animate-spin" />}
        {mode === "in" ? "Sign in" : "Create account"}
      </button>
      <div className={`flex items-center justify-between pt-2 text-sm ${muted}`}>
        {mode === "in" ? <button type="button" className={link}>Forgot password?</button> : <span />}
        <button type="button" className={link} onClick={() => setMode(mode === "in" ? "up" : "in")}>
          {mode === "in" ? "Create account" : "I have an account"}
        </button>
      </div>
    </form>
  );
}
