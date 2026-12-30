"use client";

import { useSyncExternalStore } from "react";

// One shared 1 s ticker for every countdown on the page.
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;
function subscribe(fn: () => void) {
  listeners.add(fn);
  if (!timer) timer = setInterval(() => listeners.forEach((l) => l()), 1000);
  return () => {
    listeners.delete(fn);
    if (!listeners.size && timer) { clearInterval(timer); timer = undefined; }
  };
}
const getSnapshot = () => Math.floor(Date.now() / 1000);
const getServerSnapshot = () => null; // no clock during prerender: render the static shell

function parts(target: string, nowSec: number) {
  let s = Math.max(0, Math.floor(Date.parse(target) / 1000) - nowSec);
  const d = Math.floor(s / 86400); s -= d * 86400;
  const h = Math.floor(s / 3600); s -= h * 3600;
  const m = Math.floor(s / 60); s -= m * 60;
  return { d, h, m, s, done: d + h + m + s === 0 };
}
const pad = (n: number) => String(n).padStart(2, "0");

type Props = {
  to: string;                          // ISO target
  variant?: "blocks" | "inline" | "pill";
  tone?: "dark" | "light" | "glass";
  doneLabel?: string;
  className?: string;
};

/**
 * Live countdown. `blocks` = big D/H/M/S tiles (heroes, detail pages);
 * `inline` = "3d 04:12:09"; `pill` = compact chip for cards.
 */
export function Countdown({ to, variant = "inline", tone = "dark", doneLabel = "Starting now", className = "" }: Props) {
  const now = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const p = now === null ? null : parts(to, now);

  if (p?.done) {
    return <span className={`font-semibold ${className}`}>{doneLabel}</span>;
  }

  if (variant === "blocks") {
    const tile =
      tone === "light"
        ? "bg-nt-surface text-nt-text ring-1 ring-nt-border"
        : tone === "glass"
          ? "bg-white/10 text-white ring-1 ring-white/15 backdrop-blur-xl"
          : "bg-ns-surface-2 text-ns-text ring-1 ring-ns-border";
    const unit = tone === "light" ? "text-nt-muted" : "text-white/60";
    const cells: [string, string][] = p
      ? [[String(p.d), "days"], [pad(p.h), "hrs"], [pad(p.m), "min"], [pad(p.s), "sec"]]
      : [["–", "days"], ["––", "hrs"], ["––", "min"], ["––", "sec"]];
    return (
      <div className={`flex gap-2 ${className}`} role="timer" aria-label="Time until start">
        {cells.map(([v, u]) => (
          <div key={u} className={`flex min-w-[3.6rem] flex-col items-center rounded-2xl px-2.5 py-2 ${tile}`}>
            <span className="tabular text-2xl font-bold leading-tight md:text-3xl">{v}</span>
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${unit}`}>{u}</span>
          </div>
        ))}
      </div>
    );
  }

  const text = p ? (p.d > 0 ? `${p.d}d ${pad(p.h)}:${pad(p.m)}:${pad(p.s)}` : `${pad(p.h)}:${pad(p.m)}:${pad(p.s)}`) : "––:––:––";

  if (variant === "pill") {
    const pill =
      tone === "light"
        ? "bg-nt-surface/90 text-nt-text ring-1 ring-black/5"
        : "bg-black/55 text-white ring-1 ring-white/15";
    return (
      <span role="timer" className={`tabular inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold backdrop-blur-md ${pill} ${className}`}>
        <span className="size-1.5 rounded-full bg-current opacity-70" /> {text}
      </span>
    );
  }

  return <span role="timer" className={`tabular ${className}`}>{text}</span>;
}
