# First Light, Göreme

## Design and rendering plan

The imagined suite opens towards the east across Göreme on 24 April (day 114). The floor is at y=0 and the negative Z axis points to 68°. First sunlight breaks to the right of centre. The camera stays anchored as a balloon clears the rim of the valley. The starting view and breakfast table are composed for portrait as well as a landscape field of view.

* At breakfast, spend the detail on the tea glass, tray, bread, fruit, woven kilims and lamp. The table and an opening in the cushions lead the eye through to the nearest balloon.
* At the window, the carved arch, cushion and lantern frame the valley. Keep the opening clear of glass.
* At the bed, spend the budget on bed linen, fire, carved stone, copper and brass. Use the existing room daylight and contact shadows. Give lamps independent controls. Plan for four lamps and the fire at most.
* At the pool, water is the only large translucent surface. Use the shared sky, a small rippling surface and a steam effect.
* Use merged, vertex shaded geometry for the valley, eroded tuff and houses. Use an instanced low detail balloon fleet with a separate high resolution, fluted, stitched envelope for the closest flight. The distant layers should not incur the cost of standard materials. Check each eye against 350k triangles, 150 draw calls, six lights and the 13.9 ms target.

The design follows the real terrace, valley and early flights around Göreme. The hotel, flight paths and skyline are an interpretation. Pillows, tapestry, limestone, travertine, olive, walnut and metals reuse the project's own assets. No extra texture sheets needed.

## Review status

Work in progress for a physical Quest 3S check. The new place is in Grand rooms with **Show draft places** enabled. Use `#cappadocia` to enter directly. Main and the shared engine are unchanged. [Place review for this branch](https://github.com/trimbaland/Places/actions/workflows/place-review.yml?query=branch%3Alab-place-cappadocia) produces the full-sized sheets in `review-cappadocia`.

To replay the flight, open Sit, choose Breakfast or Warm pool, then Over 10 minutes or Over 20 minutes. The 70 balloons rise at different times and stay on the ground during rain. The close basket crosses the terrace roughly 6 minutes 16 seconds into the shorter experience. At a fixed time the balloons hover and fire their burners. Overhead on a flat screen is an explicit upward still view from either outdoor seat. During playback and in XR, look up yourself. The camera never flies.

## Render notes

I used the Santorini and Rome terrace sheets for comparison. These are style and scale guides. The individual views have no one-to-one hotel photo matches. Two local passes through the real browser app used the review tool at reduced resolution and fewer settling frames. Each pass covers all eight viewpoints looking ahead, behind and down, in afternoon, sunset and night light. Sunrise needs a separate review because the standard afternoon sheet skips the flights.

| View | What changed after the first pass | What still merits a look |
| --- | --- | --- |
| Threshold | Replaced the mottled walls with lighter limestone and baked the vault shadows. | The rocks above the town still look more regular than real eroded tuff. |
| Breakfast | Fixed the distorted tray grain, reduced the flame wash and separated the nearest balloons in portrait. | The fruit and bread read more simply up close than the woven surfaces. |
| Rooftops | Corrected the valley floor, broke up the roof colours, added rock texture and brought back the lights at night. | This is the most stylised view. The window shapes repeat and the lanes could use more detail. |
| Pool | Improved the stone rim, the terrain beyond it and the glow at water level. | The highlights are approximations. Check shimmer in motion on the headset. |
| Courtyard | Lightened the arch surrounds and added indirect light around the doors. | The open paving in the centre is intentionally clear for walking. |
| Window | Raised the seated eye, kept the arch in frame and improved the view across the water. | The olive branches by the bath are sparse when looking back. |
| Suite | Added the warm pools of light, separated rug layers and softened the stone. | Inspect the narrow bright strip where the rear wall meets the floor in afternoon sunlight. |
| Bed | Adjusted eye height and turned the opening view towards the fire, window and doorway. | Looking straight behind is mostly headboard and cushions. The sunrise is best outside. |

## Local checks

- The app build and JavaScript syntax checks passed. The place checker found zero errors and zero warnings. Browser QA loaded all 29 lightmapped receivers, 142,773 triangles, with no console errors. This receiver count is separate from the per-eye totals.
- Navigation checks found zero floating, overlapping, coplanar, blocked, route-clipping, tour-clipping or unreachable cases. The seated eye is 73.2 cm above the divan, 74.7 cm above the window cushion, 74.5 cm above the bed, and 74.6 cm above the submerged bench. The water is 56.5 cm below the eye. The breakfast table is 48.2 cm below the eye.
- A 412 × 860 Chromium phone view booted as a standalone file. Exercised all four seat choices, all seven fixed time choices, audio initialisation, fire action, weather, the opening and end of both timers and the overhead pass. Timer checks advanced the clock in steps. No device playback or listening assessment is implied.
- The second depth scan returned three 16-bit warnings among its 80 largest pairs, down from sixteen. These concern the underside of the pool rim, overlapping leaves and the underside of a sill. No coplanar pair was reported in that sample.

## Recovery pass (26 December)

Recovered the uncommitted lab branch rather than rewriting the scene. The
previous pass's diffuse-material and balloon-LOD changes were retained. This
pass partitions valley geometry into eight azimuth sectors so that culled
sectors do not submit their buildings and trees in every eye, adds varied
nearby roof coping and parapets, and antialiases thin balloon bands. No shared
engine modules, seat coordinates, navigation, controls or existing location
modules were edited. The valley is not part of the baked receiver atlas.

The static checker reports zero errors/warnings and the recovered version
built with JavaScript syntax checks. The local Chromium launcher points at a
missing executable, so browser runs cannot be repeated locally in this
session. The earlier renders and checks described above are historical, not
evidence for the new changes. The lab branch review now adds a sunrise sheet,
runs the eye budget at the opening hour, and checks all 70 balloon transforms,
weather gating, seat/navigation integrity, baked receivers and place swapping.
All browser results, including the three previous depth warnings, remain
unverified until the workflow finishes. Do not merge or publish to main yet.

### Claude polish list / headset checks
- Rooftops: compare sunrise and afternoon renders for roof variety and visual
  continuity after sector batching. Check that the added roof details do not
  add an unacceptable draw-call cost.
- Bedroom, doorway and window: confirm the new budget is <= 1.0 at sunrise;
  if not, examine baked diffuse shading before further geometry reductions.
- Inspect the three previously flagged depth pairs using the new depth log;
  do not move baked geometry without regenerating or validating the atlas.
- Breakfast and pool: inspect the two overhead images, and run both sunrise
  timers in the headset with hands only. Look up naturally; the camera should
  not move on its own. Run Settings > Performance test at breakfast, bed and
  window. Check rippling water and steam for shimmer.

## Continuation pass — automated regression evidence (26 December)

The scene under review is unchanged by this pass. Added a fast, reproducible
Node regression (`node tools/qa_cappadocia_cpu.js`) using the shipped Three.js
and actual valley, fleet and headset input code. It passed: 70 unique flight
positions at five times, all moving, hidden in rain/snow/showers/night and
restored at sunrise; synthetic hand-only pinch/poke, weather, breakfast/pool
selection, overhead time, confirmation before switching to Santorini, and panel
hide. This does not emulate real headset tracking or rendering. Shared XR
maths (2,000 random offsets) also ran with a maximum error of 7.11e-15, and
`tools/preflight.py --self-test` passed (diagnostic self-test only).

CPU frustum estimate, valley meshes **only**: 87,958 triangles split into 31
material/sector batches. Across the eight forward viewpoints, 1–28% of valley
triangles are culled (18–24 submitted valley draws). The previous four
material-wide meshes had fewer draws but no equivalent sector culling. This
trade-off is not proven to improve Quest frame time, so no additional geometry
or bake changes were made without browser evidence.

The first review [run 51913004688](https://github.com/trimbaland/Places/actions/runs/51913004688)
passed setup/build and was still rendering when checked. The updated review
now measures every one of the eight target viewpoints at sunrise while keeping
Aurora at its original 16:00 reference time; otherwise the sunrise override
also changed the calibration scene. The updated workflow runs the fast
regressions and schedules preflight separately. New browser results, visual
inspection, actual performance and physical hand tracking are still outstanding.
Do not merge until the review and preflight artifacts have been inspected.

## Visual polish pass — 26 December (round 3)

Reviewed the actual 98 screenshots from [run 51913004688](https://github.com/trimbaland/Places/actions/runs/51913004688): four 24-view sheets and the two overhead balloon shots. Preflight from [run 51915367417](https://github.com/trimbaland/Places/actions/runs/51915367417) completed its 48 face and eight floor views; its candidate list is advisory. The prior review had three conservative 16-bit depth warnings, including two hidden underside pairs. The current pass is deliberately incremental, not a scene replacement.

| View | Round 2 finding | Round 3 change to verify in the next real renders |
| --- | --- | --- |
| Threshold | Strong balloon composition, orange wash | Moderated warm grade and valley rim lighting |
| Breakfast | Strong framing, opaque orange tea, repetitive village | Darker tea, varied roof and aperture silhouettes, gentler dawn colour |
| Rooftops | Toy-like houses and abrupt far horizon | Continuous outer terrain ring with a low opening towards sunrise, varied near roofs, arched/mixed window sizes, fewer repeated distant windows, rilled asymmetric tuff |
| Pool | Excessively bold tiles, highlight shimmer possible | Smaller neutral-teal tile repeat, softer water highlights and colour, 2 mm corrections to hidden base/end undersides |
| Courtyard | Repeated floor, terrain gaps behind arches | New terrain ring and village variation; floor repeat remains |
| Window | Bright rug seam, thin olive crowns | Olive crown infill, 2.5 mm correction to hidden arch post underside and 2 mm at sill ends; rug seam still requires inspection |
| Suite | Overbright bedside lighting, rear floor strip, sparse bath tree | Reduced bedside light and decorative pools, extra 3-D olive leaves; floor strip still requires inspection |
| Bed | Bright pillows, repetitive blanket | More restrained dawn grade and bedside light, no pillow or quilt topology changes |

Baked receiver topology and the existing atlas file are retained. The hidden underside and sill-end adjustments move vertices by at most 2.5 mm (within the 3 mm atlas position tolerance); the actual 29-receiver attach must still be confirmed in-browser. The extra 270 olive leaves are one separate non-baked batch, 2,160 triangles, no extra light or collider. The tiny terrace lavender leaf depth candidate has not been edited because doing so blindly could invalidate the baked foliage and introduce other overlapping leaf pairs. No change to flight transforms, seats, tour, navigation, hands, other places or shared engine. No new texture source; remaining breakfast food, rug tiling and backface candidates are not claimed fixed.

Fast regression: closed 196-vertex far rim (minimum 30.3 m; low opening at sunrise), finite geometry, 89,412 valley triangles versus 87,958 before (+1,454), 31 valley batches unchanged. All eight forward frusta cull some valley geometry. All 70 distinct moving flights and weather gating pass; synthetic hand-only pinch/poke, seat/time/weather change, confirmation and panel hide pass. Shared XR maths max error 7.11e-15. Static checker: 0 errors/warnings. These are CPU checks, not rendered QA or physical Quest performance. New review must render all views and overhead, verify bake attachments and foliage batch, rerun depth and navigation, swap and all eight budget views. Local browser binary remains absent; the GitHub workflow is required for actual screenshots. **Not ready for merge or headset sign-off until the evidence is reviewed.**

A follow-up source-geometry scan reproduced the two relevant close-pair regions with the real shell/pool builders and the existing depth scanner, excluding unrelated furnishings and lights. The initial pool-side edit made a side/end gap narrower, and a second sill/post side pair still remained. The final patch instead lowers the hidden base underside 2 mm, raises the end undersides 2 mm (side walls unchanged), extends the hidden arch post 2.5 mm and shortens the sill 2 mm at each end. The fast CPU suite now checks actual pool bottom coordinates and scans both regions: each candidate group minimum is 4.5 mm. This is a targeted pre-bake check, not a clean result for the full scene. The full browser depth scan, all baked receivers and the lavender pair remain to be verified.

## Round 4 — targeted regression and water pass (26 December)

Round 3 run [51918245919](https://github.com/trimbaland/Places/actions/runs/51918245919) finished with all eight budget views passing (worst 0.80, bed; max 270,520 triangles, max 83 calls, five lights). All 29 baked surfaces attached; all flight/navigation checks passed; scene error log was empty. Review failed overall on the remaining west lavender near-depth pair (2.8 mm against 2.9 mm conservative 16-bit threshold) and undefined-map warnings on swapping. Reviewed all four 24-view sheets; the dawn atmosphere and textiles are good, daytime skyline remains too simplified, night interior light pools still look too circular, and the water reads geometric. The hand-only controls, all seats, flight, navigation, atlas and existing location modules are unchanged.

This pass inspects the actual source foliage triangles in a 10 cm region around the reported pair. Only a confirmed nearly parallel pair with a substantial projected overlap and separation 2.2–3.2 mm is eligible. It moves one whole source piece by 1.25 mm along the separating normal, retaining its vertex count, indices and RNG sequence. The synthetic test proves this operation, not whether the browser finds the exact original pair. The flight report now records `lavenderDepthFix`; full-scene depth and all 29 bake receivers must pass. Optional ungenerated shared maps explicitly use null, the same default that Three.js used when warning about undefined; generated textures and material settings are retained. The warning gate remains strict. Replaced the pool's orthogonal wave pattern with two non-axis-aligned waves and adjusted the glint/Fresnel response; no new texture samples, draws, geometry, lights or transparency layers. No new location modules or input changes.

Local fast regression, static check, XR maths and preflight diagnostic self-test passed. Browser and real headset validation remain pending; the local Chromium executable is absent. Review the new run at all eight viewpoints in four lighting conditions plus both overhead views. Compare water with the Round 3 pool shot, recheck lavender, swaps, bake and budget. Do not call this visual pass finished until current in-engine renders have been retrieved and inspected. Distant village, lamp hotspots and breakfast detail remain polish candidates; no claims they are fixed in this pass.

## Round 5 — exact depth diagnosis and nearby village materials (26 December)

Retrieved Round 4's actual artifact [17919172107](https://github.com/trimbaland/Places/actions/runs/51962823584/artifacts/17919172107) and inspected all 96 views plus both overhead images. R4 passes eight eye budgets (worst 0.79), all 29 bake attachments, flight, navigation, swaps and preflight; the full review fails one group in the 16-bit depth scan. The latest visual findings and priorities:

| View | Round 4 review finding |
|---|---|
| Threshold | Strong sunrise framing; stone arches are legible, but toy-like roofs and plain cone silhouettes dominate once the balloons leave. |
| Breakfast | Tray has interesting engraving, but bread, tea and fruit look like smooth models; uniform roof line behind. |
| Rooftops | Most urgent gap: similar tall block houses, blank flat roof structures, shallow window reveals and visibly unoccupied terraces. |
| Pool | Pattern is too assertive, ripple edges fairly regular; overhead view should stay clear. |
| Courtyard | Stone arcade has a good layout; the exterior city needs deeper material detail and planting. |
| Window | Thin olive leaves and dark branches, bright floor seam, overly regular pool reflections. |
| Suite | Overly circular light pools at dawn, sparse olive, contrast between very bright pillows and flat rear wall. |
| Bed | Good view across fireplace and arches; patterned fabric, false-looking fold and sparse upholstered layering. |

Opened the actual existing picker renders (tools/thumbs.py generates them from the app) for Country House, Grand Riad and Eiffel: even at 480 x 300, Country House shows detailed fireplace, soft furnishings and believable prop placement; Riad's layered arches and material borders and Eiffel's detailed distant skyline read much less like simplified models. These older thumbnails are qualitative reference only, not a matched comparison of this build. A separate branch-only CI benchmark now renders nine 960 x 720 full frames of Country House and Riad at comparable relative times using the same build and real app, without modifying their scenes.

The narrow depth fault is now reproduced in Node with **the real seeded terrace geometry**, shared kit, shipped Three.js, and the original zfight algorithm with per-triangle diagnostic IDs. The 402-pair, 0.0536 m² group at [-3.91,.39,-.73] reproduces exactly: min 2.771 mm, source piece 477 (west lavender piece 107), triangles 3 and 8. The two faces belong to the same 2 mm tapered hexagonal blossom stalk, not separate leaves, explaining R4's zero corrections. Widened the 17 matching thin stems radially 1.42x (max vertex movement 0.840 mm, below 3 mm atlas position tolerance). The source geometry scan's min becomes 3.935 mm, with unchanged indices, vertex counts, non-target plants and RNG; no depth threshold changes. The test deliberately reproduces the failing baseline before asserting the correction. Browser must still confirm the full baked scene is clean and logs exactly 17 corrected stems.

Visual pass is restricted to the unbaked nearby village: metric face-projected existing limestone photo grain, derivative-antialiased staggered stone courses on vertical faces, less uniform attic widths and heights, a few inhabited roof terraces with cedar shelter frames and benches. One texture read in the new masonry shader; distant terrain retains its cheap path. The valley-only CPU geometry is 89,748 triangles (R4 89,412) and 38 batches (R4 31); best frustum separation offsets the added draw batches (28 max sampled forward views vs 24). Hard app budget and depth gates unchanged. No other location, light counts, seat coordinates, navigation, flight or baked light assets changed. Existing bare-looking foliage, breakfast foods, pool tiling and bedroom light/linen remain open.

Local checks: fast CPU regression (including exact seeded source pair), shared synthetic hand regression, place checker and XR maths passed; local browser binary missing, so shader compilation, full depth, 29-receiver attach, static geometry after baking, actual screenshots, benchmark comparison and full budget are pending CI. This is **not** a finished visual pass or headset-ready build. Review the current run's 98 actual images and nine benchmark frames before further changes.

## Round 6 — realism pass (27 December 2026)

The R5 full review and recovery checkpoint are green. R6 is a small, deliberately geometry-preserving visual candidate, not an approved render: the pool surface uses the shared sky reflection (cached cube in WebGL2) and derivative-filtered metric ripples, more opaque water and subdued lantern reflection. Interior lamps ease off in daylight and retain the original late-night maximum; the exterior lanterns are unchanged. Nearby village masonry has stronger stone variation and course definition with additional roof pigment variation. Seeded town footprints, geometry, baked receiver meshes, seat and hand-only interaction code are unchanged. The CPU test now loads the actual shared sky GLSL constants and checks the existing water plane, derivative flag and sky reflection shader, in addition to the prior tests. Valley geometry remains 89,748 triangles in 38 batches. Static checker, CPU suite, XR mathematics and complete app build pass locally. Chromium's executable is missing locally, so the real browser render, depth, preflight and full budget are pending GitHub Actions. Inspect actual R6 skies/reflections and daylight interior against R5 and benchmark artifacts before accepting; specifically check over-bright pool, night reflections and ripple aliasing. Do not equate simulation with physical Quest testing.

## Round 7 — landscape and architecture rebuild (27 December 2026)

Ollie's feedback: the mountains look like little cones, and the buildings need to look much better. Inspected the actual R6 hero pool/sunrise and village/afternoon frames from [run 52083235900](https://github.com/trimbaland/Places/actions/runs/52083235900), plus the earlier supplied sunrise/afternoon review sheets. The problem is structural, not just texture: separate radial cones dominate the vista and the foreground reads as an artificial collection of tall rectangular apartment blocks. Make the geology and settlement the priority before another furnishing/material pass.

* Replaced the old 14 hand-placed plus 145 potential distant radial chimney positions with 32 broad, asymmetric, rilled escarpments, cliff shelves and varied talus shoulders in the continuous basin. Only six smaller, capped fairy chimneys remain; the low dawn opening is reserved. Four actual cave mouths cut into steep, viewer-facing rock cells have stone returns and recessed backs. The terrain uses coherent height/material variation and continuous metric-like surface UVs rather than sheared world coordinates; one existing limestone sample, no new texture or lamp.
* Rebuilt the nearby settlement at lower, staggered scales with 17 substantial near houses and 194 simplified farther dwellings/reserved footprints. 171 openings in near wall meshes include real arch/rectangle holes, deep reveals, stone sills and doors/windows behind the wall plane. Some terraces have pitched rooflets, side copings, pergolas, seats and pots; three lanes follow the ground at the viewer's feet. Rejected randomly placed dwellings intersecting one another or a steep rock face. The valley-only CPU estimate is 79,501 triangles (R6 89,748; -11.4%) with 33 material/sector batches (R6 38), 25 max forward-frustum submissions. Tree positions now avoid occupied and raised-rock sites. These geometry counts are not a device performance result.
* Source regression tests enforce the ridge/house/opening counts, the existing hard triangle and batch caps, finite coordinates, the low sunrise opening, and use actual raycasting through a front doorway to its recessed backing. The closed 196-vertex far rim has a minimum 30.1 m. All existing 70-flight, synthetic hands, pool shader, seeded lavender depth, shell depth and optional map tests still pass. Static place check: zero errors/warnings; XR maths and preflight diagnostic self-test pass.
* Only unbaked valley geometry and its materials changed; no baked receivers, atlas, hotel shell/rooms/furnishings, time-of-day, weather, flight transforms, seats, paths in the walkable hotel, controller-free input or shared engine changed. A new complete browser review is required. Specifically check all horizon silhouettes and sunrise gap (including overhead flight), the actual village/afternoon and edge looking down shots, visible lane/house foundations, roof winding, cave mouths, night windows, and compare the latest actual frames against R6 and the benchmark. Confirm all 29 baked attachments, full conservative depth scan, preflight, navigation/swaps and budget. Do not equate the CPU ray test with visual fidelity. The local browser executable is absent; the review workflow is the source of genuine current renders. **R7 is a candidate awaiting in-engine visual QA, not ready for merge or physical Quest sign-off.**

## Round 8 — layered rock, a grounded village (27 December 2026, Claude)

Judged from real renders of R7 (all eight spots at sunrise, afternoon and night). R7's shapes were right; the surfaces were not: ridges read as smooth cloth, houses stood on bare ground, the afternoon fire was grey, the sun leaked under the back wall, the night sky was black and at dusk the hills outshone it.

* **Rock** (`GV_TUFF` branch of the valley shader, material `gvBasin`; houses' plain parts are now `gvTown`): level ash beds in cream, rose and rust, rain streaks, clusters of carved pigeon lofts (some lit after dark), spring grass on level ground. Two reads of the one limestone photo; the rest is arithmetic behind plain tests. Ridges are finer (54 x 34), with deeper gullies shaded on the vertices, and their UVs run true to length (they cancelled out on the far slope and smeared the photo). Capstones are broken slabs, not balls.
* **Village** (`gvGrounded`): yard walls, contact shade round every house within 130 m, and the near houses' own shadows, flattened along the sun in the vertex shader (one draw, no shadow map). Shutters, sky in the panes by day, smaller stone courses, scrub kept 2.6 m apart (crossing cards on one plane flicker).
* **Suite and light:** `gvTuff.shadowSide` DoubleSide (the strip of sun on the bedroom floor), flames no longer dimmed to grey by day, a night sky lifted from black, evening haze darkens with the sky.
* **Checks:** CPU regression (caps raised: valley 125k triangles, 46 batches), `qa_cappadocia.py`, zfight (no 16-bit or coplanar pairs), swaptest, check_place: all pass, no console errors.
* **Budget:** PASS, worst 0.97 (bed), 0.49-0.87 elsewhere, 263k triangles, 87 calls. R7 measured on the same machine was 0.93 at the bed (0.79 on GitHub's), so compare like with like. The bed is the view to watch: spend nothing more there.
* **Not done:** a headset Performance test, sound by ear. Still plain: the breakfast food up close, and the far houses.

## Round 9 — the village below the terrace rebuilt (27 December 2026, Claude)

Ollie, on round 8: "you need to fix the buildings below us they look awful." The old village was box houses standing apart on bare ground. It is gone; `src/276_gv_village.js` replaces it.

* **Layout:** rows of joined stone houses stepping down the slope (`ROWS`, `LANES`), a winding cobbled street, tiled hips and lived-in roof terraces (vines, divans, kilims, washing, pots, chimneys), shuttered windows and studded doors from one canvas atlas (`gvvAtlas`), a mosque, and a far town that closes the gap to the cliffs. The hillside now falls away under the terrace.
* **Light:** sky shade and lamp light are worked out once per vertex (`aO`, `aL`), so no engine lights. The village has its own 1536 shadow map (`gvVsStep`), redrawn only when the sun moves.
* **Cost:** walls nobody can see are never built, near houses stay below the eye line, and `gvVillageCull` skips zones the parapet hides. Near things are drawn first (`gvDrawOrder`).
* **Tiles** copied from Paris, Paraty and Capri (`gv_spec.json`): ashlar, tileR, cobbleG, rubbleG.
* **zfight.py skips ShaderMaterials**, and the whole village is one: replace `isShaderMaterial` in a copy of the tool to check it. That found hundreds of overlapping corners (parapets, string courses, eaves), now pinwheeled. 23 specks are left, mostly same-coloured shutters.
* **Checks:** CPU regression, `qa_cappadocia.py`, xrsession (no mid-session compiles), swaptest there and back, check_place: all pass.
* **Budget:** PASS, worst 0.96 (bed), 0.84-0.88 door, tea, pool and window; up to 311k triangles, 96 calls, 5 point lights.
* **Not done:** a headset Performance test at the bed, sound by ear, the breakfast food up close.
