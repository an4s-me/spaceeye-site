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
| Snow war: rules, maps, practice robot / renderer, screen, sounds | `shared/war.ts`, `shared/maps.ts`, `shared/bot.ts` / `src/war/` |

- **One scene, two renderers.** The stage is DOM and SVG moved with CSS transforms; the snowman is a real 3D model drawn by one shared WebGL context and copied into the scene and the card. Without WebGL the flat drawing takes over everywhere except the town.
- **Depth.** Pinned things carry an angle on the tree or the body; that decides front or back. The order in `scene.items` only sorts neighbours on the same side, and that is what the layer list changes.
- **Words** are painted by one function in the preview and the PNG, so Arabic shaping, bidi and line breaks cannot differ.
- **Photos** stay in `localStorage` and are never sent; rooms reject them. Cut-out runs on the device: a flood fill for plain backdrops, MediaPipe Selfie Segmentation (`public/seg`, Apache-2.0, loaded only when asked) for people.

## Rooms

Private, 2–6 people, 8-character code from a 31-letter alphabet, joins rate-limited per IP. A seat belongs to a browser tab and is held by a 144-bit key the server stores hashed. Every value is validated against the shared schema; a stale move is refused; repeated operation ids are not applied twice. The host role moves on after 20 s away. Rooms live in memory (2 idle hours, 8 at most); members keep a copy sealed with `ROOM_SECRET`, so a restarted server gets the room back from whoever reconnects first. Photos and a running round are not part of that copy.

## Snow war

The server runs the only match (30 steps a second). Phones send wishes: a direction, throw angles, a slide. Positions, hits, pickups and the result come back in small pictures (about 15 a second). Your own snowman moves at once with the same `walk` function; when a picture arrives, everything pressed since then is played again on top of it, so a correction is rarely seen. The others are shown a little late (as late as the line needs, measured all the time) and interpolated. The clock starts when every screen has drawn the map, or after 9 s. Nobody in a room is played by the computer; the dummy and the robot exist only in **practice**, on one's own device, and are called that.

**Maps.** `shared/maps.ts` and `shared/city.ts` hold four plots: `city` (مدينة ثلجتي), `school` (مدرسة السادس), `eid` (مدينة العيد), `snowy` (الجبل الثلجي). A plot is walls, zones (ice, warm, road), ways and six starting places, mirrored left to right so no corner is better. `Land` in `shared/land.ts` answers every question about it (may he stand here, does a throw pass, where is a free spot). Members vote in the lobby; most votes win, a tie is settled by lot, no votes draw any map but the last one. The list may only grow at its end.

**Sides.** The host picks everyone for himself or two teams; `Rooms.startWar` evens the teams out. Throws pass through one's own side.

**Toys and hearts.** `ARM` in `shared/war.ts` holds eleven cartoon toys: shots, speed, reach, energy taken. Every one has an answer to it: a notes bundle and an alarm show where they land, a tea glass can be stepped around, tears dry in two seconds, the second-round pupil can be made to roll into a wall, sharbat ends in 5.5 s, the umbrella covers only the front and slows its holder. A break (tea) cannot follow another for 3.2 s. A snowman left alone for five seconds gets three energy a second back (two seconds and seven a second beside a stove), and a heart gives 35. Every loss of energy goes through one function, so points always equal the energy taken plus 15 for each melted snowman. The models are made in Blender by `tools/arms/models.py`; `node tools/arms/bake.mjs icons` writes `public/town/arms.bin` and the button pictures.

**Controls.** `src/war/hands.ts` turns fingers, mouse, keys and a gamepad into the same wishes; `src/war/prefs.ts` keeps how a person likes to play (helped or free aim, stick, left hand, size, sensitivity, hold to throw, shaking, buzzing, zoom, meter) on his device. Leaving the tab, a sheet or a lost pointer lets everything go.

**How a map is lit.** `src/war/scenes.ts` and `plan.ts` place every house, stall, palm and lamp. `node tools/town/bake.mjs [city school eid snowy]` builds the same scene, traces moonlight, sky and lamps with a small ray tracer (`tools/town/rt.c`) and writes `public/town/<map>`: two pictures for the ground, one for snow height and roughness, and one light value per vertex for everything standing on it. **Run it after any change to `plan.ts`, `scenes.ts`, `town.ts` or a plot** (about two minutes each; needs gcc and Pillow). If the file no longer matches the model, the map falls back to a plainer light by itself. On screen there are no live lights or shadow maps. `bash tools/play/cards.sh` photographs the maps for the lobby.

**How much is drawn.** `src/war/quality.ts`: Auto, Low, Medium, High (saved on the device; Auto gives up pixels by itself when frames come late). `?tier=0|1|2` forces a level, `?fx=-relief,-env` or `?fx=+shadow` switches single effects. None of it touches the match. If the phone takes the graphics away, the round is drawn again on a fresh canvas and goes on.

**What walking leaves.** `World.wake` lays a groove as wide as the snowman's base, powder from the back edge, a fan on a sharp turn or stop and scratches on ice. `src/war/snow.ts` keeps the groove for about 25 seconds; Low uses flat marks. It is drawn on each phone from positions it already has, nothing is sent.

**Sounds** are made in the browser by `src/war/sound.ts`; there are no recordings and no music files.

## Looking at it and testing it

| Command | What it does |
| --- | --- |
| `npx vite --port 5199`, then `/tools/play/lab.html?map=eid&n=6&auto` | A map with test robots, no server (`team`, `tier`, `seed`, `pose`) |
| `node tools/play/look.mjs <map> <out.png> x,y,zoom` | Still pictures of a map |
| `node tools/play/toys.mjs <map> <dir>` | Every toy at its best moment |
| `node tools/play/film.mjs <dir> <map> <seconds>` | Frames of a film on a held clock |
| `node tools/play/screens.mjs <dir>` | Lobby, settings and practice at every size, with overflow checks |
| `node tests/play-e2e.mjs [maps] [players]` | Whole rounds through the real screens: vote, play, result, again, 7th refused |
| `node tests/net-e2e.mjs` | 0, 100, 250 ms and an uneven line, a cut line, a cheating page |
| `node tests/arms-e2e.mjs` | Every toy with a finger, mouse, keys and a pretend gamepad |
| `node tests/perf.mjs <dir>` | Frame times, draw calls, triangles, download |
| `bash tests/versions.sh <published folder>` | Old pages with the new server and the other way round |
| `xvfb-run -a node tests/webkit.mjs` | A round with every toy in WebKitGTK (not Safari) |

## Environment

| Variable | Used by | Meaning |
| --- | --- | --- |
| `VITE_ROOMS_URL` | build | Rooms origin; empty = same origin |
| `VITE_SITE_URL` | build | Absolute URL for the share image |
| `ALLOWED_ORIGINS` | server | Comma-separated site origins allowed to open sockets |
| `ROOM_SECRET` | server | Signs the sealed room copies; without it a restart ends the rooms |
| `PORT`, `DIST_DIR`, `ROOM_IDLE_S`, `HOST_AWAY_S`, `MEMBER_AWAY_S` | server | Optional |

Health: `GET /healthz`. Fonts: Marhey, Rakkas, Aref Ruqaa, Lalezar, Lemonada (SIL OFL, self-hosted via Fontsource).


## The race (سباق ثلجتي)
Three circuits (`baghdad`, `sixth`, `peak`), four rides, three laps, one to six drivers. Alone against labelled robots, alone against the clock with the ghost of your best lap, or in a room. It has no music; every sound is made in the page.

**One referee.** `shared/race.ts` moves karts in steps of 1/60 s whatever the screen does. The rooms server runs it (`Heat`), the browser runs a copy a moment ahead of the line and drives again through its own unanswered steps after each picture from the server, and the solo page runs the same referee inside the page. A page only sends numbered wishes (turn, three buttons, how many gifts used); one is used per step, so sending more does not drive faster. Laps are counted by gates in order.
**Running ahead** is `shared/ahead.ts` (no screen in it). It keeps a few wishes in the referee's hand, more on an uneven line. If the page stood still it numbers its wishes ahead of the referee again at once; if the server stood still, `Heat` makes the lost time good ten steps at a go instead of dropping what the pages sent. What a correction moves melts away, never faster than a kart could drive. After a hitch longer than 0.12 s everybody is shown where he is, not slid there.
**From the hand to the runners** is `src/race/feel.ts` (no screen either): dead middle, curve, softening (`FEEL`), the rule of the slide (`Slide`: press and turn within 0.7 s; a thumb that only rests asks for nothing; steering the other way for 0.16 s ends it) and the helper (`Aid`: tries the next 0.57 s out with the real `drive`, adds at most half a lock, lets go of the pedal if that is not enough; it is on by default and can be turned off). The brake comes before a boost: held, he slows exactly as without one; the boost's time runs on meanwhile and what is left of it works again when the brake is let go. `src/race/wheel.ts` always knows what is held, also before the light: only whether it counts changes.
**Numbers before and after a change**: `node tests/lab/kart-lab.mjs <tree> <old|new|pro>` (turning, brakes, walls, posts, first-time drivers), `node tests/lab/net-lab.mjs <tree> <old|new>` (14 lines and hitches), `node tests/lab/cam-lab.mjs <tree with dist> <out.json>` (the camera at 30, 60, 120 and uneven pictures), `node tests/lab/touch-lab.mjs <tree with dist>` (fingers and keys on five screens). `old` is how it was at `faa36c8`. `node tests/lab/brake-lab.mjs <tree>` and `node tests/lab/brake-live.mjs <tree with dist>`: the brake in the middle of a boost.
**The circuits** are plans in `shared/track.ts`: a ring of nodes, side ways, pads, ramps, gaps, posts. `src/race/decor.ts` dresses each stretch by its `look`, `src/race/props.ts` holds the pieces, `src/race/ground.ts` the road and hills. Nothing is baked: change the plan and look at it with `node tools/play/tracks.mjs peak /tmp/x 5,12,20` (dev server on 5200, or set `LAB`).
**Robots** (`shared/racer.ts`) use the same wishes as a thumb. No extra speed, no waiting for the player.
**The menu's pictures**: `node tools/play/race-cards.mjs`, then change `src/race/stamp.ts`.
**Kept on the device only**: best laps and totals `thaljati:laps`, ghosts `thaljati:ghost:<track>`, driving settings `thaljati:drive`, last choice `thaljati:race`.

| | Keyboard | Touch | Gamepad |
| --- | --- | --- | --- |
| Turn | arrows, A D | drag on the left half (or two buttons) | left stick |
| Accelerate | up, W | by itself (can be turned off) | RT, A |
| Brake, reverse | down, S | brake button, above the drift button | LT, B |
| Drift | Space, Shift | the drift button, and turn | RB, X |
| Gift | E, Enter | round button | LB, Y |
| Back on the road / look behind | R / Q | by itself after a moment | Back / left stick press |

Tests: `npx vitest run tests/race.test.ts`; after `npm run build`: `node tests/race-room.mjs` (rooms, slow lines, cuts), `node tests/race-touch.mjs`, `node tests/race-many.mjs 10 24` (120 races over real sockets, about 12 minutes), `node tests/race-perf.mjs`, `xvfb-run -a node tests/race-webkit.mjs`, `node tests/powers-net.mjs`; with the dev server: `node tests/race-e2e.mjs baghdad,sixth,peak bots desk`.
