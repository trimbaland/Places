# Baked light v2 (schema 4, v91, Dec 2026): how every place gets its light

Every live place has its light worked out offline: real shadows and bounces from its lamps, the share of the sky (or of the windows) each point sees, and the sun's bounce. The place keeps the brightness and colours Ollie approved; the bake only decides **where** that light falls. It replaces rounds 5 and 6 (Blender, schema 1 and 3): `tools/bake/` and the bake half of `BAKE_AND_MODELS.md` / `CHATGPT_PLACE_PASS.md` are history. No Blender, no hand-made export: one command, 2-6 minutes a place on two cores.

## If you change a place, re-bake it
`bash tools/bake2/place.sh PLACE` (export, bake, build). Any change to geometry within a few metres of the viewpoints invalidates the batches (one merged mesh per material) it touches. They fall back to the engine's own light by themselves, one by one, so nothing breaks, but the change stands out. The console says so: `[bake] on: 40 surfaces, … 2 keep the engine's light` and why. **A change to a shared builder (18_kit, 18_soft, 04) or one more `Math.random()` in a builder moves things in every place that uses it**: check all of them (`BAKE.status` after boot) and re-bake those that complain. Moving a lamp or changing a wall's colour needs a re-bake too, but nothing will tell you. Changing hours, exposure, the look or a lamp's colour or strength does not.

## What is stored
- **R** (RGB): the share of the ambient light (sky, room capture) that reaches a point, relative to what the engine gives there now; plus one value for the night, when light has no main direction.
- **Lamps**: up to five `PLIGHTS`, each one its own channel (shadows and bounces), driven every frame by the live light's colour and intensity, so switches, turn-down and flicker still work. A sixth lamp stays a live light. A `kitFire` light is live as well.
- **Sun bounce** for three directions of the sun, blended by where it is now. The sun itself stays live (shadow map).
- Big flat faces read a light map (one page, 1024 x 2048 at most, four AVIF maps, about 0.4 MB); everything else carries the same values on its vertices (`aBk0..2`), with triangles near the viewpoints split so that they can. Data: `src/<140-158>_<place>_bake_data.js`, 0.4-4 MB, its own bundle in `dist/places` (never `Read` these files).

## The pieces
- `src/18_bake.js`: runtime. `bakePrep` (the split and the light-map uvs; the exporter runs the same function in the page, so both agree), `bakeAttach` (after merging), `bakePatch` (shader), `bakeTick`. Materials inherit from the place's own (`Object.create`), so live changes to `MATS.x` still show. `bakeSeed(n)` seeds `Math.random` before each loading stage: that is what makes a place come out the same every time.
- `tools/bake2/export.py` + `export_page.js`: boots the place and writes its geometry, lamps, sun path and the engine's own light factors to `/tmp/bk/<place>`.
- `tools/bake2/baker.cpp` + `bake.py`: the light. A radiosity cache on 25 cm cells (four bounces), a final gather per texel and vertex, soft shadow rays, smoothing by distance to the nearest thing, the level fitted to the engine's, and a least-squares fit of the vertex values to samples inside the bigger triangles (without it, contact shadows smear into fans over coarse walls).
- `tools/bake2/places.json`: per-place settings. `not` (never bake: pools, water, a 200 m lawn that would eat the light map), `nosplit` / `coarse` / `fine` (how far a material's triangles are split), `clear` (metres round a lamp where its own fitting casts no shadow: chandeliers made of boxes, ceiling cans).
- A new place: add a module number to `numbers.json`, run place.sh, add settings if needed.
- Switches: Time sheet > Light (New, baked / As before), headset panel > Settings > Light; remembered as `places-bake`; `?bake=0`; `window.__bkOff = 1` for A/B.

## Checking
- `tools/bake2/pairs.py OUTDIR place,place`: every kind of viewpoint, before | after, day and night, as one sheet. Look at it before saying a bake is done.
- `tools/bake2/ab.py PLACE OUT '{"name": VIEW}'`: chosen views, larger.
- `tools/bake2/cost.py place,place`: what an eye costs with and without. Library +4 to +6 %, Lisbon 0, the Eiffel suite 0 to +3 % in SwiftShader, which overcharges texture reads.
- `tools/xrsession.py PLACE`: still no shader compiled mid-session (all 19 checked).

## Faults it showed, and what they were
- A matt fabric gone flat and saturated: matt surfaces lose the lamps' highlights. Set `userData.bkSheen = true` on that material to keep them.
- Black railing posts, dark stains at wall feet: vertices buried in the floor or the rail. The fit and the filling handle these now.
- A windowless room gone gloomy, with bright cracks: no sky there at all, so stray leaks were scaled up. Rooms without daylight now get an even fill shaped by how enclosed each point is.
- A black band under the riad's iwan ceiling: a strip of carving that faced the wall, invisible but casting shade. **A strange dark patch usually means a face turned the wrong way.**
- A lamp that lights nothing: it sits inside its own shade or can. Use `clear`.
- Beams and panels that cast no shadow: the exporter skips materials by name (sky, water, glass, flames…); don't give a solid thing such a name.
