import { img } from "./img";

/** Portrait (2:3) poster art for events that have it. The hero uses these when present. */
export const posters: Record<string, string> = {
  "nye-kigali": img("1530103862676-de8c9debad1d"),
  "afrobeats-festival": img("1563841930606-67e2bce48b78"),
  "kigali-derby": img("1543351611-58f69d7c1781"),
  "tech-summit-africa": img("1587825140708-dfaf72ae4b04"),
  "kigali-jazz-junction": img("1470019693664-1d202d2c0907"),
  "unplugged-sessions": img("1511379938547-c1f69419868d"),
  "frequency-open-air": img("1574391884720-bbc3740c59d1"),
  "wildfire-world-tour": img("1566737236500-c8ac43014a67"),
};

/** Events rotated in the NexTicket home hero, soonest first. */
export const heroEventIds = ["nye-kigali", "afrobeats-festival", "kigali-derby", "tech-summit-africa"];
