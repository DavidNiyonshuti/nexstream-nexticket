import { img } from "./img";

/** NexStream streams live events only: live now, scheduled (upcoming), and replays. */
export type Status = "live" | "upcoming" | "replay";
export type Category = "music" | "sports" | "talks" | "comedy" | "culture" | "festivals";

export type Stream = {
  id: string;
  title: string;
  status: Status;
  category: Category;
  startsAt: string;        // ISO, Kigali time
  duration?: string;       // replays: "2h 14m"
  tagline: string;         // one short line
  about: string;
  image: string;           // landscape 16:9
  poster?: string;         // portrait 2:3 (hero + poster cards use it when present)
  focus?: string;
  featuring: string[];
  venue: string;
  city: string;
  views: number;           // total views (live: incl. current viewers)
  watching?: number;       // live: concurrent viewers
  eventId?: string;        // matching event on NexTicket
  featured?: boolean;      // eligible for the hero
  chapters?: { at: string; title: string }[];
};

const P = (id: string) => img(id);

const I = {
  arena: "1504450758481-7338eba7524a",
  bballCourt: "1519861531473-9200262188bf",
  bballNet: "1546519638-68e109498ffc",
  hoop: "1515523110800-9415d13b84a8",
  jazzClub: "1514320291840-2e0a9bf2a9ae",
  piano: "1470019693664-1d202d2c0907",
  panel: "1561489396-888724a1543d",
  laptop: "1541178735493-479c1a27ed24",
  cycling: "1517649763962-0c623066013b",
  party: "1527529482837-4698179dc6ce",
  balloons: "1530103862676-de8c9debad1d",
  lasers: "1514525253161-7a46d19cd819",
  festBlue: "1563841930606-67e2bce48b78",
  mic: "1475721027785-f74eccf877e2",
  sax: "1415201364774-f6f0bb35f28f",
  guitarRoom: "1511379938547-c1f69419868d",
  football: "1574629810360-7efbbe195018",
  pitch: "1543351611-58f69d7c1781",
  curtain: "1503095396549-807759245b35",
  keynote: "1540575467063-178a50c2df87",
  stageTalk: "1587825140708-dfaf72ae4b04",
  sprint: "1461896836934-ffe607ba8211",
  dj: "1470225620780-dba8ba36b745",
  darkClub: "1574391884720-bbc3740c59d1",
  rock: "1460723237483-7a6dc9d0b212",
  stageLights: "1470229722913-7c0e2dbbafd3",
  whiteLights: "1522158637959-30385a09e0da",
  pitchLine: "1459865264687-595d652de67e",
  confScreen: "1505373877841-8d25f7d46678",
  vintageMic: "1511671782779-c97d3d27a1d4",
  confetti: "1533174072545-7a4b6ad7a6c3",
  singer: "1493225457124-a3eb161ffa5f",
  art: "1531243269054-5ebf6f34081e",
  pinkClub: "1566737236500-c8ac43014a67",
};

const musicChapters = [
  { at: "0:00", title: "Doors & warm-up" }, { at: "18:40", title: "Opening act" },
  { at: "52:10", title: "Headline set" }, { at: "1:48:30", title: "Encore" },
];
const sportChapters = [
  { at: "0:00", title: "Pre-match" }, { at: "12:05", title: "First half" },
  { at: "1:02:30", title: "Second half" }, { at: "1:51:00", title: "Highlights" },
];
const talkChapters = [
  { at: "0:00", title: "Welcome" }, { at: "9:20", title: "Keynote" },
  { at: "48:15", title: "Panel" }, { at: "1:21:40", title: "Q&A" },
];

export const streams: Stream[] = [
  // ───────────────────────────── live now
  {
    id: "patriots-vs-reg", title: "Patriots vs REG", status: "live", category: "sports",
    startsAt: "2026-12-30T19:00:00+02:00", tagline: "Kigali's basketball derby, courtside.",
    about: "Rwanda Basketball League, live from BK Arena with multi-angle replays.",
    image: P(I.arena), poster: P(I.bballCourt), featuring: ["Patriots BBC", "REG BBC"],
    venue: "BK Arena", city: "Kigali", views: 48200, watching: 18400, featured: true,
  },
  {
    id: "late-session-jazz", title: "Late Session", status: "live", category: "music",
    startsAt: "2026-12-30T19:30:00+02:00", tagline: "Live from the jazz club, every Wednesday.",
    about: "An intimate weekly jazz set from Kigali's favourite basement club.",
    image: P(I.jazzClub), poster: P(I.piano), featuring: ["Kigali Jazz Collective"],
    venue: "Blue Room", city: "Kigali", views: 9100, watching: 3200,
  },
  {
    id: "ai-builders-panel", title: "AI in Africa: Builders Panel", status: "live", category: "talks",
    startsAt: "2026-12-30T18:00:00+02:00", tagline: "Founders on what they're shipping next.",
    about: "Five founders, one hour, no slides.",
    image: P(I.panel), poster: P(I.laptop), featuring: ["Kigali Founders"],
    venue: "Norrsken House", city: "Kigali", views: 15300, watching: 6900,
  },
  {
    id: "kigali-criterium", title: "Kigali Criterium", status: "live", category: "sports",
    startsAt: "2026-12-30T16:00:00+02:00", tagline: "Eighty laps. One hill.",
    about: "The year-end cycling criterium through central Kigali.",
    image: P(I.cycling), featuring: ["Rwanda Cycling Federation"],
    venue: "Kigali city centre", city: "Kigali", views: 22800, watching: 5100,
  },

  // ───────────────────────────── upcoming (countdowns)
  {
    id: "nye-kigali-2027", title: "New Year's Countdown", status: "upcoming", category: "festivals",
    startsAt: "2026-12-31T21:00:00+02:00", tagline: "Ring in 2027 with Kigali.",
    about: "Fireworks, DJs and the midnight countdown, live from the Convention Centre.",
    image: P(I.party), poster: P(I.balloons), featuring: ["DJ Kivu", "Bwiza", "Kivu Sound"],
    venue: "Kigali Convention Centre", city: "Kigali", views: 0, eventId: "nye-kigali", featured: true,
  },
  {
    id: "afrobeats-live-kigali", title: "Afrobeats Festival 2027", status: "upcoming", category: "music",
    startsAt: "2027-01-16T18:00:00+02:00", tagline: "Front row, from anywhere.",
    about: "The festival's main stage, streamed in 4K from Amahoro Stadium.",
    image: P(I.lasers), poster: P(I.festBlue), featuring: ["The Ben", "Bwiza", "Kivu Sound"],
    venue: "Amahoro Stadium", city: "Kigali", views: 0, eventId: "afrobeats-festival", featured: true,
  },
  {
    id: "stand-up-kigali", title: "Comedy Night", status: "upcoming", category: "comedy",
    startsAt: "2027-01-22T20:00:00+02:00", tagline: "Nobody is safe.",
    about: "Five comics, one mic, no mercy.",
    image: P(I.mic), featuring: ["Fally Merci", "Babu Joe", "Clapton Kibonge"],
    venue: "Camp Kigali", city: "Kigali", views: 0, eventId: "comedy-night",
  },
  {
    id: "jazz-junction-live", title: "Kigali Jazz Junction", status: "upcoming", category: "music",
    startsAt: "2027-01-29T19:30:00+02:00", tagline: "Late sets. Low lights.",
    about: "The full Jazz Junction evening, streamed from the Serena.",
    image: P(I.sax), poster: P(I.piano), featuring: ["Kigali Jazz Collective", "Mimi Sax"],
    venue: "Kigali Serena Hotel", city: "Kigali", views: 0, eventId: "kigali-jazz-junction",
  },
  {
    id: "derby-day", title: "APR vs Rayon Sports", status: "upcoming", category: "sports",
    startsAt: "2027-02-07T15:00:00+02:00", tagline: "The city splits in two.",
    about: "Rwanda's biggest rivalry, live with every angle and instant replays.",
    image: P(I.football), poster: P(I.pitch), focus: "70% 50%", featuring: ["APR FC", "Rayon Sports"],
    venue: "Amahoro Stadium", city: "Kigali", views: 0, eventId: "kigali-derby", featured: true,
  },
  {
    id: "red-curtain-live", title: "Red Curtain", status: "upcoming", category: "culture",
    startsAt: "2027-02-12T19:00:00+02:00", tagline: "Opening night, live.",
    about: "The opening performance, streamed from Ishyo Arts Centre.",
    image: P(I.curtain), featuring: ["Ishyo Theatre"],
    venue: "Ishyo Arts Centre", city: "Kigali", views: 0, eventId: "red-curtain-play",
  },
  {
    id: "tech-summit-keynotes", title: "Tech Summit Africa", status: "upcoming", category: "talks",
    startsAt: "2027-02-18T09:00:00+02:00", tagline: "The future, live from Kigali.",
    about: "Every keynote from Tech Summit Africa, streamed live from the Convention Centre.",
    image: P(I.keynote), poster: P(I.stageTalk), featuring: ["40+ speakers"],
    venue: "Kigali Convention Centre", city: "Kigali", views: 0, eventId: "tech-summit-africa",
  },
  {
    id: "city-run-live", title: "Kigali City Run", status: "upcoming", category: "sports",
    startsAt: "2027-02-28T06:30:00+02:00", tagline: "Ten thousand runners. Every hill.",
    about: "Follow the leaders and the finish line, live.",
    image: P(I.sprint), featuring: ["Run Rwanda"],
    venue: "Kigali Convention Centre", city: "Kigali", views: 0, eventId: "kigali-marathon",
  },
  {
    id: "frequency-live", title: "Frequency Open Air", status: "upcoming", category: "festivals",
    startsAt: "2027-03-06T16:00:00+02:00", tagline: "Sunset to sunrise on Lake Kivu.",
    about: "The main stage, all night.",
    image: P(I.dj), poster: P(I.darkClub), featuring: ["DJ Kivu", "Selecta Amani"],
    venue: "Lake Kivu Beach", city: "Rubavu", views: 0, eventId: "frequency-open-air",
  },
  {
    id: "wildfire-live", title: "Wildfire World Tour", status: "upcoming", category: "music",
    startsAt: "2027-03-13T20:00:00+02:00", tagline: "Louder than ever.",
    about: "Wildfire's arena show, live from BK Arena.",
    image: P(I.rock), focus: "40% 40%", featuring: ["Wildfire"],
    venue: "BK Arena", city: "Kigali", views: 0, eventId: "wildfire-world-tour",
  },

  // ───────────────────────────── replays (past events)
  {
    id: "kigali-fiesta-2026", title: "Kigali Fiesta 2026", status: "replay", category: "music",
    startsAt: "2026-12-20T18:00:00+02:00", duration: "3h 05m", tagline: "The year's biggest night, again.",
    about: "The full Kigali Fiesta show, every set.",
    image: P(I.stageLights), featuring: ["The Ben", "Bruce Melodie", "Ariel Wayz"],
    venue: "Amahoro Stadium", city: "Kigali", views: 412000, eventId: "kigali-fiesta-2026", chapters: musicChapters,
  },
  {
    id: "basketball-final-2026", title: "League Final 2026", status: "replay", category: "sports",
    startsAt: "2026-11-21T18:00:00+02:00", duration: "2h 10m", tagline: "Game seven. Overtime.",
    about: "The championship decider, start to finish.",
    image: P(I.hoop), poster: P(I.bballNet), featuring: ["Patriots BBC", "APR BBC"],
    venue: "BK Arena", city: "Kigali", views: 389000, chapters: sportChapters,
  },
  {
    id: "gisenyi-beach-fest", title: "Gisenyi Beach Festival", status: "replay", category: "festivals",
    startsAt: "2026-11-14T15:00:00+02:00", duration: "4h 20m", tagline: "A day on the lake.",
    about: "Every main-stage set from the beach.",
    image: P(I.confetti), featuring: ["Kivu Sound", "DJ Kivu"],
    venue: "Gisenyi Public Beach", city: "Rubavu", views: 351000, eventId: "gisenyi-beach-fest", chapters: musicChapters,
  },
  {
    id: "police-vs-kiyovu", title: "Police FC vs Kiyovu", status: "replay", category: "sports",
    startsAt: "2026-12-13T15:00:00+02:00", duration: "1h 58m", tagline: "A late winner.",
    about: "The full match and post-game interviews.",
    image: P(I.pitchLine), featuring: ["Police FC", "Kiyovu Sports"],
    venue: "Kigali Pelé Stadium", city: "Kigali", views: 298000, eventId: "police-kiyovu", chapters: sportChapters,
  },
  {
    id: "comedy-fest-2026", title: "Kigali Comedy Fest", status: "replay", category: "comedy",
    startsAt: "2026-11-28T19:00:00+02:00", duration: "2h 30m", tagline: "Two hours. Zero mercy.",
    about: "The full festival gala.",
    image: P(I.vintageMic), featuring: ["Fally Merci", "Babu Joe", "Michael Sengazi"],
    venue: "Camp Kigali", city: "Kigali", views: 233000, eventId: "comedy-fest-2026", chapters: talkChapters,
  },
  {
    id: "christmas-carols", title: "Christmas Carols", status: "replay", category: "culture",
    startsAt: "2026-12-23T18:00:00+02:00", duration: "1h 50m", tagline: "Ten thousand voices.",
    about: "The carols concert at BK Arena.",
    image: P(I.whiteLights), featuring: ["Kigali Choir", "Ambassadors of Christ"],
    venue: "BK Arena", city: "Kigali", views: 186000, eventId: "christmas-carols", chapters: musicChapters,
  },
  {
    id: "unplugged-mike-kayihura", title: "Unplugged: Mike Kayihura", status: "replay", category: "music",
    startsAt: "2026-12-18T19:00:00+02:00", duration: "1h 12m", tagline: "Just a guitar and a room.",
    about: "An acoustic set recorded live.",
    image: P(I.singer), poster: P(I.guitarRoom), featuring: ["Mike Kayihura"],
    venue: "Kigali Arena Club", city: "Kigali", views: 127000, chapters: musicChapters,
  },
  {
    id: "fintech-forum-2026", title: "Africa Fintech Forum", status: "replay", category: "talks",
    startsAt: "2026-12-05T09:00:00+02:00", duration: "1h 45m", tagline: "Money moves.",
    about: "Keynotes and panels on payments across the continent.",
    image: P(I.confScreen), featuring: ["12 speakers"],
    venue: "Kigali Convention Centre", city: "Kigali", views: 74000, eventId: "fintech-forum", chapters: talkChapters,
  },
  {
    id: "art-week-opening", title: "Kigali Art Week: Opening", status: "replay", category: "culture",
    startsAt: "2026-10-30T18:00:00+02:00", duration: "58m", tagline: "Inside the studios.",
    about: "Opening night walkthrough with the artists.",
    image: P(I.art), featuring: ["Inema Arts Center"],
    venue: "Inema Arts Center", city: "Kigali", views: 41000, chapters: talkChapters,
  },
];

export const categories: { slug: string; label: string; match: (s: Stream) => boolean }[] = [
  { slug: "all", label: "All", match: () => true },
  { slug: "live", label: "Live now", match: (s) => s.status === "live" },
  { slug: "upcoming", label: "Upcoming", match: (s) => s.status === "upcoming" },
  { slug: "replays", label: "Replays", match: (s) => s.status === "replay" },
  { slug: "music", label: "Music", match: (s) => s.category === "music" },
  { slug: "sports", label: "Sports", match: (s) => s.category === "sports" },
  { slug: "talks", label: "Talks", match: (s) => s.category === "talks" },
  { slug: "comedy", label: "Comedy", match: (s) => s.category === "comedy" },
  { slug: "culture", label: "Culture", match: (s) => s.category === "culture" },
  { slug: "festivals", label: "Festivals", match: (s) => s.category === "festivals" },
];

export const byId = (id: string) => streams.find((s) => s.id === id);
export const liveNow = streams.filter((s) => s.status === "live").sort((a, b) => (b.watching ?? 0) - (a.watching ?? 0));
export const upcoming = streams.filter((s) => s.status === "upcoming").sort((a, b) => a.startsAt.localeCompare(b.startsAt));
export const replays = streams.filter((s) => s.status === "replay").sort((a, b) => b.startsAt.localeCompare(a.startsAt));
export const featured = streams.filter((s) => s.featured);
/** Top 10: most-viewed streams that have aired (live + replays), by total views. */
export const top10 = streams.filter((s) => s.status !== "upcoming").sort((a, b) => b.views - a.views).slice(0, 10);
export const inCategory = (c: Stream["category"]) => streams.filter((s) => s.category === c);

export function similar(s: Stream, n = 8) {
  const same = streams.filter((x) => x.id !== s.id && x.category === s.category);
  const rest = streams.filter((x) => x.id !== s.id && x.category !== s.category);
  return [...same, ...rest].slice(0, n);
}

export const statusLabel = (s: Stream) => (s.status === "live" ? "Live" : s.status === "upcoming" ? "Upcoming" : "Replay");
export const categoryLabel = (c: Category) => categories.find((x) => x.slug === c)!.label;
