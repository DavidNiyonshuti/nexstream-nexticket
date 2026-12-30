# Nexventures web: NexStream + NexTicket (front end)

One Next.js 16 app hosting both platforms:

| Path | What |
|---|---|
| `/` | Platform chooser |
| `/stream` | **NexStream** home: hero (landscape + portrait posters), Live now, Up next countdown, Upcoming, Top 10 most watched, Replays |
| `/stream/title/[id]` | Stream details by status: live (viewers), upcoming (countdown, remind, tickets), replay (views, chapters) |
| `/stream/watch/[id]` | Player + live chat (live), waiting room + pre-show chat (upcoming), chapters + more replays (replay) |
| `/stream/browse/[category]` | all · live · upcoming · replays · music · sports · talks · comedy · culture · festivals |
| `/stream/search` | `?q=&status=&topic=` |
| `/tickets` | **NexTicket** home: search, featured carousel with countdown, rails, "Watch the replay" |
| `/tickets/event/[id]` | Event details, countdown, seat map (venues with floor plans) or tier picker, ended state with replay link |
| `/tickets/checkout/[id]` | Tickets → Details → Payment (UI only) → QR tickets. `?tier=&qty=` or `?seats=` |
| `/tickets/browse/[category]` | upcoming by category, plus `past` |
| `/tickets/search` | `?q=&cat=&city=&when=&free=&sort=` |
| `/stream/login`, `/tickets/login` | Sign in / create account |

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # prerenders every title, event and category page
```

## Where things live

- `src/lib/stream-data.ts`, `src/lib/tickets-data.ts`: sample catalogue (relative to `CATALOGUE_NOW` in `src/lib/time.ts`).
- `src/lib/venues.ts`: floor plans (BK Arena, Amahoro Stadium, Ishyo Arts Centre, Century Cinema) mapped to each event's tiers.
- `src/components/Countdown.tsx`: shared ticking countdown (blocks / inline / pill). Swap for an API later; `eventId` / `streamId` link the two platforms.
- `src/components/Splash.tsx`: the logo-animation intro. It plays when the app opens or reloads, not on in-app navigation. Click to skip; shortened for reduced motion.
- `src/components/PlatformJump.tsx`: the cross-platform pill.
- `src/app/globals.css`: brand tokens (`ns-*`, `nt-*`) from `../brand-guide/tokens.css`. Flat colours only: no gradients.
- `public/brand/`: logos and animated SVGs from `../logos`.

Imagery is hotlinked from Unsplash (free licence) for prototyping. Replace it with your own CDN before launch.
Auth, checkout and dashboards are UI only for now; forms validate and redirect.
