import { img } from "./img";
import { isPast } from "./time";

export type Category =
  | "concerts" | "sports" | "conferences" | "comedy" | "theatre" | "festivals" | "outdoors" | "food" | "film";

export type Tier = { id: string; name: string; perks: string; price: number; left: number };

export type Event = {
  id: string;
  title: string;
  category: Category;
  date: string;          // ISO, Kigali time
  endDate?: string;
  venue: string;
  city: string;
  address: string;
  organizer: string;
  about: string;
  lineup: string[];
  image: string;
  focus?: string;
  tiers: Tier[];
  streamId?: string;     // matching title on NexStream
};

const I = {
  lasers: "1514525253161-7a46d19cd819",
  sax: "1415201364774-f6f0bb35f28f",
  football: "1574629810360-7efbbe195018",
  techhall: "1531058020387-3be344556be6",
  dj: "1470225620780-dba8ba36b745",
  mic: "1475721027785-f74eccf877e2",
  curtain: "1503095396549-807759245b35",
  rock: "1460723237483-7a6dc9d0b212",
  festival: "1506157786151-b8491531f063",
  meetup: "1517457373958-b7bdd4587205",
  market: "1533900298318-6b8da08a523e",
  sprint: "1461896836934-ffe607ba8211",
  hikers: "1551632811-561732d1e306",
  cinema: "1517604931442-7e0c8ed2963c",
  expo: "1508997449629-303059a039c0",
  guitar: "1598387993441-a364f854c3e1",
  party: "1527529482837-4698179dc6ce",
  stageLights: "1470229722913-7c0e2dbbafd3",
  confetti: "1533174072545-7a4b6ad7a6c3",
  pitchLine: "1459865264687-595d652de67e",
  vintageMic: "1511671782779-c97d3d27a1d4",
  whiteLights: "1522158637959-30385a09e0da",
  confScreen: "1505373877841-8d25f7d46678",
};

const t = (id: string, name: string, perks: string, price: number, left: number): Tier => ({ id, name, perks, price, left });

export const events: Event[] = [
  {
    id: "afrobeats-festival", title: "Afrobeats Festival 2027", category: "concerts",
    date: "2027-01-16T18:00:00+02:00", venue: "Amahoro Stadium", city: "Kigali", address: "KG 17 Ave, Remera, Kigali",
    organizer: "Nex Live", image: img(I.lasers), streamId: "afrobeats-live-kigali",
    about: "Twelve artists, two stages, one night. The biggest Afrobeats show of the year.",
    lineup: ["Headliner TBA", "The Ben", "Bwiza", "Kivu Sound"],
    tiers: [t("ga", "General", "Standing", 15000, 820), t("vip", "VIP", "Front area · fast entry", 40000, 64), t("vvip", "VVIP", "Lounge · drinks", 100000, 9)],
  },
  {
    id: "kigali-jazz-junction", title: "Kigali Jazz Junction", category: "concerts",
    date: "2027-01-29T19:30:00+02:00", venue: "Kigali Serena Hotel", city: "Kigali", address: "KN 3 Ave, Kigali",
    organizer: "Jazz Junction", image: img(I.sax), streamId: "jazz-junction-live",
    about: "An evening of live jazz with dinner seating.",
    lineup: ["Kigali Jazz Collective", "Mimi Sax", "The Blue Room Trio"],
    tiers: [t("std", "Standard", "Seated", 20000, 140), t("table", "Table of 4", "Dinner included", 180000, 6)],
  },
  {
    id: "kigali-derby", title: "APR vs Rayon Sports", category: "sports",
    date: "2027-02-07T15:00:00+02:00", venue: "Amahoro Stadium", city: "Kigali", address: "KG 17 Ave, Remera, Kigali",
    organizer: "Rwanda Premier League", image: img(I.football), focus: "70% 50%", streamId: "derby-day",
    about: "The derby. Rwanda's biggest rivalry, live at the new Amahoro.",
    lineup: ["APR FC", "Rayon Sports"],
    tiers: [t("terr", "Terraces", "Open seating", 3000, 4200), t("cov", "Covered", "Covered stand", 10000, 380), t("vip", "VIP", "Halfway line", 30000, 22)],
  },
  {
    id: "tech-summit-africa", title: "Tech Summit Africa", category: "conferences",
    date: "2027-02-18T09:00:00+02:00", endDate: "2027-02-19T18:00:00+02:00",
    venue: "Kigali Convention Centre", city: "Kigali", address: "KG 2 Roundabout, Kimihurura",
    organizer: "Summit Africa", image: img(I.techhall), streamId: "tech-summit-keynotes",
    about: "Two days of keynotes, workshops and founders from across the continent.",
    lineup: ["40+ speakers", "Startup expo", "Investor day"],
    tiers: [t("day", "Day pass", "One day", 75000, 300), t("full", "Full pass", "Both days · workshops", 200000, 120)],
  },
  {
    id: "frequency-open-air", title: "Frequency Open Air", category: "festivals",
    date: "2027-03-06T16:00:00+02:00", venue: "Lake Kivu Beach", city: "Rubavu", address: "Gisenyi Public Beach, Rubavu",
    organizer: "Frequency", image: img(I.dj), streamId: "frequency-live",
    about: "Sunset to sunrise on the shores of Lake Kivu.",
    lineup: ["DJ Kivu", "Selecta Amani", "Nairobi Nights"],
    tiers: [t("ga", "General", "Entry", 12000, 900), t("camp", "Camping", "Entry · tent spot", 30000, 75)],
  },
  {
    id: "comedy-night", title: "Comedy Night", category: "comedy",
    date: "2027-01-22T20:00:00+02:00", venue: "Camp Kigali", city: "Kigali", address: "KN 5 Rd, Kigali",
    organizer: "Stand-Up Kigali", image: img(I.mic), streamId: "stand-up-kigali",
    about: "Five comics. One mic. Bring friends you don't mind losing.",
    lineup: ["Fally Merci", "Babu Joe", "Clapton Kibonge"],
    tiers: [t("std", "Standard", "Seated", 10000, 34), t("front", "Front row", "At your own risk", 25000, 4)],
  },
  {
    id: "red-curtain-play", title: "Red Curtain", category: "theatre",
    date: "2027-02-12T19:00:00+02:00", venue: "Ishyo Arts Centre", city: "Kigali", address: "KG 9 Ave, Kacyiru",
    organizer: "Ishyo Theatre", image: img(I.curtain), streamId: "red-curtain-live",
    about: "The stage production behind the series. Limited run.",
    lineup: ["Esther Mukamana", "David Otieno"],
    tiers: [t("std", "Stalls", "Seated", 15000, 88), t("box", "Box", "Private box · 4 seats", 90000, 3)],
  },
  {
    id: "wildfire-world-tour", title: "Wildfire World Tour", category: "concerts",
    date: "2027-03-13T20:00:00+02:00", venue: "BK Arena", city: "Kigali", address: "KG 17 Ave, Remera, Kigali",
    organizer: "Nex Live", image: img(I.rock), focus: "40% 40%", streamId: "wildfire-live",
    about: "Wildfire return to Kigali for one night only.",
    lineup: ["Wildfire", "Support TBA"],
    tiers: [t("ga", "Floor", "Standing", 25000, 1200), t("seat", "Seated", "Reserved seat", 35000, 600), t("vip", "VIP", "Meet & greet", 120000, 15)],
  },
  {
    id: "lake-kivu-festival", title: "Lake Kivu Festival", category: "festivals",
    date: "2027-03-27T14:00:00+02:00", endDate: "2027-03-28T23:00:00+02:00", venue: "Rubavu Waterfront", city: "Rubavu",
    address: "Avenue de la Production, Rubavu", organizer: "Kivu Events", image: img(I.festival),
    about: "Music, food and boats. A weekend on the lake.",
    lineup: ["20+ artists", "Boat parties", "Food village"],
    tiers: [t("day", "Day", "One day", 15000, 1500), t("wknd", "Weekend", "Both days", 25000, 640)],
  },
  {
    id: "founders-meetup", title: "Founders Meetup", category: "conferences",
    date: "2027-01-14T18:00:00+02:00", venue: "Norrsken House", city: "Kigali", address: "KN 78 St, Kigali",
    organizer: "Kigali Founders", image: img(I.meetup),
    about: "Monthly meetup for founders and builders. Short talks, long conversations.",
    lineup: ["3 founder talks", "Open networking"],
    tiers: [t("free", "Free", "RSVP required", 0, 60)],
  },
  {
    id: "night-market", title: "Kigali Night Market", category: "food",
    date: "2027-01-09T17:00:00+02:00", venue: "Car Free Zone", city: "Kigali", address: "KN 4 Ave, Kigali",
    organizer: "City of Kigali", image: img(I.market),
    about: "Street food, makers and live music in the heart of the city.",
    lineup: ["60+ vendors", "Live DJ"],
    tiers: [t("free", "Free", "Open entry", 0, 5000)],
  },
  {
    id: "kigali-marathon", title: "Kigali City Run", category: "sports",
    date: "2027-02-28T06:30:00+02:00", venue: "Kigali Convention Centre", city: "Kigali", address: "KG 2 Roundabout, Kimihurura",
    organizer: "Run Rwanda", image: img(I.sprint), streamId: "city-run-live",
    about: "5K, 10K and half marathon through the hills of Kigali.",
    lineup: ["5K", "10K", "Half marathon"],
    tiers: [t("5k", "5K", "Shirt · medal", 10000, 900), t("10k", "10K", "Shirt · medal", 15000, 700), t("hm", "Half", "Shirt · medal · timing", 25000, 300)],
  },
  {
    id: "volcanoes-hike", title: "Volcanoes Sunrise Hike", category: "outdoors",
    date: "2027-01-23T05:00:00+02:00", venue: "Volcanoes National Park", city: "Musanze", address: "Kinigi, Musanze",
    organizer: "Hike Rwanda", image: img(I.hikers),
    about: "A guided sunrise hike with transport from Kigali.",
    lineup: ["Guide", "Breakfast", "Transport"],
    tiers: [t("std", "Hike", "Guide · breakfast", 45000, 18), t("bus", "Hike + bus", "From Kigali", 65000, 6)],
  },
  {
    id: "indie-film-night", title: "Indie Film Night", category: "film",
    date: "2027-01-15T19:00:00+02:00", venue: "Century Cinema", city: "Kigali", address: "Kigali Heights, KG 7 Ave",
    organizer: "Nex Films", image: img(I.cinema),
    about: "Premiere screening of a new Rwandan feature, with a director Q&A.",
    lineup: ["Screening", "Director Q&A"],
    tiers: [t("std", "Standard", "Seat", 8000, 70), t("prem", "Premiere", "Seat · after-party", 20000, 12)],
  },
  {
    id: "design-week", title: "Kigali Design Week", category: "conferences",
    date: "2027-02-25T10:00:00+02:00", endDate: "2027-02-27T18:00:00+02:00",
    venue: "Kigali Cultural Village", city: "Kigali", address: "KG 1 Ave, Kigali", organizer: "Design Rwanda",
    image: img(I.expo), about: "Exhibitions, talks and studio tours across the city.",
    lineup: ["Exhibitions", "Talks", "Studio tours"],
    tiers: [t("day", "Day", "One day", 5000, 400), t("pass", "Pass", "All three days", 12000, 250)],
  },
  {
    id: "unplugged-sessions", title: "Unplugged Sessions", category: "concerts",
    date: "2027-01-30T19:00:00+02:00", venue: "Kigali Arena Club", city: "Kigali", address: "KG 11 Ave, Kigali",
    organizer: "Nex Live", image: img(I.guitar), about: "Acoustic sets, close up.",
    lineup: ["Chris Hat", "Alyn Sano", "Mike Kayihura"],
    tiers: [t("std", "Standard", "Standing", 10000, 160), t("seat", "Seated", "Reserved seat", 18000, 40)],
  },
  {
    id: "nye-kigali", title: "New Year's Countdown", category: "festivals",
    date: "2026-12-31T21:00:00+02:00", venue: "Kigali Convention Centre", city: "Kigali", address: "KG 2 Roundabout, Kimihurura",
    organizer: "Nex Live", image: img(I.party), streamId: "nye-kigali-2027",
    about: "Fireworks, DJs and the midnight countdown. Ring in 2027 together.",
    lineup: ["DJ Kivu", "Bwiza", "Kivu Sound", "Fireworks"],
    tiers: [t("ga", "General", "Open grounds", 20000, 38), t("vip", "VIP", "Terrace · drinks", 60000, 11)],
  },
  // ── past events: ended, replays on NexStream
  {
    id: "kigali-fiesta-2026", title: "Kigali Fiesta 2026", category: "concerts",
    date: "2026-12-20T18:00:00+02:00", venue: "Amahoro Stadium", city: "Kigali", address: "KG 17 Ave, Remera, Kigali",
    organizer: "Nex Live", image: img(I.stageLights), streamId: "kigali-fiesta-2026",
    about: "The year's biggest night.", lineup: ["The Ben", "Bruce Melodie", "Ariel Wayz"],
    tiers: [t("ga", "General", "Standing", 15000, 0)],
  },
  {
    id: "christmas-carols", title: "Christmas Carols", category: "concerts",
    date: "2026-12-23T18:00:00+02:00", venue: "BK Arena", city: "Kigali", address: "KG 17 Ave, Remera, Kigali",
    organizer: "Kigali Choir", image: img(I.whiteLights), streamId: "christmas-carols",
    about: "Ten thousand voices.", lineup: ["Kigali Choir", "Ambassadors of Christ"],
    tiers: [t("seat", "Seated", "Reserved seat", 10000, 0)],
  },
  {
    id: "police-kiyovu", title: "Police FC vs Kiyovu", category: "sports",
    date: "2026-12-13T15:00:00+02:00", venue: "Kigali Pelé Stadium", city: "Kigali", address: "KN 2 Ave, Nyamirambo",
    organizer: "Rwanda Premier League", image: img(I.pitchLine), streamId: "police-vs-kiyovu",
    about: "A late winner.", lineup: ["Police FC", "Kiyovu Sports"],
    tiers: [t("terr", "Terraces", "Open seating", 2000, 0)],
  },
  {
    id: "fintech-forum", title: "Africa Fintech Forum", category: "conferences",
    date: "2026-12-05T09:00:00+02:00", venue: "Kigali Convention Centre", city: "Kigali", address: "KG 2 Roundabout, Kimihurura",
    organizer: "Fintech Africa", image: img(I.confScreen), streamId: "fintech-forum-2026",
    about: "Payments across the continent.", lineup: ["12 speakers"],
    tiers: [t("day", "Day pass", "One day", 50000, 0)],
  },
  {
    id: "comedy-fest-2026", title: "Kigali Comedy Fest", category: "comedy",
    date: "2026-11-28T19:00:00+02:00", venue: "Camp Kigali", city: "Kigali", address: "KN 5 Rd, Kigali",
    organizer: "Stand-Up Kigali", image: img(I.vintageMic), streamId: "comedy-fest-2026",
    about: "The festival gala.", lineup: ["Fally Merci", "Babu Joe", "Michael Sengazi"],
    tiers: [t("std", "Standard", "Seated", 10000, 0)],
  },
  {
    id: "gisenyi-beach-fest", title: "Gisenyi Beach Festival", category: "festivals",
    date: "2026-11-14T15:00:00+02:00", venue: "Gisenyi Public Beach", city: "Rubavu", address: "Gisenyi Public Beach, Rubavu",
    organizer: "Kivu Events", image: img(I.confetti), streamId: "gisenyi-beach-fest",
    about: "A day on the lake.", lineup: ["Kivu Sound", "DJ Kivu"],
    tiers: [t("ga", "General", "Entry", 8000, 0)],
  },
];

export const categories: { slug: string; label: string }[] = [
  { slug: "all", label: "All" },
  { slug: "concerts", label: "Concerts" },
  { slug: "sports", label: "Sports" },
  { slug: "conferences", label: "Conferences" },
  { slug: "festivals", label: "Festivals" },
  { slug: "comedy", label: "Comedy" },
  { slug: "theatre", label: "Theatre" },
  { slug: "outdoors", label: "Outdoors" },
  { slug: "food", label: "Food" },
  { slug: "film", label: "Film" },
];

const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));

export const isEnded = (e: Event) => isPast(e.endDate ?? e.date);
/** Upcoming, soonest first. */
export const upcomingEvents = sorted.filter((e) => !isEnded(e));
/** Ended, most recent first. Those with streamId have a replay on NexStream. */
export const pastEvents = sorted.filter(isEnded).reverse();

export const byId = (id: string) => events.find((e) => e.id === id);
export const inCategory = (c: string) => (c === "all" ? upcomingEvents : upcomingEvents.filter((e) => e.category === c));
export const fromPrice = (e: Event) => Math.min(...e.tiers.map((x) => x.price));
export const ticketsLeft = (e: Event) => e.tiers.reduce((n, x) => n + x.left, 0);
export const fewLeft = (e: Event) => !isEnded(e) && ticketsLeft(e) < 50;

export const featuredEvent = byId("afrobeats-festival")!;
export const upNext = upcomingEvents.slice(0, 8);
export const free = upcomingEvents.filter((e) => fromPrice(e) === 0);
export const streamed = upcomingEvents.filter((e) => e.streamId);
export const replayable = pastEvents.filter((e) => e.streamId);

export function similar(e: Event, n = 8) {
  const same = upcomingEvents.filter((x) => x.id !== e.id && x.category === e.category);
  const rest = upcomingEvents.filter((x) => x.id !== e.id && x.category !== e.category);
  return [...same, ...rest].slice(0, n);
}
