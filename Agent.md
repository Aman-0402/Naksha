# Agent.md

Sample website for an interior design studio, "Naksha", Bokaro Steel City. An invented business, built to show clients.

- **Live:** https://aman-0402.github.io/Naksha/
- **Stack:** React 19, TypeScript, Vite 8, three.js (no framework), lucide-react, plain CSS in `src/index.css`. No Tailwind.

## Rules

- **Commit and push to `origin/main` after every change**, without waiting to be asked.
- **No co-author.** No `Co-Authored-By` line or any other co-author or tool attribution in commits.
- Add an entry to "Progress" below with every change.
- Keep `noindex`. No real business's name, prices or photos (CC0 stand-in photos with credits in `PHOTOS.md` are fine), no invented reviews. No online payment.
- This repository is public: no lead data, no secrets.
- Respect `prefers-reduced-motion`. No sideways scroll from 320px to 2560px. Content width 1450px (`.wrap`). Phones matter most: check every change at 390px.
- Phones show a picture first and load 3D only after the visitor changes something or asks for it.
- The footer ends with the domain line: "On a real site you buy your own domain, in your own name and with your own ID, for the years you choose. The domain, its renewals and any legal matter about it are yours, not ours." (same meaning as `DOMAIN_NOTE` in the freelancer repo's `src/content/packages.ts`; owner's words, 2026-12-31). Keep it in the footer of every page and in any new demo built from this one.

## Commands

`npm run dev` (port 5192), `npm test`, `npm run check`, `npm run build`. A push to `main` deploys through `.github/workflows/pages.yml`.

## Map

| File | What |
|---|---|
| `src/site.ts` | All content: place, stand-in photos (`REAL`), rooms, colours, floors, finishes, price levels, extras, flat sizes, ready looks and their mood |
| `src/logic.js` | Estimate, weeks, whole-flat price, style match, WhatsApp messages, address parsing (tests in `test/`) |
| `src/room/build.ts` | The three rooms and the bare shell, from simple shapes |
| `src/room/view.ts` | Renderer, camera, drag to turn, day to evening light, snapshot for saved designs; draws only while something moves |
| `src/room/swatch.ts` | Floor textures for the 3D floor; `stills.ts` saves them as the sample chip pictures |
| `src/room/stills.ts` | Dev only: re-renders `public/photos/` |
| `src/RoomStage.tsx` | Picture or live 3D |
| `src/Header.tsx` | Top bar; below 900px the pages sit in a panel behind one button |
| `src/Home.tsx`, `Designer.tsx`, `Pages.tsx` | Home (facts strip, "Rooms like these" photo grid, designer, before/after, style finder, rooms, prices, flat price); designer; gallery (photos for ideas + 3D looks), about, contact |
| `src/StyleFinder.tsx`, `FlatPrice.tsx` | On Home: four questions to a ready look; rough price of a 1, 2 or 3 BHK |
| `src/Saved.tsx` | Up to three saved designs on the designer, kept in `localStorage` |
| `src/Intro.tsx` | Opening screen, once per visit (`?intro` replays it, skipped with reduced motion): a small isometric room drawn live in SVG from a time value, planned, built, painted and furnished in 5 s, with four words and a progress line. Nothing is downloaded. The live 3D waits until it closes |

Each page is its own HTML file (`data-page` picks what to show). After changing a room, a colour or a look, re-render the pictures (see `stills.ts`).

## Progress

- 2026-12-22: a CC0 bedroom photo added (the only usable one found; the Wikimedia search and Openverse were rate-limited), so the bedroom card and the photo grids now lead with a photo too.
- 2026-12-22: `recover.ts` (a build plugin) adds `recover.js` to every page: if a script or stylesheet of the site 404s after a deploy (old cached HTML), the page reloads once by itself instead of staying blank.
- 2026-12-22: redesign: bigger type, pill buttons, a facts strip, a photo grid of real rooms on Home and Gallery, room cards led by a photo with the 3D look as an inset.
- 2026-12-22: new opening animation: a room drawn live in SVG (plan, floor, walls, paint, furniture, lamp) replaces the video, so it starts at once and nothing is downloaded.
- 2026-12-22: added a day and evening light switch on the 3D room, a style finder, a whole-flat price and saved designs to compare.
- 2026-12-22: new opening: a film of the room being planned, built, painted and furnished in 3D (replaces the line drawing, which now only stands in).
- 2026-12-21: phone layout: menu button with a full page panel; on the designer the room stays in view and the price and send button sit at the foot; content width 1450px.
- 2026-12-21: first version: home, designer, gallery, about, contact; 3D living room, bedroom and kitchen.

## Copyright header

Every source file starts with the copyright notice from LICENSE (`/*! ... */` in ts, tsx, js, mjs and css; an HTML comment in html). Put the same notice at the top of every new file and never remove it. Keep `LICENSE`, the README section and the package.json author and license fields.
