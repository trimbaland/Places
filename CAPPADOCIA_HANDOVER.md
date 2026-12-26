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
