# R9 Round 5: baked light inside the real Eiffel suite (Claude)

Branch `rd-bake-eiffel`, based on `main` at `ddcc421` (not on `rd-graphics-lab`, whose engine is older). Nothing here is on
`main` or in the live app. Open the build with `?bake=1` to see it; without the flag nothing changes.

## Verdict
- **It works end to end in the real place.** The living room's painted walls and carpet take their indirect light and
  their baked lamps from offline Cycles maps, the sun stays dynamic, every switch, the turn-down and the flicker still drive
  them, a geometry change falls back safely, and with the flag off the place is unchanged.
- **It looks better where it should** (contact shading under the panel mouldings and round furniture feet, a real fall-off
  from the French doors, warm bounce), at the same exposure, after a numerical calibration against the engine.
- **It is not a performance win yet, and the walls and floor were never where the cost was.** The receivers cover about a
  third of the headset eye but cost about 6 % of its frame in SwiftShader; baking them saves about 2 % of the frame
  (budget.py: living 2.78 → 2.73, sofa 2.63 → 2.58). The money is in the furniture, curtains, flowers and the city outside,
  which stay on the full standard material. The architecture is right for that; the receivers have to grow.
- **Not acceptable to merge** (and not proposed): budget still fails (as before), no Quest measurement, Ollie hasn't seen it.

## 1. Geometry compatibility
- Re-exported from this build (`tools/bake/export_receivers.py`, after ChatGPT's round 4 exporter): 69 static batches,
  144,188 context triangles (the whole suite and the terrace), receivers `static:geCarpL` (2 triangles: the living room's
  floor, 39.2 m²) and `static:gePaint` (28 triangles: the painted wall planes between dado and cornice). The round 4
  artifact was not reused.
- The runtime checks an FNV-1a hash of every receiver batch's positions, normals, uvs and index, and the vertex and index
  counts, computed in the page by the same function as the export (`bakeGeoHash`); any difference refuses the whole bake.
- UV2: Blender smart project, 30 charts, 75.7 % coverage, **zero overlapping texels, all 30 charts counter-clockwise**, texel
  2.1 cm (median, uniform). Receivers are split out of their batch into their own mesh, re-indexed per (source vertex, uv2):
  seams duplicate a vertex, every attribute (position, normal, uv) is copied as is; the batch keeps all its other triangles
  and its material; the new mesh gets the batch's shadow flags, layers, render order and userData.
- Exporter changes against round 4: context albedo from the material's colour map (the carpet bounced as near-white
  before), lamp shades kept as translucent occluders, merged engine lights baked at the real lamps they stand for (the sofa
  light hangs in mid-air 0.45 m from the wall), the bathroom light left out (it cannot reach the room, and shares the
  chandelier's switch), and **the context box widened to the whole suite**: round 4's box stopped 0.45 m past the room, so the
  foyer and hall were open to the sky in the bake, a light leak that blew out the north wall by the foyer (caught in the A/B
  close-ups, fixed by a rebake).

## 2. The flag
- `?bake=1` (or `window.__bake = 1` before boot). The maps are a separate bundle, `places/eiffel-bake.<hash>.js` (build.py
  `EXTRAS`, manifest `PLACE_EXTRAS`), fetched only with the flag; `eiffel.<hash>.js` is byte-identical with or without this
  branch (same hash), and the offline app doesn't cache the bundle.
- Flag off: `tools/bake/flagoff_check.py` renders three views from `main` and from this build: differences are within
  load-to-load noise (the random bouquets and the mirror; `flagoff.json`).
- Fallback: `tools/bake/fallback_check.py` PASS (`fallback.json`): as built → `on`; one position hash altered →
  `fallback: static:geCarpL positions differ (9c5a3d55 here, 0c5a3d55 baked)`, nothing split, the batch's index untouched;
  bundle missing → `fallback: no baked data for eiffel`. Both logged to the console as `[bake] fallback: …` and kept in
  `BAKE.status`. Until the maps decode, the split meshes draw with the batch's own material.
- No GLTFLoader, no new place data in the place's own file. Engine module `src/18_bake.js`; data module
  `src/135_ge_bake_data.js` (generated). Hooks: one line each in `boot`, `placeSwap` (load the bundle; attach after
  `afterMerge`) and `step` (gains every frame, all render paths).

## 3. Calibration (the grey card)
- `tools/bake/calibrate.py` draws the receivers **into their own uv2 charts** (one texel per baked texel) with an **18 %
  grey albedo**, and reads back the linear radiance each texel sends, before tone mapping (so the exposure system is applied
  once, as before), without the sun: once lit by the engine with only one light group on (the room capture re-taken in that
  state), once by the baked map with the runtime's own gain formula at k = 1. That is the grey-card experiment over every
  receiver texel at once instead of one card in one place.
- Means are matched on the walls (they meet the engine-lit mouldings and cornice, where a level step would show as a seam);
  texels the bake finds occluded (behind the commode, under the guéridon's foot) are left out of the means.
- Sky: two runtime terms, the hemisphere light and the two daylight fill lights, fitted per channel over seven hours
  (12:00 to 23:00).
- Lamps: own fit for the chandelier and the sofa lamps; the terrace and bedside lamps, which reach the room only through
  doors, take the geometric mean of the two (the engine's point lights pass through walls, so a fit there would chase the
  leak).
- Results (`calib.json`; the final bake, 512 spp x 4, the whole suite as context):

  | group | factor | wall: engine / bake, texel p10 / p50 / p90 | notes |
  |---|---|---|---|
  | sky (hemisphere term a, fill term b) | a 11.4 / 11.0 / 11.0 (RGB), b 6.9 / 6.6 / 6.8 | 0.47-0.67 / 0.89-1.30 / 2.37-3.45 | wall mean ratio by hour: 12:00 1.27, 16:30 1.18, 19:30 1.00, 20:54 0.89, 21:36 0.87, 22:12 0.98, 23:00 1.05 |
  | chandelier | k 2.82 | 0.69 / 0.86 / 2.84 | own fit |
  | sofa lamps | k 0.75 | 0.46 / 1.28 / 4.69 | own fit |
  | terrace lamp | k 1.46 (own fit 9.4) | 0.58 / 1.25 / 4.52 | in-room mean: the engine light lights the room through the wall |
  | bedside lamps | k 1.46 (own fit 10.7) | 0.41 / 1.48 / 5.48 | same, through the enfilade wall |

- **Discrepancies, documented rather than hidden:**
  - The two-term sky model leaves ±13-27 % by hour on the walls' mean (the bake is a touch dark at noon, a touch bright
    in the golden hour). A third term (the engine's own `inK`/exposure lift) or a per-hour table would close it.
  - Per texel, the bake has much more contrast than the engine (p10-p90 spans 5-12x): real occlusion behind and under
    furniture and a steeper fall-off from the doors, where the engine's rooms falloff is clamped to [0.66, 1.45].
  - The floor: at the walls' level the bake's carpet came out 2.3-2.6x the engine's by day (1.8x lamps, 0.76x
    chandelier) and blew out by the west door. Each receiver class has its own factor per group (`uBkK`, the floor's sky
    0.43, chandelier 0.76, lamps 1.81). Not physical: it keeps the room balance the exposure system and Ollie's earlier
    rounds were tuned on. Ollie may prefer the physical floor; it is one number per group.
  - Colour: by day the bake's walls are about 5 % bluer than the engine's (the engine's room capture warms its sky light
    with the carpet's bounce; the bake has that bounce too, but its sky term is tinted by the hemisphere's colour). The
    per-channel fit moved it only slightly.
  - Sun bounce: the engine's indirect light holds no measurable sun bounce (with and without the sun in the room capture:
    -0.4 % at 16:30, -0.5 % at 20:54), so the bake (no sun) is consistent with it, but both miss the warm light a sunlit
    floor throws up the walls. That is the next bake (`BRIEF_FOR_CHATGPT.md`).

## 4. Encoding
- RGBM 8-bit on sqrt(E / max) (decode: rgb x m, squared, x the map's scale, folded into the gain), one **lossless WebP** per
  group, linear filtering, no mipmaps, an edge-preserving denoise (7x7, 7 % range) before encoding. Colour is kept (the
  bounce off the gold carpet and the warm walls is in the maps); each lamp map is tinted at run time by its light's live
  colour, the sky by the hemisphere's.
- Sizes: sky, chandelier and lamps 512², terrace and bed 256² (they only come through doors). GPU **3.5 MiB** (the
  RGB32F reference would be 15.7 MiB at these sizes, 60 MiB at 1024²); bundle about 1.35 MB of JavaScript (1.0 MB of WebP).
- Error: encoding alone p50 0.09 %, p99 0.28 % (relative, bilinear-filtered, at 20,000 random points in the charts); no
  clipping by construction (each map's scale is its own maximum).
- Grain (texel noise relative to the level, `encode_report.json`), before → after the denoise: sky 4.8 → 1.8 %, chandelier
  4.2 → 1.0 %, lamps 6.2 → 3.1 %, terrace 9.6 → 7.5 %, bed 60 % (almost nothing reaches the living room: it is noise round
  zero). **Still visible** as faint mottling on the flat walls in close-ups (`close_mouldings`, `close_wall_floor_corner`):
  needs more samples or OIDN with albedo and normal passes (brief item 1).
- Decode cost: one texture read per group that is on (uniform-gated: by day the sky and the lamps, at night four), three
  multiply-adds and a square each. It replaces the hemisphere, the room capture's diffuse read, the rooms' window loop and
  corner AO, the site AO and lamp-pool read and the baked point lights' BRDF on those pixels.

## 5. Shader
- The production variant is compiled in (`bakeMat(m, true)`, cache key suffix `KS`): the receivers' material is a clone
  of the batch's own (all of its patches, maps, carpet border and pile, specular AA, wetness, haze), with
  - the baked point lights masked per light (`uBkPL`, three's own light order, matched by position: the fire, a light that
    was not baked, stays dynamic),
  - `PATCH_LIGHT` (site AO, cover, lamp pools) and `GLSL_ROOMS` (window falloff, corner AO) compiled out,
  - `irradiance = 0; iblIrradiance = baked x π` before `lights_fragment_end`, so the standard material's specular/diffuse
    energy split still applies,
  - the sun's direct light and shadows, the room capture's specular, normal and roughness maps untouched.
- A switchable variant (`K`, a uniform `uBk`) exists only for the calibration probe. `window.__bkOff = 1` swaps the
  meshes back to the batch's own material (A/B in one boot).
- Gains each frame from the live lights: sky = hemisphere colour x intensity x a + fills x b; each lamp group = Σ its
  lights' intensity / mult x colour x energy share x k. That is the same state `envPost` derives `uLightOn` and `uPT0-3`
  from, so switches, the turn-down's dimming and warming and the flicker carry through; `uLightOn` itself only drives the
  lamp pools, which the maps replace on these surfaces.

## 6. Visual evidence
`ab/*.jpg` (A = engine lighting, B = baked, same boot, same camera, hour, exposure logic and environment; 960x720):
living room and sofa at afternoon, sunset, night with lights up and turn-down; close-ups of the wall mouldings (day,
night), the floor round the guéridon (day, night), the sunlit floor at the west door (19:30), the corner by the foyer.
What I saw, inspecting every pair:
- **Matched views** (living room and sofa, all four conditions): same overall level and colour of light, same exposure; the
  baked walls carry soft shading under the panel mouldings and in the corners, the floor darkens under and round the
  furniture, the turn-down's warm dimming and the chandelier's flicker carry through. No double lighting (the baked lamps'
  point lights are masked on the receivers; the furniture still gets them).
- **Light leak: found and fixed.** The first full bake blew out the north wall and floor by the foyer (`ab/leak_before_fix.jpg`;
  isolating the groups showed it was the sky, `ab/leak_before_fix_groups.jpg`): the context box stopped 0.45 m past the
  room, so the foyer and hall were open to the sky. Rebaked with the whole suite as context.
- **Lamp hot spots:** the merged sofa light baked where the engine puts it (mid-air, 0.45 m from the wall) drew a hot spot
  behind the sofa; baked in the real lamps, with the shades as 80 % opaque occluders, there are soft pools by each lamp
  (`close_mouldings_night`, right edge): physically right, maybe stronger than Ollie wants.
- **Seams:** none at uv2 chart edges or between wall planes; the panel mouldings, beads and cornice (engine-lit, not
  receivers) read a touch brighter than the baked wall behind them in daylight close-ups. Fix: make them receivers.
- **Grain:** faint low-frequency mottling on large flat walls in close-ups (see Encoding). Not visible at room scale.
- **Material detail:** the carpet's pile, border and colour, the paint and every texture are untouched (the maps multiply
  the material, they never replace it).
- **Colour by day:** the baked walls are slightly cooler and greyer than the engine's warm white (see Calibration).
- **Floor by the door at 19:30** (`close_transition`): brighter than the engine's next to the open door (sun plus a real sky
  fall-off), within reason after the floor factor.

## 7. Performance
SwiftShader, one headset eye 960x960 at 90 degrees, standard quality, uLite (budget.py's settings). CPU timing; **not the
Quest**.
- `tools/bake/bench.py` (Round 3's method on the real replacement shader; interleaved A/B/A/B/A, 7-frame medians):
  ge-living 16:00 -0.7 %, ge-sofa 16:00 -1.1 %, ge-living 23:00 -0.5 %, ge-sofa 23:00 -0.6 % with the switchable variant
  (A drift +0.06 / +0.06 / -1.4 / +0.9 %); the compiled-in variant ge-living 16:00 -1.8 % (drift +0.3 %).
- What the receivers cost at all (ge-living 16:00, one boot): engine lighting 2388 ms, baked 2323, a bare colour-map
  material on them (the floor of what any lighting change can save) 2251, receivers hidden 2245. The receivers are **33 %
  of the eye's pixels** (31 % at the sofa) but **about 6 % of the frame**; baking takes about 45 % of that 6 % away.
- budget.py, flag off → `QS='&bake=1'` (same build): ge-living 2.78 → 2.73, ge-terrace 1.14 → 1.13, ge-lounger 2.24 →
  2.19, ge-sofa 2.63 → 2.58, ge-bed 2.12 → 2.05 (noise ±5 %, but every view moved the same way). Still FAIL, as before:
  8 point lights (cap 6), 381-535k triangles (cap 350k), up to 185 calls.
- Draw calls +1 per receiver batch that is split (2 in all, one per eye in view); triangles unchanged (the split moves
  triangles, it adds none; the counts vary from load to load by a few hundred with the random bouquets); shader programs
  +2 (194 → 198/199 with their capture variants), compiled at load by `warmUp`: `QS='&bake=1' tools/xrsession.py eiffel` (afternoon to night, 120 frames) found **no mid-session compiles** (`xrsession_bake.json`; its slow frames are the harness's shadow pass and room captures, as in every place). The maps are uploaded when their WebP decodes, before the first frame in practice; until then the split meshes draw with the batch's own material.
- Remaining expensive surfaces (from the v84 cost maps and the measurements above): the furniture and soft furnishings
  (the standard material with colour, normal and roughness maps on every pixel), the curtains, the 3-D flowers (kitLeafV,
  geFlowerV), the city and the tower through the doors, 535k triangles. To make baking pay, the receivers have to become
  most of the room: ceiling, mouldings and beads, cornice, the bedroom, then static furniture on a cheaper material
  (baked light x colour map, no per-pixel lights: the "lite standard material" the budget notes ask for).

## Regression checks (this branch, final build)
- `fallback_check.py` PASS; `flagoff_check.py` within load-to-load noise; xrsession with the flag: 0 new programs.
- `tools/check_place.py eiffel`: 0 errors (the two turn-down warnings were there before: the suite has its own `geSetTD`).
- `PLACE=eiffel test.py checks`: overlap, coplanar, blocked, route and tour clips, unreachable all 0.
- `tools/qa_all.py paraty` (another place, after the engine edits): boots, no errors.
- budget.py with and without the flag: above (FAIL, as main).

## What I'd do next
1. ChatGPT: less grain, sun-bounce keys, more receivers (`BRIEF_FOR_CHATGPT.md`).
2. Claude: a "baked-lite" material for static furniture in the headset (baked irradiance x albedo, sun shadow only,
   no point lights, no room capture diffuse), which is where the frame time is; then budget.py on the full room.
3. Ollie: one look at `?bake=1` on the phone and the Quest (only after the two above, so it's worth his time).

## Files
- `src/18_bake.js` (engine), `src/135_ge_bake_data.js` (generated), hooks in `src/15_main_staged_loading_loop.js` and
  `src/15_xr_switch.js`, `build.py` (`EXTRAS`).
- `tools/bake/`: `export_receivers.py`, `bake_cycles.py` (Blender 5.2.6 LTS via `pip install bpy`, CPU), `encode.py`,
  `calibrate.py`, `abviews.py`, `bench.py`, `flagoff_check.py`, `fallback_check.py`, `harness.py`.
- `tools/budget.py` and `tools/xrsession.py` take `QS='&bake=1'`.
- This folder: the reports (`*.json`), the atlas comparisons (`atlas_*.png`), the A/B renders (`ab/`).
