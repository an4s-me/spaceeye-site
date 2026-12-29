# ثلجتي | Snow Me

Seasonal, share-first browser game by SPACE EYE. Build a snowman, trim a tree, put both in one scene, print a 1080×1920 Story. No account, no install.

## Run

```bash
npm ci
npm run build && npm start      # http://localhost:8787 (site + rooms, one service)
npm run dev                     # Vite on :5173, run `npm run dev:server` beside it for rooms
npm test                        # unit: schema, rooms authority, catalogue, geometry
node tests/e2e.mjs                              # solo, in a real Chrome; needs a server on :8787 with TEST_FAST=1 (ONLY=1,2,3,3b,3c,4,5 runs parts)
node tests/rooms-e2e.mjs                        # rooms with up to six real browser contexts, reconnects, a server kill
node tests/war-e2e.mjs                          # a six-player round over slow lines, one line cut and restored
node tools/bake.mjs             # repaint backdrops after editing src/art/bg.ts
node tools/brand.mjs            # og.jpg and icons
```

## How it is put together

| Part | Where |
| --- | --- |
| Catalogue ids, scene schema, protocol (shared by browser and server) | `shared/` |
| 2D art: tree, ornaments, backdrops, flat snowman | `src/art/` (fir boughs painted with ChatGPT, cut by `tools/fir`) |
| 3D snowman (three.js, separate chunk) | `src/three/` |
| Scene to layers, PNG card, share | `src/art/scene.ts`, `src/export.ts`, `src/text.ts` |
| Studio, stage, layers, photo cut-out, rooms | `src/ui/`, `src/cut.ts` |
| Rooms client / authority | `src/net.ts` / `server/rooms.ts` |
| Snow war: rules, town map / renderer, screen, sounds | `shared/war.ts`, `shared/city.ts` / `src/war/` |

- **One scene, two renderers.** The stage is DOM and SVG moved with CSS transforms; the snowman is a real 3D model drawn by one shared WebGL context and copied into the scene and the card. Without WebGL the flat drawing takes over everywhere except the town.
- **Depth.** Pinned things carry an angle on the tree or the body; that decides front or back. The order in `scene.items` only sorts neighbours on the same side, and that is what the layer list changes.
- **Words** are painted by one function in the preview and the PNG, so Arabic shaping, bidi and line breaks cannot differ.
- **Photos** stay in `localStorage` and are never sent; rooms reject them. Cut-out runs on the device: a flood fill for plain backdrops, MediaPipe Selfie Segmentation (`public/seg`, Apache-2.0, loaded only when asked) for people.

## Rooms

Private, 2–6 people, 8-character code from a 31-letter alphabet, joins rate-limited per IP. A seat belongs to a browser tab and is held by a 144-bit key the server stores hashed. Every value is validated against the shared schema; a stale move is refused; repeated operation ids are not applied twice. The host role moves on after 20 s away. Rooms live in memory (2 idle hours, 8 at most); members keep a copy sealed with `ROOM_SECRET`, so a restarted server gets the room back from whoever reconnects first. Photos and a running round are not part of that copy.

## Snow war

The server runs the only match (30 steps a second). Phones send wishes: a direction and throw angles. Positions, hits, pickups and the result come back in small pictures (about 15 a second). Your own snowman moves at once with the same `walk` function and is corrected softly; the others are shown 110 ms late and interpolated. The clock starts when every screen has drawn the town, or after 9 s; the camera opens on the sleeping city and comes down to each player meanwhile. There are no computer players. `shared/city.ts` is both the collision map and the plan the town is drawn from.

**Toys and hearts.** `ARM` in `shared/war.ts` holds the four toys (pistol, bazooka, baby launcher, flamethrower): shots, speed, reach, energy taken. They lie about the town and are carried until empty; a plain snowball can always be asked for. A snowman left alone for five seconds gets three energy a second back, and a heart gives 35. Every loss of energy goes through one function, so points always equal the energy taken plus 15 for each melted snowman. The models are made in Blender by `tools/arms/models.py`; `node tools/arms/bake.mjs icons` writes `public/town/arms.bin` and the button pictures. `tests/arms-e2e.mjs` plays with fingers, mouse, keys and a pretend gamepad.

**How the town is lit.** `src/war/plan.ts` places every house, stall, palm and lamp. `node tools/town/bake.mjs` builds the same town, traces moonlight, sky and 618 lights with a small ray tracer (`tools/town/rt.c`) and writes `public/town`: two pictures for the ground, and one light value per vertex for everything standing on it. **Run it after any change to `plan.ts`, `model.ts` or `city.ts`** (about two minutes; needs gcc and Pillow). If the file no longer matches the model, the town falls back to a plainer light by itself. On screen there are no live lights or shadow maps. `src/war/life.ts` holds what moves without touching the match: snow, footprints, pigeons, paper lanterns, fireworks. `node tools/three/film.mjs` films a scripted round for looking at the pictures; only that tool moves snowmen by itself.

**How much is drawn.** `src/war/quality.ts`: Auto, Low, Medium, High (saved on the device; Auto steps down by itself when frames come late). `?tier=0|1|2` forces a level, `?fx=-relief,-env` or `?fx=+shadow` switches single effects. None of it touches the match. `public/town/surf.webp` (snow height, roughness, moon reach) is written by the same bake.

**What walking leaves.** `World.wake` lays a groove as wide as the snowman's base, powder from the back edge, a fan on a sharp turn or stop and scratches on ice. `src/war/snow.ts` keeps the groove in one picture of the town for about 25 seconds; Low uses flat marks. It is drawn on each phone from positions it already has, nothing is sent.

**Sounds.** `public/town/sfx.mp3` holds every recorded sound (ElevenLabs Sound Effects v3, Starter plan); `CUTS` in `src/war/sound.ts` says where each one starts. Without the file the synthesised sounds play.

**Looking at it.** `node tools/three/look.mjs <outdir> <tier>` renders six fixed views for before/after; `film.mjs` takes `AT`, `SCRIPT`, `STROLL`, `VIDEO`, `FX`.

## Environment

| Variable | Used by | Meaning |
| --- | --- | --- |
| `VITE_ROOMS_URL` | build | Rooms origin; empty = same origin |
| `VITE_SITE_URL` | build | Absolute URL for the share image |
| `ALLOWED_ORIGINS` | server | Comma-separated site origins allowed to open sockets |
| `ROOM_SECRET` | server | Signs the sealed room copies; without it a restart ends the rooms |
| `PORT`, `DIST_DIR`, `ROOM_IDLE_S`, `HOST_AWAY_S`, `MEMBER_AWAY_S` | server | Optional |

Health: `GET /healthz`. Fonts: Marhey, Rakkas, Aref Ruqaa, Lalezar, Lemonada (SIL OFL, self-hosted via Fontsource).
