/**
 * Dashboard UI kit: quiet SaaS chrome. Neutral grays, 1px borders,
 * 10px radii, no glass, no gradients, no decorative color.
 * Accent comes from the product (studio = orange, hub = forest, admin = ink).
 */
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

export const accentBtn = {
  studio: "bg-[#be3900] text-white hover:bg-[#9b2f01]",
  hub: "bg-[#0e4b32] text-white hover:bg-[#093221]",
  admin: "bg-[#191919] text-white hover:bg-black",
} as const;
export type Product = keyof typeof accentBtn;

export const btn = "inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg px-3.5 text-sm font-medium transition-colors disabled:opacity-50";
export const btnSecondary = `${btn} border border-zinc-200 bg-white text-zinc-800 hover:bg-zinc-50`;
export const btnGhost = `${btn} text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900`;
export const input = "h-9 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/5";
export const label = "mb-1.5 block text-[13px] font-medium text-zinc-700";

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-zinc-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-zinc-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, description, action, children, className = "", pad = true }: {
  title?: string; description?: string; action?: React.ReactNode; children: React.ReactNode; className?: string; pad?: boolean;
}) {
  return (
    <section className={`rounded-xl border border-zinc-200 bg-white ${className}`}>
      {(title || action) && (
        <header className="flex items-center justify-between gap-3 border-b border-zinc-100 px-5 py-3.5">
          <div>
            {title && <h2 className="text-sm font-semibold text-zinc-900">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-zinc-500">{description}</p>}
          </div>
          {action}
        </header>
      )}
      <div className={pad ? "p-5" : ""}>{children}</div>
    </section>
  );
}

export function Delta({ value, suffix = "vs prev. 30 days" }: { value: number; suffix?: string }) {
  const up = value > 0.5, down = value < -0.5;
  const Icon = up ? ArrowUpRight : down ? ArrowDownRight : Minus;
  return (
    <span className="inline-flex items-center gap-1 text-xs text-zinc-500">
      <span className={`inline-flex items-center gap-0.5 font-medium ${up ? "text-[#006c10]" : down ? "text-[#c22f30]" : "text-zinc-600"}`}>
        <Icon className="size-3.5" aria-hidden />{Math.abs(value).toFixed(1)}%
      </span>
      <span className="sr-only">{up ? "up" : down ? "down" : "flat"}</span>
      {suffix}
    </span>
  );
}

export function Kpi({ label, value, delta, hint }: { label: string; value: string; delta?: number; hint?: string }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4">
      <p className="text-[13px] text-zinc-500">{label}</p>
      <p className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-900">{value}</p>
      <div className="mt-1.5 min-h-4">{delta !== undefined ? <Delta value={delta} /> : hint && <span className="text-xs text-zinc-500">{hint}</span>}</div>
    </div>
  );
}

const tones = {
  neutral: "bg-zinc-100 text-zinc-700",
  live: "bg-[#fdecec] text-[#b42324]",
  good: "bg-[#e6f6e8] text-[#006c10]",
  warn: "bg-[#fff4dc] text-[#8a5a00]",
  bad: "bg-[#fdecec] text-[#b42324]",
  info: "bg-[#e8f1fc] text-[#1b64be]",
} as const;
export function Badge({ tone = "neutral", children, dot = false }: { tone?: keyof typeof tones; children: React.ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-1.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

/** Status → badge. Text always present, colour never alone. */
export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, keyof typeof tones> = {
    live: "live", upcoming: "info", replay: "neutral", ended: "neutral", onsale: "good", draft: "neutral",
    pending: "warn", approved: "good", rejected: "bad", paid: "good", processing: "info", scheduled: "neutral",
    active: "good", suspended: "bad", free: "neutral",
  };
  const label = status === "onsale" ? "On sale" : status.charAt(0).toUpperCase() + status.slice(1);
  return <Badge tone={map[status] ?? "neutral"} dot={status === "live"}>{label}</Badge>;
}

/* ───────────── tables: plain, dense, scroll on small screens ───────────── */
export function Table({ children, className = "", fit = false }: { children: React.ReactNode; className?: string; fit?: boolean }) {
  return (
    <div className={`overflow-x-auto ${className}`}>
      <table className={`w-full border-collapse text-left text-sm ${fit ? "" : "min-w-[640px]"}`}>{children}</table>
    </div>
  );
}
export function Th({ children, right = false, className = "" }: { children?: React.ReactNode; right?: boolean; className?: string }) {
  return <th scope="col" className={`border-b border-zinc-200 bg-zinc-50/60 px-4 py-2.5 text-xs font-medium text-zinc-500 ${right ? "text-right" : ""} ${className}`}>{children}</th>;
}
export function Td({ children, right = false, className = "" }: { children?: React.ReactNode; right?: boolean; className?: string }) {
  return <td className={`border-b border-zinc-100 px-4 py-3 text-zinc-700 ${right ? "tabular text-right" : ""} ${className}`}>{children}</td>;
}

export function Empty({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-zinc-300 px-6 py-12 text-center">
      <p className="text-sm font-medium text-zinc-900">{title}</p>
      {children && <div className="mt-1 text-sm text-zinc-500">{children}</div>}
    </div>
  );
}

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link href={href} className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4 hover:decoration-zinc-900">{children}</Link>;
}
