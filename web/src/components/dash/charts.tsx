"use client";

/**
 * Flat SVG charts following the dataviz method:
 * one axis, 2px lines, thin bars with 4px data-end radius, recessive grid,
 * crosshair + tooltip on lines, per-mark tooltip on bars, direct end labels,
 * a "Table" toggle for every chart. Palette (validated, light surface):
 *   slot 2 orange #f47230 (NexStream) · slot 3 aqua #00b894 (NexTicket).
 * Both are < 3:1 on white → relief: direct labels + table view are always present.
 */
import { useId, useMemo, useState } from "react";
import { Table2, LineChart as LineIcon } from "lucide-react";

export { SERIES } from "./palette";
const GRID = "#e7e7e7", AXIS = "#c2c2c2", INK2 = "#666666";

type Fmt = "rwf" | "num";
const fmt = (v: number, f: Fmt, short = false) => {
  if (f === "num") return short && v >= 1000 ? `${(v / 1000).toFixed(v >= 10000 ? 0 : 1)}K` : Math.round(v).toLocaleString("en-US");
  if (short) return v >= 1e6 ? `${(v / 1e6).toFixed(1)}M` : v >= 1e3 ? `${Math.round(v / 1e3)}K` : `${Math.round(v)}`;
  return `RWF ${Math.round(v).toLocaleString("en-US")}`;
};

function niceMax(v: number) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

function ViewToggle({ table, setTable }: { table: boolean; setTable: (b: boolean) => void }) {
  return (
    <div className="inline-flex rounded-lg border border-zinc-200 p-0.5" role="group" aria-label="Chart view">
      <button onClick={() => setTable(false)} aria-pressed={!table} className={`flex h-7 items-center gap-1 rounded-md px-2 text-xs ${!table ? "bg-zinc-100 font-medium text-zinc-900" : "text-zinc-500"}`}><LineIcon className="size-3.5" />Chart</button>
      <button onClick={() => setTable(true)} aria-pressed={table} className={`flex h-7 items-center gap-1 rounded-md px-2 text-xs ${table ? "bg-zinc-100 font-medium text-zinc-900" : "text-zinc-500"}`}><Table2 className="size-3.5" />Table</button>
    </div>
  );
}

export type Series = { name: string; color: string; values: number[] };

/** Multi-series line chart over shared x labels. Crosshair tooltip, direct end labels. */
export function LineChart({ series, labels, format = "rwf", height = 240, title }: {
  series: Series[]; labels: string[]; format?: Fmt; height?: number; title: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const id = useId();
  const W = 720, H = height, L = 52, R = 96, T = 12, B = 28;
  const max = useMemo(() => niceMax(Math.max(...series.flatMap((s) => s.values))), [series]);
  const n = labels.length;
  const x = (i: number) => L + (i * (W - L - R)) / Math.max(1, n - 1);
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  const xTicks = [0, Math.floor(n / 3), Math.floor((2 * n) / 3), n - 1];

  // end labels, nudged apart if they collide
  const ends = series.map((s) => ({ name: s.name, color: s.color, y: y(s.values[n - 1]), v: s.values[n - 1] })).sort((a, b) => a.y - b.y);
  for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 26) ends[i].y = ends[i - 1].y + 26;

  return (
    <figure>
      <div className="mb-3 flex items-center justify-between gap-3">
        {series.length > 1 ? (
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600" aria-label="Legend">
            {series.map((s) => <li key={s.name} className="inline-flex items-center gap-1.5"><span className="h-0.5 w-3.5 rounded" style={{ background: s.color }} />{s.name}</li>)}
          </ul>
        ) : <span />}
        <ViewToggle table={table} setTable={setTable} />
      </div>
      {table ? (
        <div className="max-h-[280px] overflow-auto rounded-lg border border-zinc-200">
          <table className="w-full text-sm">
            <caption className="sr-only">{title}</caption>
            <thead className="sticky top-0 bg-zinc-50"><tr><th className="px-3 py-2 text-left text-xs font-medium text-zinc-500">Date</th>{series.map((s) => <th key={s.name} className="px-3 py-2 text-right text-xs font-medium text-zinc-500">{s.name}</th>)}</tr></thead>
            <tbody>{labels.map((l, i) => (
              <tr key={l} className="border-t border-zinc-100"><td className="px-3 py-1.5 text-zinc-600">{l}</td>{series.map((s) => <td key={s.name} className="tabular px-3 py-1.5 text-right text-zinc-800">{fmt(s.values[i], format)}</td>)}</tr>
            )).reverse()}</tbody>
          </table>
        </div>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-labelledby={`${id}-t`}
            onMouseLeave={() => setHover(null)}
            onMouseMove={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              const px = ((e.clientX - r.left) / r.width) * W;
              const i = Math.round(((px - L) / (W - L - R)) * (n - 1));
              setHover(i >= 0 && i < n ? i : null);
            }}>
            <title id={`${id}-t`}>{title}</title>
            {ticks.map((t) => (
              <g key={t}>
                <line x1={L} x2={W - R} y1={y(t)} y2={y(t)} stroke={t === 0 ? AXIS : GRID} strokeWidth={1} />
                <text x={L - 8} y={y(t)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill={INK2} className="tabular">{fmt(t, format, true)}</text>
              </g>
            ))}
            {xTicks.map((i) => <text key={i} x={x(i)} y={H - 8} textAnchor={i === 0 ? "start" : i === n - 1 ? "end" : "middle"} fontSize={11} fill={INK2}>{labels[i]}</text>)}
            {series.map((s) => (
              <path key={s.name} d={s.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("")} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
            ))}
            {/* direct end labels (identity never colour-alone) */}
            {ends.map((e) => (
              <g key={e.name}>
                <circle cx={x(n - 1)} cy={y(series.find((s) => s.name === e.name)!.values[n - 1])} r={4} fill={e.color} stroke="#fff" strokeWidth={2} />
                <text x={x(n - 1) + 10} y={e.y - 5} fontSize={11} fill="#191919" fontWeight={600}>{e.name}</text>
                <text x={x(n - 1) + 10} y={e.y + 9} fontSize={11} fill={INK2} className="tabular">{fmt(e.v, format, true)}</text>
              </g>
            ))}
            {hover !== null && (
              <g pointerEvents="none">
                <line x1={x(hover)} x2={x(hover)} y1={T} y2={H - B} stroke="#191919" strokeOpacity={0.25} />
                {series.map((s) => <circle key={s.name} cx={x(hover)} cy={y(s.values[hover])} r={4.5} fill={s.color} stroke="#fff" strokeWidth={2} />)}
              </g>
            )}
          </svg>
          {hover !== null && (
            <div
              className="pointer-events-none absolute top-2 z-10 min-w-40 rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs shadow-sm"
              style={{ left: `${(x(hover) / W) * 100}%`, transform: `translateX(${x(hover) > W / 2 ? "calc(-100% - 12px)" : "12px"})` }}
            >
              <p className="mb-1 font-medium text-zinc-900">{labels[hover]}</p>
              {series.map((s) => (
                <p key={s.name} className="flex items-center justify-between gap-4 text-zinc-600">
                  <span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: s.color }} />{s.name}</span>
                  <span className="tabular font-medium text-zinc-900">{fmt(s.values[hover], format)}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}

/** Single-series bars (e.g. revenue by event). Horizontal for long labels. */
export function BarList({ data, color, format = "rwf", title }: {
  data: { label: string; value: number; sub?: string }[]; color: string; format?: Fmt; title: string;
}) {
  const [table, setTable] = useState(false);
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <figure>
      <div className="mb-3 flex justify-end"><ViewToggle table={table} setTable={setTable} /></div>
      <figcaption className="sr-only">{title}</figcaption>
      {table ? (
        <table className="w-full text-sm">
          <thead><tr className="text-xs text-zinc-500"><th className="py-1.5 text-left font-medium">Item</th><th className="py-1.5 text-right font-medium">Value</th></tr></thead>
          <tbody>{data.map((d) => <tr key={d.label} className="border-t border-zinc-100"><td className="py-1.5 text-zinc-700">{d.label}</td><td className="tabular py-1.5 text-right text-zinc-900">{fmt(d.value, format)}</td></tr>)}</tbody>
        </table>
      ) : (
        <ul className="space-y-2.5">
          {data.map((d) => (
            <li key={d.label} className="group" title={`${d.label}: ${fmt(d.value, format)}`}>
              <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
                <span className="truncate text-zinc-700">{d.label}{d.sub && <span className="ml-1.5 text-xs text-zinc-400">{d.sub}</span>}</span>
                <span className="tabular shrink-0 font-medium text-zinc-900">{fmt(d.value, format)}</span>
              </div>
              <div className="h-2 rounded-full bg-zinc-100">
                <div className="h-2 rounded-full transition-[filter] group-hover:brightness-90" style={{ width: `${Math.max(1.5, (d.value / max) * 100)}%`, background: color }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}

/** Daily columns (e.g. last 30 days). Per-bar tooltip; 2px gaps between bars. */
export function Columns({ values, labels, color, format = "rwf", height = 160, title }: {
  values: number[]; labels: string[]; color: string; format?: Fmt; height?: number; title: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const W = 720, H = height, L = 48, B = 24, T = 8;
  const max = niceMax(Math.max(...values));
  const n = values.length;
  const bw = (W - L) / n;
  const y = (v: number) => T + (H - T - B) * (1 - v / max);
  return (
    <figure>
      <div className="mb-3 flex justify-end"><ViewToggle table={table} setTable={setTable} /></div>
      {table ? (
        <div className="max-h-[240px] overflow-auto rounded-lg border border-zinc-200">
          <table className="w-full text-sm">
            <caption className="sr-only">{title}</caption>
            <tbody>{labels.map((l, i) => <tr key={l} className="border-t border-zinc-100 first:border-0"><td className="px-3 py-1.5 text-zinc-600">{l}</td><td className="tabular px-3 py-1.5 text-right">{fmt(values[i], format)}</td></tr>).reverse()}</tbody>
          </table>
        </div>
      ) : (
        <div className="relative">
          <svg viewBox={`0 0 ${W} ${H}`} className="block w-full" role="img" aria-label={title} onMouseLeave={() => setHover(null)}>
            {[0, 0.5, 1].map((f) => (
              <g key={f}>
                <line x1={L} x2={W} y1={y(f * max)} y2={y(f * max)} stroke={f === 0 ? AXIS : GRID} />
                <text x={L - 8} y={y(f * max)} textAnchor="end" dominantBaseline="middle" fontSize={11} fill={INK2}>{fmt(f * max, format, true)}</text>
              </g>
            ))}
            {values.map((v, i) => {
              const h = Math.max(2, H - B - y(v));
              const bx = L + i * bw + 1, w = Math.max(2, bw - 2);
              return (
                <g key={i} onMouseEnter={() => setHover(i)}>
                  <rect x={L + i * bw} y={T} width={bw} height={H - T - B} fill="transparent" />
                  <path d={`M${bx} ${H - B}V${H - B - h + Math.min(4, w / 2)}q0 -${Math.min(4, w / 2)} ${Math.min(4, w / 2)} -${Math.min(4, w / 2)}H${bx + w - Math.min(4, w / 2)}q${Math.min(4, w / 2)} 0 ${Math.min(4, w / 2)} ${Math.min(4, w / 2)}V${H - B}Z`} fill={color} opacity={hover === null || hover === i ? 1 : 0.45} />
                </g>
              );
            })}
            <text x={L} y={H - 6} fontSize={11} fill={INK2}>{labels[0]}</text>
            <text x={W} y={H - 6} fontSize={11} fill={INK2} textAnchor="end">{labels[n - 1]}</text>
          </svg>
          {hover !== null && (
            <div className="pointer-events-none absolute top-0 z-10 rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs shadow-sm"
              style={{ left: `${((L + (hover + 0.5) * bw) / W) * 100}%`, transform: "translateX(-50%)" }}>
              <span className="text-zinc-500">{labels[hover]}</span> · <span className="tabular font-medium text-zinc-900">{fmt(values[hover], format)}</span>
            </div>
          )}
        </div>
      )}
    </figure>
  );
}

/** Part-to-whole as one segmented bar (2px gaps), with a labelled legend. */
export function SplitBar({ parts, format = "rwf" }: { parts: { label: string; value: number; color: string }[]; format?: Fmt }) {
  const total = parts.reduce((n, p) => n + p.value, 0) || 1;
  return (
    <div>
      <div className="flex h-3 gap-0.5 overflow-hidden rounded-full">
        {parts.map((p) => <div key={p.label} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} title={`${p.label}: ${fmt(p.value, format)}`} />)}
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {parts.map((p) => (
          <li key={p.label} className="flex items-center justify-between gap-3 text-sm">
            <span className="inline-flex items-center gap-2 text-zinc-600"><span className="size-2.5 rounded-sm" style={{ background: p.color }} />{p.label}</span>
            <span className="tabular font-medium text-zinc-900">{fmt(p.value, format)} <span className="font-normal text-zinc-400">{Math.round((p.value / total) * 100)}%</span></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
