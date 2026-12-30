/** Unsplash sample imagery. `next/image` resizes it, so return the base URL. */
export function img(id: string) {
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&q=80`;
}

const KIGALI = "Africa/Kigali";

export function formatDay(iso: string) {
  const d = new Date(iso);
  return {
    day: new Intl.DateTimeFormat("en-GB", { day: "numeric", timeZone: KIGALI }).format(d),
    month: new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: KIGALI }).format(d).toUpperCase(),
    weekday: new Intl.DateTimeFormat("en-GB", { weekday: "short", timeZone: KIGALI }).format(d),
    long: new Intl.DateTimeFormat("en-GB", {
      weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: KIGALI,
    }).format(d),
    time: new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: KIGALI }).format(d),
  };
}

export function rwf(amount: number) {
  return amount === 0 ? "Free" : `RWF ${amount.toLocaleString("en-US")}`;
}
