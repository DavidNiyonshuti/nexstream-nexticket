"use client";

import { useState } from "react";
import { Bell, BellRing } from "lucide-react";

/** UI-only reminder toggle (notifications are wired up with accounts later). */
export function RemindButton({ className = "" }: { className?: string }) {
  const [on, setOn] = useState(false);
  return (
    <button
      onClick={() => setOn((v) => !v)}
      aria-pressed={on}
      className={`inline-flex items-center gap-2 rounded-full px-6 py-3.5 font-semibold transition-colors ${
        on ? "bg-ns-live text-white" : "bg-white text-ns-bg hover:bg-white/90"
      } ${className}`}
    >
      {on ? <BellRing className="size-5" /> : <Bell className="size-5" />}
      {on ? "Reminder set" : "Remind me"}
    </button>
  );
}
