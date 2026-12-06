# Places Graphics Lab 01 — material anti-tiling

Status: experimental, NOT approved for merge. Baseline v66 (9e227abdeba479207e7830b54bd77ce2017b4984). Keep main untouched and reconcile with Claude's next release before merging.

## Collaboration boundary (Ollie, 6 Dec 2026)
Claude owns the ongoing production improvement round. Do not duplicate or supersede its work on turn-down service, exposure/colour grades, night skies/moon/stars, markers, TV standby screens, close-up plants, soundscapes, or the individual location fixes listed in CLAUDE.md (including pool appearance, steam, surf and interior detailing). Do not modify main, publish the Claude artifact, or merge this lab branch until the production round is committed and reviewed. Never overwrite uncommitted Claude work or replace a production place file with a stale lab copy.

Lab scope, in order:
1. Diagnose the reported straight plaster line with same-view A/B (unpatched baseline, anti-tiling off/on); distinguish UV discontinuity, geometry join and lighting before choosing a fix. Keep changes isolated to the experimental shader/harness; no cave geometry edits while Claude's round is pending.
2. Research opt-in texture anti-repetition, filtering and mip stability, and texture-memory efficiency using standalone test surfaces where possible.
3. Build read-only graphics profiling and reproducible A/B tooling (frame pacing, draw calls, GPU timings if supported, shader variants). No engine-wide changes without measurements.
4. Evaluate other rendering techniques in isolated test scenes after checking current main and CLAUDE.md for overlap; do not change production lighting, grading or water while ownership overlaps.

Before integration: compare against latest main; review actual changed paths and conflicting functions with Claude's published work; port only the tested lab helper and minimal opt-in hook (never wholesale replace place files); run baseline/new build and render checks, obtain headset feedback, and request approval before merging. Lab preview deployment is separate from production. User's phone screenshots show the lab can open Santorini, but do not establish which shader mode compiled or whether the straight seam is a regression.

## Audit of the committed engine
- Materials: src/02_textures.js creates repeating color, normal and roughness maps; src/18_photo_textures.js processes photo tiles; src/03_render.js patchStd supplies shared shading, site lighting, haze, grading and specular AA. Obvious periodic motifs remain a gap; CLAUDE.md explicitly lists anti-tiling as unbuilt.
- Lighting: 18_rooms_light.js already provides analytic window falloff, room/corner AO, sunbeams and box-projected environment reflections. Incremental improvement is safer than replacing the tone mapper or adding full-screen GI.
- Water: 18_sea_refl.js and place-specific shaders already use reflection scheduling and footprint fades; don't duplicate Claude's ongoing changes.
- Sky/vegetation: existing physical sky, precomputed cloud noise and coverage-preserving cutout mipmaps are substantial work; prefer scoped improvements and close-up geometry only where needed.
- XR: target 72 Hz (~13.9 ms/frame), aim below ~200 draws/eye, no new shader compilation mid-session. Existing tests are software-rendered proxies, not Quest GPU measurements.

## Experiment 01
src/18_antitile_lab.js wraps the existing material compile hook on two Santorini cave plaster materials only (stPlas, stPlasShell). URL query antitile=0 or antitile=1 enables the pilot; without either the ordinary production shader remains unchanged. Only WebGL2, opaque repeat-wrapped color/normal/roughness textures with tangent-space normals qualify. Three lattice vertices carry deterministic offsets, cubic normalized weights, explicit UV gradients; color is decoded before blending; normal/roughness use the same offsets; reuse blended normal in existing Toksvig calculation. No additional geometry, textures or draw calls expected; 3 reads instead of 1 per map in B (9 vs 3 for the three maps), and additional ALU. No rotation, histogram-preserving blending, or guarantee of improved appearance. Do not apply to patterned carpets, regular paving, directional grain or clamped images.

## Reproduce
From this branch in a full checkout:
1. node tools/antitile_test.js
2. bash tools/build.sh
3. Serve dist over HTTPS (localhost for desktop testing). Open index.html?antitile=0#santorini and index.html?antitile=1#santorini. Check window.__labAT.installed includes stPlas and stPlasShell. Use window.__labAT.set(true/false) in the desktop console for same-program comparisons. No production URL has been published.
4. Compare identical close and wide cave views at day, sunset and night. Inspect wall contrast, blur, lattice seams, normal highlights and flicker. Use 960px/36-degree renders to approximate headset density. Existing rv2.py hardcodes its query; a dedicated harness or manual URL comparison is needed. Check console and shader errors, then run existing layout/QA/XR session tests with the opt-in query enabled in their harness.
5. Quest: compare ordinary baseline with A and B, same viewpoint and settings, after warm-up; record FPS, late-frame share, foveation and subjective shimmer. Aim for 72 Hz and no worse visible judder; reject if detail becomes muddy, repeats remain obvious, or late frames materially increase. A/B branch compiles the same shader for both settings; also measure unpatched baseline to account for experiment overhead.

## Verification so far
- V8 checked shader text patching against the actual vendored r128 chunks, single color decode, reused normal, missing include rejection; mocked material opt-in/program key/uniform/exclusion checks and 735 lattice edge comparisons passed.
- The checked-in Node test is provided for a full checkout; it has not been executed with the real Three material objects in this session.
- Local Chromium could launch but WebGL2 context creation failed with SwiftShader flags; no GPU shader compilation, rendered screenshots, full app build or Quest measurement completed here.
- Main was independently checked at the v66 baseline after implementation. Do not call this a visual upgrade until A/B is seen.

## Lab 1.1 — seam diagnosis and performance probe (6 Dec 2026)
Phone feedback: straight line visible across the plaster. Source inspection shows stBarrelG uses arc-length/z UVs while stShapeG uses local planar metric UVs, and separate reveal surfaces use swept arc-length/depth UVs. This makes a coordinate discontinuity plausible, but geometry, lighting and material boundaries are also possible. No change to any cave mesh, lighting, tone, water or place source in this round.

Open https://places-graphics-lab.ojtrimble.workers.dev/?antitile=1&lab=1#santorini after Cloudflare deploys the branch. The LAB 1.1 panel switches in place between A (original UV sampling inside the experimental program), B (stochastic UV anti-tiling) and C (world-space triplanar projection, 3 samples per map; not stochastic anti-tiling). C uses the same world position and geometric normal weights across UV islands; normal maps are interpreted as height slopes and projected onto the world tangent plane. C is a diagnostic candidate, not an accepted fix. It can still reveal geometric normal breaks, lighting changes or repeat patterns. Compare to the truly unpatched app URL with no query. Raw colour displays only the base colour of the two pilot materials and bypasses lighting/room AO/post-processing for them; turn it off for visual evaluation. If the seam changes or vanishes in C, UV mismatch is implicated; if it remains in raw colour C, consider surface geometry/normal weights or a material boundary; if it only appears when lit, investigate normals/lighting, without editing Claude's work. Different materials outside the pilot remain unchanged.

Measure 8s records browser requestAnimationFrame intervals (mean FPS, median and p95). It is not GPU timing or headset performance, and stops on mode changes or hidden tabs. The panel lists invoked shader hooks, not GPU compile success. The added world projection and raw diagnostic share the same compiled shader; compare unpatched baseline too because the lab shader adds work. Use a stationary identical camera and lit mode for comparisons. Collapse panel for unobstructed screenshots.

Validation: full JS parsed in V8; actual vendored r128 chunk substitutions, normal/roughness/color hooks, uniform mode controls, double-sided/transparent exclusions and 735 existing lattice edge tests passed with mocked material objects. No complete build, actual GLSL compilation or live deployment check in this session: local Chromium returned null for WebGL2 and local DNS could not resolve the worker domain. User reported successful v1 phone launch, not v1.1. Verify via the LAB 1.1 label and screenshots before merging. Production branch remains unchanged. 

## Deployment checkpoint — Lab 1.2
Trigger a fresh Cloudflare build after changing the lab Worker's production branch from main to graphics-lab-v1. Expected phone preview: LAB 1.2 panel at top left for ?lab=1&antitile=1#santorini. No production changes.

## Phone validation — Lab 1.2, 6 Dec 2026
Cloudflare preview is working after its production branch was corrected to graphics-lab-v1. Ollie's Samsung screenshots show LAB 1.2, both plaster shader hooks, and a visible change when switching between the three modes and raw colour. Same-view bed screenshots show a horizontal seam in A, B and C lit, but no obvious horizontal seam in C raw colour. This strongly implicates shading (raw bypasses cave AO, normal mapping and lighting), not an artifact exclusive to stochastic sampling. Existing ST_CAVE_AO in src/62_st_suite.js has a hard switch at p.y > 1.75 (dV jumps from 9.0 to the vault distance), a concrete candidate; exact causality is not isolated yet. Recommend Claude investigate smoothing that transition in its production round; do not edit its AO/lighting from this lab. Earlier A lit phone sample: 60.0 FPS, median 16.7 ms, p95 16.8 ms, browser rAF only. B/C timing and Quest validation remain outstanding; no winning material mode selected. Keep B/C opt-in. No production changes.
