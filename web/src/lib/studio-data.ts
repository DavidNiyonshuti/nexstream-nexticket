/** Creator Studio helpers on top of dash-data (sample, deterministic). */
import { byId as streamById } from "./stream-data";
import { events, isEnded } from "./tickets-data";
import { featureRequests, featureSlots, FEES, ME, myStreamDaily, myStreamPayouts, myStreams, seeded, type StreamStats } from "./dash-data";

export const INGEST_SERVER = "rtmps://ingest.nexstream.rw:443/live";

/** Fake but stable stream key per stream. */
export function streamKey(id: string, version = 0) {
  const r = seeded(`key-${id}-${version}`);
  const chars = "abcdefghjkmnpqrstuvwxyz23456789";
  const part = (n: number) => Array.from({ length: n }, () => chars[Math.floor(r() * chars.length)]).join("");
  return `live_${part(6)}_${part(18)}`;
}

export const keep = 1 - FEES.streamPlatformShare;
export const myUpcoming = myStreams.filter((s) => s.status === "upcoming").sort((a, b) => a.startsAt.localeCompare(b.startsAt));
export const myLiveOrUpcoming = myStreams.filter((s) => s.status !== "replay");
export const myRequests = featureRequests.filter((r) => r.requesterId === ME.creatorId);
export const streamSlots = featureSlots.filter((s) => s.platform === "stream");
export const myLinkableEvents = events.filter((e) => e.organizer === "Nex Live" && !isEnded(e)).map((e) => ({ id: e.id, title: e.title, date: e.date }));

export const myNetDaily = myStreamDaily.map((v) => Math.round(v * keep));
export const lifetimeNet = myStreams.reduce((n, s) => n + s.net, 0);
export const passRevenue = myStreams.reduce((n, s) => n + s.passesSold * s.passPrice, 0);
export const tipRevenue = myStreams.reduce((n, s) => n + s.tips, 0);
export const pendingPayout = myStreamPayouts.filter((p) => p.status !== "paid").reduce((n, p) => n + p.amount, 0);

export const imageFor = (s: Pick<StreamStats, "id">) => {
  const st = streamById(s.id);
  return st?.poster ?? st?.image ?? "";
};
