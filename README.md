# ثلجتي | Snow Me

Seasonal, share-first browser game by SPACE EYE. Build a snowman, trim a tree, put both in one scene, print a 1080×1920 Story. No account, no install.

## Run

```bash
npm ci
npm run build && npm start      # http://localhost:8787 (site + rooms, one service)
npm run dev                     # Vite on :5173, run `npm run dev:server` beside it for rooms
npm test                        # unit: schema, rooms authority, catalogue, geometry
node tests/e2e.mjs http://localhost:8787/ all   # Playwright on real Chrome; start the server with TEST_FAST=1
node tools/bake.mjs             # repaint backdrops after editing src/art/bg.ts
node tools/brand.mjs            # og.jpg and icons
```

## How it is put together

| Part | Where |
| --- | --- |
| Catalogue ids, scene schema, validation (shared by browser and server) | `shared/` |
| Painter and all art (original SVG, code-drawn) | `src/art/` |
| Scene → layers, PNG card, share | `src/art/scene.ts`, `src/export.ts`, `src/text.ts` |
| Studio, stage, crop, size slider | `src/ui/` |
| Rooms client / authority | `src/net.ts` / `server/rooms.ts` |

- **Renderer: SVG + Canvas, not Konva.** Layers are DOM elements moved with CSS transforms (compositor only), and the PNG is painted from the same scene JSON. No canvas library ships to the phone.
- **Words** are painted by one function in the preview and the PNG, so Arabic shaping, bidi and line breaks cannot differ.
- **Photos** stay in `localStorage`. They are never sent anywhere, and rooms reject them.

## Rooms

Private, 2–6 people, 8-character code from a 31-letter alphabet, joins rate-limited per IP. Each member holds a 144-bit seat key. The server validates every value against the shared schema, keeps per-item revisions (a stale move is refused and the client snaps to the current state) and answers repeated operation ids without applying them twice. Host role moves on after 20 s away. Rooms live **in memory**: 2 idle hours, 8 hours at most, and a server restart ends them.

## Environment

| Variable | Used by | Meaning |
| --- | --- | --- |
| `VITE_ROOMS_URL` | build | Rooms origin; empty = same origin |
| `VITE_SITE_URL` | build | Absolute URL for the share image |
| `ALLOWED_ORIGINS` | server | Comma-separated site origins allowed to open sockets |
| `PORT`, `DIST_DIR`, `ROOM_IDLE_S`, `HOST_AWAY_S`, `MEMBER_AWAY_S` | server | Optional |

Health: `GET /healthz`. Fonts: Marhey, Rakkas, Aref Ruqaa, Lalezar, Lemonada (SIL OFL, self-hosted via Fontsource).
