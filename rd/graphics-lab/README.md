# Places Graphics Lab — R9
Pilot: La Suite Gustave Eiffel, living-room production method. This is a standalone technology proof, not a replacement place or a render of the actual suite. No production engine changes. The main branch is untouched.

## Phone-first run
The repository is private. GitHub Actions can consume included minutes or paid minutes if enabled. Confirm allowance/billing first. To start a bounded CPU-only test, create or edit `rd/graphics-lab/RUN.txt` on branch `rd-graphics-lab` (any new text, e.g. run 1) using GitHub's mobile web UI. The push starts **Graphics Lab / Blender smoke**. The workflow is deliberately not triggered by changes to code alone. Branch-only workflow_dispatch may not be available until present on default branch, so use the marker. No Patch credentials, paid GPU, Fal call or secrets are needed. The workflow times out at 15 minutes; private runner usage is not guaranteed free.

Download `graphics-lab-smoke` from the run: open `review.html` in a browser for embedded images and a JSON report; open `viewer.html` for a standalone embedded Three.js r128 model preview with drag-to-look and day/night buttons; day/night GLBs and baked PNGs are separate in the archive. These are Blender outputs, NOT actual Places renderer screenshots. This is a CPU smoke test. If it fails, inspect log; do not call it ready. The gallery and viewer are embedded and require no network after download. Viewer generation uses npm three@0.128.0, but runtime loading on a phone is not yet verified.

## What the prototype checks
- Install Blender from Ubuntu packages and record version.
- Create a compact Paris-inspired test room in meters, with bevelled panels/furniture, static near geometry, two light states and one atlas.
- Cycles offline diffuse baking (direct + indirect + colour), separate day/night states; same mesh UVs and pose.
- Export two GLB files with embedded baked textures and KHR_materials_unlit; verify topology, primitive count, UVs, texture embedding, unlit extension and identical mesh geometry across states.
- The render comparisons are offline reference renders, not runtime equivalence. The maps are prelit diffuse, not physically reusable irradiance. No runtime dynamic reflections/weather yet.
- Asset allowance for this standalone test: <=25k triangles and <=4 primitives, not the full location budget.

## Full suite design gates
1. Baseline actual `eiffel` using tools/review_place.py and tools/budget.py from the same commit, with matching spots/time/quality. Repo historical range 1.15–2.8 budget (not a new measurement). No usage ranking available.
2. Next: export real static room geometry from Places, preserve metric UVs/colliders and names. Bake separately with UV atlas, avoid overlaps, correct coordinates and texel padding; test linear colour and exposure. Do not treat the test room as the actual suite. Existing views, outside, weather, navigation and sound stay unchanged.
3. Load assets using a pinned r128-compatible importer or an explicit mesh/atlas adapter. For fully prelit diffuse do NOT add ordinary scene light on top; test an unlit shader with day/night blending and exposure, then add only justified dynamic specular and interactions. A later true irradiance atlas can retain base albedo and independently blend sky and lamps; don't double-count existing AO/bounce. Start with one room and a feature flag, original fallback.
4. Render actual app A/B from every spot and time, check shadows, seams, light leaks, navigation and close-ups. Real geometry within reach; no camera-only projected illusion. No extra lights after warmup. No extra large transparent layers.
5. Pass tools/budget.py: <=1.0 estimated, <=350k triangles, <=150 calls per eye, <=6 point/spot lights; verify full-resolution Quest 3S at 72Hz (13.89ms) with actual cost map, no shader compilation stalls. Run static/geometry checks and review all sheets under AGENTS.md. No merge until all gates pass.
6. Fal is optional for hero props; keep the five free generations until there is a reference and asset budget. For every generated model verify license, mesh/material counts, silhouette, UVs, scale and mobile cost. No paid service without approval.

## Status
Infrastructure and a prototype script only. Blender execution, artifact inspection, standalone viewer execution, actual app import, full suite redesign, real GPU timing and visual acceptance are not yet verified. No claim of improved production graphics.
