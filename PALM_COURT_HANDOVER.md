# The Palm Court (1895) — integration and budget notes

## Creative direction
Ollie's approved concept is an expansive Victorian private conservatory during a summer thunderstorm: warm amber lanterns, ivory iron ribs, lush foliage, a floral wicker settee, tea and a book, cool rain-streaked glazing. This implementation is an original 12 × 19.2 m rectangular glasshouse with a 7.4 m vault, two seating nooks, a continuous central promenade and closed garden doors. It is not a reproduction of the concept pixel for pixel. The exterior is a dark estate garden. Default dusk (20.8 h), rain, time paused; normal Places time/weather UI remains available.

## Budget design (v84)
- Hero views: entrance, tea settee, overhead vault, reading bench, garden doors. Central aisle remains open. Close plants have curved real geometry (palm leaflets, fern fronds, broad leaves, petals, vines), not cards.
- One large see-through material: a single merged rain-glass mesh with one scrolling texture lookup. Exterior engine rain lines may still render beyond the cover. No large transparent halos, water or secondary sky dome. Rare lightning is a line mesh and a light/sky uniform pulse, not a fullscreen postprocess.
- Two point lights at the seats; remaining lanterns emissive with existing cheap floor pools. No room reflection capture. Far garden is cheap instanced opaque silhouettes, no triplanar shading.
- Material source: deterministic small canvases for floral upholstery, wicker, limestone, rug and rain; no new external assets. Engine shaders for solid materials; one Lambert vertex-colored foliage mesh. The floor is matte rather than mirror-wet, as the interior is sheltered.
- Planned cap: 13.9 ms per frame at Quest 3S full scale 72 Hz, <=350k triangles, <=150 draws, <=4 point lights. Geometry headroom is not evidence of pixel cost.

## What is checked (15 Dec 2026)
- Source parsed with JavaScript Function constructor, registration verified in build.py.
- Executed the actual source's five scene stages and static merge with repository vendor Three.js r128, actual src/04_build_helpers.js, kitP and kitRoundTable; canvas, texture generation, material patch and lathe helper mocked. This is a CPU geometry test, not a browser/render test.
- Final constructed scene: 101,556 triangles including all exterior instancing; 27 direct scene geometry draws (21 merged material batches; excludes shared engine sky, rain, shadow passes, pools/other engine objects). Zero non-finite position values. Two declared point lights.
- All five spot approach coordinates passed collider/radius checks, as did 17 samples along x=0 from z=-8 to +8. This is not a continuous pathfinding test or a visual overlap test.
- Storm update triggered a 0.64 flash, decayed to zero, and disabled rain-glass streaks with the engine rain value set to zero.
- No WebGL screenshots, actual shader compilation, full app build, audio audition, z-fight/preflight, or budget.py measurement have been run here. Do not publish until those pass.

## Claude integration
Branch lab-place-conservatory based on main v84 (8e7f9d0). Changes to build.py are only GROUP and PLACES registration; source is src/120_pcv_conservatory.js. No main merge or live artifact publish.

1. Rebase on main and check module number 120 is still free. Build with tools/build.sh.
2. Inspect the actual rendered geometry at all five spots in rain at 20.8 and 23.5 plus a daytime view. Check seat/table proximity, floral print and stone UVs, plant silhouettes, glass rain orientation and transparency, roof against the sky cache, lantern pools, and any z-fighting around the fanlights and door panels. Run preflight and zfight. Do not confuse the approved concept render with actual scene output.
3. Add conservatory to VIEWS in tools/thumbs.py and generate thumbs/conservatory.webp from the scene (not the concept). Rebuild.
4. Run python3 tools/budget.py conservatory and adjust per-pixel cost until it passes. Then ask Ollie for one real Quest Performance test from the start seat, per v84. Check weather changes, audio volume/muffling and lightning timing on device. If engine rain and custom roof layer are too costly, keep the glass layer and reduce outside rain lines for this location.
5. Integrate and publish via the existing Places process only after the gates pass. No global engine changes required for the initial module.

Known visual differences from the concept: fewer blooms, no classical figurative statue (urns instead), a simplified patterned rug and wicker furniture, no fully reflective indoor floor, and restrained lantern lighting. Refine against the real screenshots, not speculative detail additions.
