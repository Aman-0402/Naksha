# Agent.md

Sample website for an interior design studio, "Naksha", Bokaro Steel City. An invented business, built to show clients.

- **Live:** https://aman-0402.github.io/Naksha/
- **Stack:** React 19, TypeScript, Vite 8, three.js (no framework), lucide-react, plain CSS in `src/index.css`. No Tailwind.

## Rules

- **Commit and push to `origin/main` after every change**, without waiting to be asked.
- **No co-author.** No `Co-Authored-By` line or any other co-author or tool attribution in commits.
- Add an entry to "Progress" below with every change.
- Keep `noindex`. No real business's name, prices or photos, no invented reviews. No online payment.
- This repository is public: no lead data, no secrets.
- Respect `prefers-reduced-motion`. No sideways scroll from 320px to 2560px. Content width 1450px (`.wrap`). Phones matter most: check every change at 390px.
- Phones show a picture first and load 3D only after the visitor changes something or asks for it.

## Commands

`npm run dev` (port 5192), `npm test`, `npm run check`, `npm run build`. A push to `main` deploys through `.github/workflows/pages.yml`.

## Map

| File | What |
|---|---|
| `src/site.ts` | All content: place, rooms, colours, floors, finishes, price levels, extras, flat sizes, ready looks and their mood |
| `src/logic.js` | Estimate, weeks, whole-flat price, style match, WhatsApp messages, address parsing (tests in `test/`) |
| `src/room/build.ts` | The three rooms and the bare shell, from simple shapes |
| `src/room/view.ts` | Renderer, camera, drag to turn, day to evening light, snapshot for saved designs; draws only while something moves |
| `src/room/swatch.ts` | Floor textures for the 3D floor; `stills.ts` saves them as the sample chip pictures |
| `src/room/stills.ts` | Dev only: re-renders `public/photos/` |
| `src/RoomStage.tsx` | Picture or live 3D |
| `src/Header.tsx` | Top bar; below 900px the pages sit in a panel behind one button |
| `src/Home.tsx`, `Designer.tsx`, `Pages.tsx` | Home; designer; gallery, about, contact |
| `src/StyleFinder.tsx`, `FlatPrice.tsx` | On Home: four questions to a ready look; rough price of a 1, 2 or 3 BHK |
| `src/Saved.tsx` | Up to three saved designs on the designer, kept in `localStorage` |
| `src/room/film.ts` | Dev only: the opening film (plan drawn, walls rise, rollers paint, furniture drops, lamp on), saved frame by frame into `public/intro.mp4` |
| `src/Intro.tsx` | Plays the film once per visit; a drawn floor plan if it cannot play; `?intro` replays it. The live 3D waits until it closes |

Each page is its own HTML file (`data-page` picks what to show). After changing a room, a colour or a look, re-render the pictures (see `stills.ts`).

To remake the film: in the dev server call `const f = await mountFilm(720, 2)` from `src/room/film.ts`, save `f.frame(i / 30)` for each frame up to `LENGTH`, then encode with ffmpeg as H.264 (`-crf 26 -x264-params aq-mode=3:aq-strength=1.2 -pix_fmt yuv420p -movflags +faststart -an`, BT.709). Its last frame should match the room on the home page.

## Progress

- 2026-12-22: added a day and evening light switch on the 3D room, a style finder, a whole-flat price and saved designs to compare.
- 2026-12-22: new opening: a film of the room being planned, built, painted and furnished in 3D (replaces the line drawing, which now only stands in).
- 2026-12-21: phone layout: menu button with a full page panel; on the designer the room stays in view and the price and send button sit at the foot; content width 1450px.
- 2026-12-21: first version: home, designer, gallery, about, contact; 3D living room, bedroom and kitchen.
