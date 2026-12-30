/**
 * The sample catalogue is written relative to this moment, which decides what
 * counts as live, upcoming or past in listings. Countdowns tick against the
 * real clock. Replace with server time once the catalogue comes from an API.
 */
export const CATALOGUE_NOW = "2026-12-30T20:00:00+02:00";

const now = Date.parse(CATALOGUE_NOW);
export const isPast = (iso: string) => Date.parse(iso) < now;
export const isFuture = (iso: string) => Date.parse(iso) > now;

export function compactNumber(n: number) {
  return new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 }).format(n);
}
