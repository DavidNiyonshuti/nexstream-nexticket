import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Card, Kpi, PageHeader, StatusBadge, btnSecondary } from "@/components/dash/ui";
import { Countdown } from "@/components/Countdown";
import { fmtNum, fmtRwf, myStreams } from "@/lib/dash-data";
import { formatDay } from "@/lib/img";
import { HealthPanel, IngestFields } from "../../_components/Encoder";

export function generateStaticParams() {
  return myStreams.map((s) => ({ id: s.id }));
}

export async function generateMetadata({ params }: PageProps<"/studio/streams/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: myStreams.find((s) => s.id === id)?.title ?? "Stream" };
}

const settings: [string, string][] = [
  ["Service", "Custom…"],
  ["Encoder", "x264, or NVENC on NVIDIA GPUs"],
  ["Rate control", "CBR"],
  ["Bitrate", "6000 Kbps (1080p60) · 4500 Kbps (1080p30)"],
  ["Keyframe interval", "2 s"],
  ["Resolution", "1920×1080"],
  ["Audio", "AAC · 48 kHz · 160 Kbps"],
];

async function Detail({ params }: Pick<PageProps<"/studio/streams/[id]">, "params">) {
  const { id } = await params;
  const s = myStreams.find((x) => x.id === id);
  if (!s) notFound();
  const d = formatDay(s.startsAt);

  return (
    <>
      <Link href="/studio/streams" className="mb-3 inline-flex items-center gap-1 text-sm text-zinc-500 hover:text-zinc-900"><ArrowLeft className="size-4" />Streams</Link>
      <PageHeader
        title={s.title}
        description={`${d.weekday} ${d.day} ${d.month}, ${d.time} · ${s.access === "free" ? "Free" : `${fmtRwf(s.passPrice)} pass`}`}
        actions={
          <>
            <StatusBadge status={s.status} />
            <Link href={`/stream/title/${s.id}`} className={btnSecondary}><ExternalLink className="size-4" />Public page</Link>
            {s.status !== "upcoming" && <Link href={`/stream/watch/${s.id}`} className={btnSecondary}>Watch</Link>}
          </>
        }
      />

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {s.status === "upcoming" ? (
          <div className="rounded-xl border border-zinc-200 bg-white p-4">
            <p className="text-[13px] text-zinc-500">Starts in</p>
            <p className="mt-1.5 text-2xl font-semibold tracking-tight"><Countdown to={s.startsAt} doneLabel="Starting" /></p>
          </div>
        ) : (
          <Kpi label="Views" value={fmtNum(s.views)} hint={`Avg. watch ${s.avgWatchMin} min`} />
        )}
        <Kpi label={s.status === "upcoming" ? "Passes pre-sold" : "Passes sold"} value={fmtNum(s.passesSold)} hint={s.access === "free" ? "Free stream" : undefined} />
        <Kpi label="Gross" value={fmtRwf(s.gross)} hint={`Tips ${fmtRwf(s.tips)}`} />
        <Kpi label="Your net" value={fmtRwf(s.net)} hint="After 20% platform fee" />
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[1fr_360px]">
        <Card title="Encoder" description="Paste these into OBS → Settings → Stream">
          <IngestFields id={s.id} />
          <h3 className="mb-2 mt-6 text-[13px] font-medium text-zinc-700">Recommended OBS settings</h3>
          <dl className="divide-y divide-zinc-100 rounded-lg border border-zinc-200 text-sm">
            {settings.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-3 px-3 py-2"><dt className="text-zinc-500">{k}</dt><dd className="text-right text-zinc-900">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-zinc-500">Full walkthrough, including cameras, audio and scene switching, is in the <Link href="/studio/streams/new" className="font-medium text-zinc-900 underline decoration-zinc-300 underline-offset-4">publish wizard</Link>.</p>
        </Card>
        <Card title="Stream health">
          <HealthPanel />
        </Card>
      </div>
    </>
  );
}

export default function StreamDetail({ params }: PageProps<"/studio/streams/[id]">) {
  return (
    <Suspense fallback={<div className="h-96 animate-pulse rounded-xl bg-zinc-100" />}>
      <Detail params={params} />
    </Suspense>
  );
}
