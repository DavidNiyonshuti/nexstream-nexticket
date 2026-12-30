"use client";

import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";

type Platform = "stream" | "tickets";
type Mode = "light" | "dark";

const DEFAULTS: Record<Platform, Mode> = { stream: "dark", tickets: "light" };
const key = (p: Platform) => `nex-theme-${p}`;
const EVENT = "nex-theme-change";

function subscribe(fn: () => void) {
  window.addEventListener(EVENT, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(EVENT, fn);
    window.removeEventListener("storage", fn);
  };
}

/** Per-platform theme, remembered in localStorage. Server render uses the platform default. */
export function usePlatformTheme(platform: Platform): [Mode, (m: Mode) => void] {
  const mode = useSyncExternalStore(
    subscribe,
    () => {
      try { return (localStorage.getItem(key(platform)) as Mode | null) ?? DEFAULTS[platform]; } catch { return DEFAULTS[platform]; }
    },
    () => DEFAULTS[platform],
  );
  const set = (m: Mode) => {
    try { localStorage.setItem(key(platform), m); } catch {}
    window.dispatchEvent(new Event(EVENT));
  };
  return [mode, set];
}

/** Wraps a platform's pages; theme tokens are swapped in globals.css via data attributes. */
export function ThemeScope({ platform, className = "", children }: { platform: Platform; className?: string; children: React.ReactNode }) {
  const [mode] = usePlatformTheme(platform);
  return (
    <div data-platform={platform} data-theme={mode} className={className} style={{ colorScheme: mode }}>
      {children}
    </div>
  );
}

export function ThemeToggle({ platform, className = "" }: { platform: Platform; className?: string }) {
  const [mode, set] = usePlatformTheme(platform);
  const next = mode === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      onClick={() => set(next)}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`flex size-10 shrink-0 items-center justify-center rounded-full transition-colors ${className}`}
    >
      {mode === "dark" ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
