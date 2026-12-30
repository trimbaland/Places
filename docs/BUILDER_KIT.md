# Builder kit: everything an outside AI needs to build a place at Claude's standard

For ChatGPT, Grok or any other agent building a place for Ollie's Places app. `AGENTS.md` is the rulebook (the bar, what
"done" means, the mistakes). **This file is the manual**: how a place is put together, the engine calls you will use, and the
order of work. `CLAUDE.md` holds the rules every job needs, and `docs/notes/` has one file per place or system.
Read the sections and files named below.

Ollie: Android phone (portrait) and a Quest 3S with hand tracking only (no controllers). He is candid, wants short updates,
and wants things checked in renders before you say they are done.

## 0. The order of work (about a day of agent time; renders are the slow part)
1. Read `AGENTS.md` ("Start here" and "Done means"), then this file, then `CLAUDE.md`: "What Ollie wants in every place",
   "Headset budget rules", "Gotchas that cost time before", and the notes of the place you copy (section 9) in `docs/notes/`.
2. **Ask Ollie for texture sheets** in the exact format in `AGENTS.md` (one code block). Reuse tiles first (`LIB_TEXP`,
   `EX_TEXP` and any place's tiles via a spec's `copy`).
3. Write your **budget plan** in your handover file before modelling (hero views, what gets the best materials, the one
   see-through layer, which of the six lights, how the far scenery is done).
4. Copy the nearest finished place's module layout (section 1) and its `defineLoc` (section 2). Build the **spots first**
   (section 3): they decide everything you can render, review and walk.
5. `python3 tools/check_place.py <id>` (seconds). Fix every ERROR before anything else. Treat every WARN as a to-do.
6. `bash tools/build.sh`, then `python3 tools/review_place.py <id>` (or push to `lab-place-<id>` and read the workflow's
   `review-<id>` artifact). **Look at every sheet.** Write what is wrong per viewpoint. Fix. Re-run. At least two rounds.
7. `python3 tools/budget.py <id>` must PASS. Then the geometry checks (section 8). Then the handover (`AGENTS.md` template).
8. Claude reviews the sheets and decides on the merge. Do not merge to `main` yourself and do not edit the engine
   (`src/01` to `src/18`, `37`, `00_ui.html`) without asking: every place depends on it.

## 1. Anatomy of a place
A place is 4 to 6 source files in `src/`, numbered in a block that is yours (Madrid: 120-123; the next free block is 124+;
numbers 99 and below are taken, 99 is boot). Names must match `NNN_name.js`, or the build skips them. Texture data files
(`*_tex_data.js`) are megabytes of base64: **never read them**, `grep` for keys instead.

| Module | Holds | Example |
|---|---|---|
| 1. texture data | `XX_TEXP = { key: "data:image/webp;base64,..." }` made by `tools/tex/sheet.py` from Ollie's sheets | `src/110_ny_tex_data.js` |
| 2. constants, textures, materials, helpers, the shell (walls, floor, windows) | prefix constants object (`NY`, `AU`...), `xxTexLoad()`, `xxMats()`, small builders, the building | `src/111_*.js` |
| 3. furniture and props | every object you can walk up to | `src/112_ny_furnish.js` |
| 4. outside | ground, city or landscape, far bands, cut-out cards, landmarks, boats, birds | `src/113_*.js`, `src/114_*.js` |
| 5. look, life, sound, spots, `defineLoc` | look keyframes, `envPost`, update, sound, spots, the definition | `src/115_ny_life.js`, `src/119_au_life.js` |

Rules that keep the build working:
- Pick a **two-letter prefix** (`ny`, `au`, `md`) and put it on every top-level name. Place files are separate scripts, so
  they cannot call each other's code: only the engine, the kit and the shared texture library are shared.
- Register the place in `build.py`: `PLACES['id'] = [module numbers]`, `GROUP['id'] = 'sea'|'winter'|'city'|'grand'`. It shows
  in the picker as soon as it is on `main` and published, so keep unfinished places on their own branch.
- `tools/build.sh` builds and syntax-checks every bundle. A top-level name that clashes with a browser global is refused.
- A place must not keep state outside the scene, its own variables and the engine's globals (no `setInterval`, no listeners
  that matter): the in-headset place swap tears down the scene and restores the engine.

## 2. `defineLoc` (the definition): copy a real one
Open `src/119_au_life.js` (small, interior plus outside) and `src/115_ny_life.js` (a terrace over a city). Keys, with what
they do:
- **Identity:** `id, name, short, brand, title, blurb`.
- **Where and when:** `lat, lon, tz` (hours from UTC), `bearing` (the compass bearing of scene -Z), `doy` (day of year),
  `startHour` (or start at `SUNSET_H - 0.5` etc.), `morningHour`, `weather` ('clear'|...), `exposure`, `starK` (star strength).
- **Light:** `rooms` (`boxes`, `windows`, `gamma lo hi ao aoR aoMin`: daylight falloff inside), `autoAO`, `plights` (the
  point lights: `[key, range, group, intensity, 0xcolour]`, six at most, one entry can stand for several lamps),
  `envPost(el, sd, dt)` (called every frame with the sun elevation; drives the grade, lamps, emissives),
  `lightsEl` (the sun elevation when lamps come on), `shadowR`, `turnDown: { el0, el1, msg }`.
- **Space:** `site: {x0,z0,x1,z1}` (the area), `nav: {x0,z0,res,nx,nz,R}` (walking grid), `plan` (the map), `surfaceY`,
  `walkable(x, z)` (a function: where can you stand? doorways wider than they look, the nav cell is 0.25 m or less).
- **Spots:** `spotIds: [...]` (for the picker) and `spots: function` returning the spot list (section 3). `start`
  (puts you in the first spot), `tourDwell` (seconds per tour stop), `seats()` (named seats for the panel).
- **Time:** `timeChips`, `timeMap` (getter), `xrTimes()`, `duskRange` and `duskLabel` (the "sunset" run).
- **Life:** `update` (every frame), `stages` (the loading steps: `['Laying the deck', 8, fn]`, run in order),
  `soundInit/soundUpdate/soundTick`, `action` (taps), `groupNames` (names of the light groups), `quiet`, `ambience`.
- **QA:** `qaKeys`, `qaWalk`.
`python3 tools/check_place.py <id>` lists every key a finished place has and yours does not.

## 3. Spots (viewpoints): the first thing you write
Real examples from `src/119_au_life.js`:
```js
{id:'au-deck',  name:'The boat deck', cap:'An eastbound crossing...', p:[.15,-6.92], look:[.95,1.11,-16.9]},            // standing: FIRST
{id:'au-chair', name:'The deckchair', cap:'A blanket, a note...', p:[2.794,-4.168], y:1.278, look:[4.10,-.18,-14],
 seat:true, walk:[1.85,-4.10], cut:true},                                                                              // a seat
```
- `p` = [x, z] on the floor; `y` = the **eye height** for a seat; `look` = the point you look at [x, y, z]; `walk` = where you
  stand when you get up; `cut: true` = reach it by a cut (upper floor, roof, another room), not a glide through walls.
- **The first spot must be a standing one** (the route checks start there). Put the start seat second and `sitAt` it in `start`.
- Eye height = seat cushion top + 0.78 m on a firm chair, + 0.72 to 0.75 on a soft sofa or armchair. A table top should
  sit 0.45 to 0.55 m under the eye, its edge 0.15 to 0.4 m ahead. `python3 tools/seatprobe.py <id>` measures them.
- Name each spot after what you look at, and make sure the render shows it, close and at real eye height. 6 to 11 spots:
  standing first, the hero seat, the other seats, one looking down (the view that "rewards looking down"), one looking back at
  the building, the bathroom or other special rooms.
- Seat colliders must leave the seat clear.

## 4. The engine calls you will actually use
(Details in `CLAUDE.md` "Build and layout"; the kit header `src/18_kit.js` lists every function.)
- **Static geometry:** `SB` (the static batcher: `SB.add(geometry, 'materialName', matrix)`), `mtx(x,y,z,rx,ry,rz,sx,sy,sz)`,
  `boxG`, `cylG`, `latheG`, `planeUV`, `mergeStatic(group)`. Build scenery through `SB` so it merges into one mesh per
  material (keep draw calls under 150 per eye).
- **Materials:** `stdMat(name, {color, roughness, metalness, ...}, opts)`, `texMat(name, texKey, extra, opts)`,
  `kitTM(name, texKey, extra, opts, fallbackColour)`; photo tiles load with `phLoad(XX_TEXP, {key: ['TexName', {k, rough}]}, STATE)`.
  Photo textures are sRGB. Every custom-shader material needs a unique `patchStd` `key`.
- **Kit furniture and props** (use these before inventing your own): `kitP` (place pieces in an object's own frame), `kitLathe`,
  `kitWall/kitOnWall/kitWallRect/kitWallBox/kitBeadRect` (walls with world-aligned UVs), `kitFrame` (a picture in a frame),
  `kitLamp` (a lamp that registers its light, halo and tap), `kitRoundTable`, `kitChair`, `kitFire`, `kitSteam`, `kitSnow`,
  `kitSkyDome`, `kitMirror`, `kitPillowG` (a puffy cushion), `kitFold` (a turned-down duvet corner), `kitTD` (turn-down state).
- **3-D plants and flowers (anything you can walk up to):** `kitShrub` (olive, citrus with `lemon: true`, rosemary, lavender,
  geranium, box ball), `kitBouquet`, `kitFlowers(B, x, y, z, s, kind)`, `kitOrchid`, `kitKentia`, `kitBloom`.
- **Sound events:** `kitBell, kitGull, kitSiren, kitMoped, kitDog, kitOwl, kitCoo, kitTick, kitPluck, kitJet, kitTramBell`.
  For layered ambience copy `src/109_mv_life.js` (water, wind, life) or `src/90_ge_life.js`.
- **Look and sky:** `LOC.envPost` sets the grade and sky hue from keyframes keyed by sun elevation. Copy `CP_LOOK` in
  `src/40_capri_life.js`, `NY_LOOK` in `src/115_ny_life.js`. `SUNSET_H` is the sunset hour. The engine draws stars, moon
  and clouds; do not add sky domes that cover the whole sky every frame.
- **Far scenery:** photo bands (`geBand` in `src/89_ge_outside.js`, `grBand` in `src/84_*`), cut-out cards
  (`grCardMesh`, `lbCardMesh`), instanced blocks with a cheap shader (`nyInstCell` in `src/113_*.js`), hand-modelled landmarks.
- **Water** (if any): copy a finished sea/lake shader (`VN_WATER_FRAG`, `LB_LAKE_FRAG`, Santorini's sea) and read the sky through
  `skyR(R)`.
- **Taps and actions:** `defineLoc({action})`; a tap target is registered by the kit builders.

## 5. Light: what makes it look expensive
- Interiors take daylight from `LOC.rooms` windows (gamma 0.35 to 0.7, lo 0.4 to 0.8), the room capture (`sceneEnv`), and at
  most one shared light per room. Lamps are emissive plus halos; **never create or toggle a light after load**: create
  every light at build time, set `intensity = 0`, and drive `intensity` from `envPost`.
- Exposure rises at night (about 2.2): a lamp that looks right at dusk blows out at night. Test night.
- Lamps throw warm pools; there is real contrast between lit and unlit. Night is a soft, warm, low-light mode
  (`turnDown`): never garish.
- Contact shade under furniture: `LOC.autoAO`.

## 6. Quality bar in one screen (check each seat's render against it)
- Close things are real geometry with real materials: sofas have arms, legs, piping and crowned cushions; plants have stems
  and leaves; a table has things on it; a bed has shams upright and pillows leaning.
- "Rooms within the room": rugs, groups of seats, tables, lamps, plants near you; walkways about 0.9 m; nothing cramped, nothing
  against the wall around an empty floor.
- Small hidden quirks (an open book, a cup, a note, a cardigan on a chair, a scuff).
- The view out is real: photo bands and cut-outs, modelled landmarks, life in the distance (boats, swifts, bells, cars with
  headlights), and **views that reward looking down** (streets, kerbs, lamps, parked cars, rooftops).
- A TV is never a black box. Floors read as what they are (plush carpet, polished marble, not tiles).
- Sound: layered, near and far, rare events (bells on the hour, a siren, a dog), sounds tied to visible things, muffled
  indoors. As important as the visuals.
- The place's defining moment is on screen at the start time and weather it opens in.
- Looks right at headset density (about 20 pixels per degree), not just on the phone.

## 7. The headset budget (hard cap)
Per eye from every spot: cost <= 1.0 budget, <= 350k triangles, <= 150 draw calls, <= 6 point lights in the whole place.
Design to it (details in `CLAUDE.md` "Headset budget rules"): spend detail where the eye rests; at most one big see-through
layer per view (water, or glass); far scenery past about 150 m uses photo bands and one texture read; instanced cities keep
their shader to a few reads; heavy shaders take a cheaper path under `if (uLite > 0.5)`. `python3 tools/budget.py <id>`.

## 8. Tools (all are in `tools/`)
| Command | What it tells you | Time |
|---|---|---|
| `python3 tools/check_place.py <id>` | static: incomplete `defineLoc`, missing spots, lights created at runtime, sketch-size code | seconds |
| `bash tools/build.sh` | builds and syntax-checks | under a minute |
| `python3 tools/review_place.py <id> [--no-budget]` | the review sheets: every spot ahead / behind / down at afternoon, sunset, night | 5 to 15 min |
| `PLACE=<id> tools/sheet.sh PREFIX '{...views}'` and `python3 tools/rv2.py <id> PREFIX '{...}'` | your own batched renders (4 to 6 views a call) | minutes |
| `python3 tools/budget.py <id>` | the headset cap, per spot | 3 to 8 min |
| `python3 tools/zfight.py <id>` | faces that z-fight (flicker in the headset) | minutes |
| `python3 tools/preflight.py <id>` | inside-out faces, things in doorways or through walls, cut-out fringes | 2 to 3 min |
| `python3 tools/seatprobe.py <id>` | eye heights and table distances | seconds |
| `PLACE=<id> python3 test.py checks` | colliders, nav, tour routes from the first spot | minutes |
| `python3 tools/thumbs.py <id>` | the picker thumbnail | minutes |
| `python3 tools/qa_all.py <id>` | does it boot, any console errors | minutes |
| `python3 tools/tex/sheet.py spec.json` | cut Ollie's texture sheets into tiles (see its header) | seconds |
SwiftShader (the software renderer the tools use) is slow: **batch your views**, run one browser at a time.

## 9. Which place to copy
| You are building | Copy |
|---|---|
| A terrace or rooftop over a city | **Midtown Penthouse** `src/110-115` (terrace, city, landmarks, sky), **Eiffel suite** `src/86-90` (terrace, Haussmann blocks, panorama bands) |
| A small interior with a view | **SS Aurora** `src/116-119` (the smallest finished place: 56 KB), **Exeter** `src/66-70` |
| A palatial or historic interior | **Grand Riad** `src/81-85`, **Lake Library** `src/76-80`, **Venice** `src/91-95` |
| A garden, landscape or seaside | **Capri** `src/38-43`, **Santorini** `src/61-65`, **Lagoon Villa** `src/105-109` (water, reef, boats) |
| A winter place (snow, fire) | **Zermatt** `src/100-104`, **Lyngen** `src/71-75`, **country house** `src/44-49` |
Finished places are 55 KB (Aurora) to 230 KB (Eiffel suite, Midtown Penthouse) of code, not counting texture data. A place
under about 40 KB is a sketch.

## 10. The mistakes that cost the most rounds (short list)
0. **Material names as strings in `SB.add`** (needs `MATS.name`): crashes the boot. 1. Spots missing or unreachable. 2. Lights created in `envPost`/`update`. 3. Sofas and plants built from single boxes.
4. A far city made of identical boxes. 5. A hand-over that says "ready" without sheets or a budget run. 6. Inventing engine
functions or `defineLoc` keys: grep a finished place first; an unknown key is ignored silently. 7. Coplanar faces
(z-fighting) and inside-out faces. 8. Camera-facing cards at the same spot (flicker). 9. `texture2D` inside a per-pixel `if`
(sparkle on the Quest). 10. A custom shader without a unique `patchStd` key. 11. Furniture "through" a wall or in a doorway.
12. White fringes on cut-outs (re-key them). 13. A night that is just darker (no turn-down). 14. Never rendering at night.
15. Describing a view you have not looked at.
