# R2 — Automatic pre-flight checks
**Result: implementation committed; Parked for browser acceptance (0/3 historical scene regressions run, local WebGL2 unavailable).** No production code, place files, or live app changed. No Ollie headset test required. Run against latest main after porting these tools.

## Run / API
From checkout root, with Python Playwright, NumPy and Pillow and Chromium installed:
```sh
node tools/rd/preflight_test.js
python3 tools/preflight.py --self-test
bash tools/build.sh
python3 tools/preflight.py santorini
python3 tools/preflight.py riad --regression --out /tmp/rd-regressions
python3 tools/preflight.py santorini --regression --out /tmp/rd-regressions
python3 tools/preflight.py eiffel --regression --out /tmp/rd-regressions
```
CLI writes one summary + at most 39 ranked candidates (nearest spot and evidence filename) and report.json, images in /tmp/preflight/PLACE. `--fixture winding|cushion|door` adds a generic synthetic scene fault; `--regression` mutates a disposable copy of the selected built bundle: stRoundWallG reverses side indices; grRest lowers the intended seat contact from -6 to -45 mm; geFoyer moves its real console to the hall opening. These are equivalent reintroductions, not exact historical release source. Anchors fail closed if changed. No source modification. Copies cleaned in finally. Core API: geometry(parts), doorway(grid,objects), cards(items,seats), fringe(RGBA,w,h), rank(issues,spots); scene collector adds collect() and faces(maxMs).
## Coverage and risks
- Premerge Builder.build/mergeStatic instrumentation in temporary QA HTML preserves primitive bounds; checks small named parts against support tops (>5 mm float / >15 mm sink), cushion-back overlaps and furniture crossing thin wall planes (>20 mm). AABB and name-based candidates, not exact mesh intersections. Intentional assemblies, hanging objects, sloped/rotated furniture may cause false positives; unsupported geometry or material names can cause misses.
- Structural nav approximation restores cells blocked by nonstructural collider circles/rects, detects bottlenecks opening at both ends and furniture within 0.9m. May confuse narrow corridors with doors; no guarantee of detection when nav grid has no passage even after restoration.
- Red/green gl_FrontFacing diagnostic from each spot in six directions; IDs encoded in back-face pixels, double-sided/back-side-only surfaces not flagged. Excludes transparent/cutout/custom-shader meshes and some material arrays; diagnostic coverage/time cap reported. Back of an intentional one-sided plane is a candidate, not definitive inversion.
- Cut-out pale edge fraction, downward headset-density view autocorrelation (not masked to floor; periodic rugs/geometry may be flagged), camera-facing card attributes/name heuristic with 2.4m spacing and 6m seat thresholds. No guarantee of all custom card shaders recognized.
## Evidence and cost
Actual tested: final JS core fixtures passed 8 candidate classes plus negative controls and 39-row cap in V8 (source syntax also parsed); independent execution of same Python ACF algorithm: periodic peak 1.00004 at 32 px, random .02134, flat ignored. No actual current-place crops or regression screenshots: local /usr/bin/chromium with --use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist returned null for WebGL2 on Dec 8. Browser harness is unexecuted end-to-end; Python entrypoint itself not executed from full checkout here. CLI uses 412x860 phone and 960x720 downward view, 36° vertical FOV; diagnostic passes 192², optional crop. Missing crops/partial coverage explicitly reported. No runtime cost by design: zero production draws, triangles, textures, shader programs or load time added (tools only). Offline diagnostic cost unmeasured; face scan budget 45s, floor/crop soft cutoffs 150/170s from startup; individual blocking calls can exceed cap. Full boot may take 1–3min or more; fast synthetic self-tests intended under 3min. Do not invent SwiftShader or device timings.
## Claude integration
Copy tools/preflight.py and tools/rd/preflight_{core,scene,test}.js only; no engine hooks or place edits required. Run regression and clean variants and check expected finding type/material/location, nearest spot/crop, coverage, false positives and runtime. A clean run is not proof of no bugs. Acceptance remains 0/3 real regression scenes and 0 actual current-main scene reports verified here; after successful runs tune false positives and ensure readable <=40 lines. Do not change places automatically from warnings.
