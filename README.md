# time

See the same moment in every city, and which of them are still in working hours. Drag the ruler to plan a call instead of doing the arithmetic in your head.

Live: https://time.saiff.cyou

## What it does

- A reference time in UTC with a −12 → +12 hour shift, so you can plan tomorrow's call, not only now.
- One row per city: local clock, day offset, and a 24-cell strip of that city's day with 09–18 highlighted.
- A live count of how many cities are inside working hours, plus the best UTC hour for the group.
- 35 cities, added and removed as you like, remembered in `localStorage`.
- English by default with a full Arabic RTL interface, dark by default with a light theme, installable PWA that works offline.

Every value comes from `Intl.DateTimeFormat` with the city's IANA zone, so daylight saving is handled by the browser, not by a table that goes stale.

## Design plan

- **Type**: IBM Plex Mono for everything, including the clocks, because a timezone tool should read like an instrument. Arabic switches to IBM Plex Sans Arabic.
- **Palette**: canvas `#101312`, surface `#171B18`, raised `#1E2420`, ink `#E8EDE6`, muted `#8C9A8F`, amber `#FFB020`, mint `#6FE3A6`. Light theme: `#F2F4EF` / `#FFFFFF` / `#101312` / `#0F7A52` / `#A96B00`.
- **Order**: statement, then the instrument (reference time + shift), then the count of who is at work, then the city rows, then the city picker.
- **The moment**: the amber cell that marks each city's current hour and breathes slowly, so your eye finds "now" in every row without reading a single number.

Motion is GSAP: rows enter with a small stagger, the current-hour cells breathe on a 1.6s sine yoyo, and everything sits inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` so it stops for anyone who asked for less movement.

## Stack

Vite, React, TypeScript, Tailwind CSS and GSAP. Static output on Cloudflare Pages, no backend, no tracking.

## Run it

```bash
npm install
npm run dev
```

```bash
npm run build
npm run preview
```

Deploy (Cloudflare Pages project `time`):

```bash
npx wrangler pages deploy dist --project-name=time
```
