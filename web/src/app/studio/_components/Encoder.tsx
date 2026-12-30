"use client";

import { useRef, useState } from "react";
import { Check, Copy, Eye, EyeOff, Loader2, RefreshCw } from "lucide-react";
import { btnSecondary, input } from "@/components/dash/ui";
import { INGEST_SERVER, streamKey } from "@/lib/studio-data";

export function CopyField({ label, value, secret = false, onRegenerate }: { label: string; value: string; secret?: boolean; onRegenerate?: () => void }) {
  const [shown, setShown] = useState(!secret);
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const copy = async () => {
    try { await navigator.clipboard.writeText(value); } catch {}
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 1500);
  };
  return (
    <div>
      <p className="mb-1.5 text-[13px] font-medium text-zinc-700">{label}</p>
      <div className="flex gap-1.5">
        <input readOnly value={shown ? value : "•".repeat(Math.min(28, value.length))} aria-label={label} className={`${input} font-mono text-[13px]`} />
        {secret && (
          <button type="button" onClick={() => setShown((s) => !s)} className={`${btnSecondary} w-9 px-0`} aria-label={shown ? "Hide" : "Reveal"} title={shown ? "Hide" : "Reveal"}>
            {shown ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        )}
        <button type="button" onClick={copy} className={`${btnSecondary} w-9 px-0`} aria-label={`Copy ${label}`} title="Copy">
          {copied ? <Check className="size-4 text-[#006c10]" /> : <Copy className="size-4" />}
        </button>
        {onRegenerate && (
          <button type="button" onClick={onRegenerate} className={`${btnSecondary} w-9 px-0`} aria-label="Regenerate key" title="Regenerate key">
            <RefreshCw className="size-4" />
          </button>
        )}
      </div>
      {copied && <p className="mt-1 text-xs text-[#006c10]" role="status">Copied</p>}
    </div>
  );
}

/** Server + key for one stream. Regenerating invalidates the old key (UI only). */
export function IngestFields({ id }: { id: string }) {
  const [version, setVersion] = useState(0);
  const [note, setNote] = useState("");
  return (
    <div className="space-y-4">
      <CopyField label="Server" value={INGEST_SERVER} />
      <CopyField
        label="Stream key"
        value={streamKey(id, version)}
        secret
        onRegenerate={() => { setVersion((v) => v + 1); setNote("New key generated. Update it in OBS before going live."); }}
      />
      {note ? <p className="text-xs text-[#8a5a00]" role="status">{note}</p> : <p className="text-xs text-zinc-500">Treat the key like a password. Anyone with it can stream to this channel.</p>}
    </div>
  );
}

type Health = "offline" | "connecting" | "receiving";

/** Simulated encoder handshake: offline → connecting → receiving. */
export function useSignal() {
  const [state, setState] = useState<Health>("offline");
  const start = () => {
    setState("connecting");
    setTimeout(() => setState("receiving"), 2400);
  };
  const stop = () => setState("offline");
  return { state, start, stop };
}

export function HealthRows({ state }: { state: Health }) {
  const on = state === "receiving";
  const rows: [string, string][] = [
    ["Video", on ? "1920×1080 · 60 fps" : "—"],
    ["Bitrate", on ? "6.0 Mbps (CBR)" : "—"],
    ["Keyframes", on ? "Every 2 s" : "—"],
    ["Audio", on ? "AAC · 48 kHz stereo · 160 Kbps" : "—"],
    ["Dropped frames", on ? "0.0%" : "—"],
  ];
  return (
    <dl className="divide-y divide-zinc-100 text-sm">
      {rows.map(([k, v]) => (
        <div key={k} className="flex justify-between gap-3 py-2">
          <dt className="text-zinc-500">{k}</dt>
          <dd className="tabular text-right text-zinc-900">{v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function SignalPill({ state }: { state: Health }) {
  if (state === "receiving") return <span className="inline-flex items-center gap-1.5 rounded-md bg-[#e6f6e8] px-2 py-0.5 text-xs font-medium text-[#006c10]"><span className="size-1.5 rounded-full bg-current" />Receiving signal</span>;
  if (state === "connecting") return <span className="inline-flex items-center gap-1.5 rounded-md bg-[#e8f1fc] px-2 py-0.5 text-xs font-medium text-[#1b64be]"><Loader2 className="size-3 animate-spin" />Connecting</span>;
  return <span className="inline-flex items-center gap-1.5 rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600"><span className="size-1.5 rounded-full bg-current" />Offline</span>;
}

/** Stream-detail "Stream health" panel with a test-signal button. */
export function HealthPanel() {
  const { state, start, stop } = useSignal();
  return (
    <div>
      <div className="mb-3 flex items-center justify-between gap-3">
        <SignalPill state={state} />
        {state === "offline" ? (
          <button type="button" onClick={start} className={btnSecondary}>Start test signal</button>
        ) : (
          <button type="button" onClick={stop} className={btnSecondary}>Stop</button>
        )}
      </div>
      <HealthRows state={state} />
      {state === "offline" && <p className="mt-3 text-xs text-zinc-500">Start streaming in OBS, or send a test signal to check the connection.</p>}
    </div>
  );
}
