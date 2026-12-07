# Places Graphics Lab — handover and research log

**Start here, Claude or ChatGPT. Updated 7 Dec 2026, Lab 1.7 (software GLSL depth prototype; live preview remains 1.3).**
- Branch: `graphics-lab-v1`, based on main v66 `9e227abdeba479207e7830b54bd77ce2017b4984`. Experimental only, do not merge automatically.
- Phone/desktop test: https://places-graphics-lab.ojtrimble.workers.dev/?lab=1&antitile=0&v=13#santorini
- Lab Worker is connected to this branch (not main); Cloudflare builds with `python3 build.py`. Lab 1.2 deployment and controls confirmed by Ollie's screenshots. Lab 1.3 source is committed; live deployment and device results are unverified.
- Source: `src/18_antitile_lab.js` (only opt-in lab helper/UI), two existing integration lines in `src/62_st_suite.js`, CPU tests in `tools/antitile_test.js`. No production engine, geometry, texture asset, lighting, night mode or location redesign changes. Do not copy the old full Santorini file over Claude's next release.
- Production ownership: Claude owns turn-down, colour/tone, night sky, markers, audio, TV, plants, water/location fixes. ChatGPT owns isolated material/filtering/profiling experiments. Read this branch directly from GitHub (e.g. `git fetch origin graphics-lab-v1 && git show origin/graphics-lab-v1:GRAPHICS_LAB.md`). No merge needed to read findings.
- **Action for Claude:** investigate Santorini's horizontal shading seam, not the anti-tiling code. In existing `ST_CAVE_AO` in `src/62_st_suite.js`, `float dV = p.y > 1.75 ? max(1.0 - ev, 0.0) * 1.1 : 9.0;` has a hard discontinuity; test a smooth transition in production after reviewing your own changes. Same-view phone A/B/C lit screenshots show the line; C raw colour does not visibly show it. This supports shading, but does not prove the exact expression is the sole cause. ChatGPT has NOT changed it.
- **Do not promote experiments yet:** mode B (stochastic UV) and mode C (triplanar) both render on phone, no winner; B/C performance unmeasured. A inside lab measured 60.0 FPS / 16.7 ms median / 16.8 ms p95 rAF. This is not GPU time nor Quest performance. Do not infer VR readiness. Lab 1.3 adds reversible filtering; results pending.

## Mission correction — visual fidelity first (Ollie, 7 Dec 2026)
The objective of Graphics Lab is a visibly more convincing Places, not optimization for its own sake. Treat memory and performance savings as a budget to spend on better imagery, detail and material response; combine quality and efficiency work in the same research milestone where possible. Previous memory findings remain useful but are not a visual improvement or a released budget until measured and integrated.

Next recommended experiment: isolated material-depth and microstructure comparison, on a standalone test surface under identical camera, lighting and tone settings. Compare current normal-mapped baseline to bounded low-cost relief/parallax (or a cheaper microstructure alternative), with a grazing-angle view and an oblique view. Prefer clearly visible material-specific benefits in desktop/phone screenshots and automated software renders first; later verify stereo stability, shimmer, silhouette limitations, shader cost and headset frame pacing. Keep a normal-map fallback. Do not modify existing location geometry, lighting/tone, night/turn-down service, vegetation, water, or other Claude-owned work. Research variants are not approved for production. No blanket promise of parallax quality or Quest performance. Prioritize the best visual gain per resource spent; a pure optimization should explicitly enable a named visual improvement.

## Experiment register (current)
| ID | Technique | Status | Next decision |
|---|---|---|---|
| 01A | Stochastic UV offset blending | Phone renders; not approved | Same-view performance and texture-repeat comparisons |
| 01B | World-space triplanar projection | Phone renders; seam persists when lit | Compare texture continuity only; don't treat as shading fix |
| 01C | Horizontal seam diagnosis | Strong shading evidence; exact cause unconfirmed | Claude owns AO investigation |
| 02 | Anisotropic filtering | Implemented, CPU verified, device test pending | Default vs 1x vs 4x vs max on grazing floor |
| 03 | Specular shimmer | Research only | Evaluate existing Toksvig/derivative AA before proposing additional changes |
| 04A | Texture inventory / duplicate assets | Six real modules audited; tool ready | Expand audit locally; weigh bundle tradeoffs |
| 04B | Constant roughness storage | CPU and software GLES3 sampler equivalence passed, 18 Santorini maps | Priority candidate; validate Three/WebGL and integrate only after approval |
| 04C | RG roughness packing | CPU roundtrip and software GLES3 RG8 sampling passed | Confirm WebGL2 / r128 compatibility |
| 04D | GPU timing | Research only | Read-only runtime measurements later |
| 05 | Bounded parallax occlusion mapping | CPU and software GLES3 synthetic renders passed; exact zero-height fallback | Real asset art review, Three integration, stereo stability and target GPU timing |

## Lab 1.3 — experiment 02: anisotropic filtering
Existing `dtex` in 02_textures.js sets mipmapped textures to trilinear minification and anisotropy capped at 4 by default (`MAXANISO` initialized from renderer capabilities). No global changes. New UI buttons Default / 1× / 4× / Max select texture anisotropy on the active Santorini materials stPave, stCaveFloor, stPlas and stPlasShell only. Eligible maps are repeat-wrapped, mip-generating trilinear textures. The helper deduplicates shared textures, changes the texture object's sampler setting, flags needsUpdate only when changed, clamps to supported device max, and retains original values in WeakMap. Other materials sharing the same maps (e.g. plaster-backed surfaces) can also reflect the change during the lab session; this is intentional and limited to the lab. No cloned textures or new assets. Default restores each original value; a fresh page starts at default. Use only on phone/desktop, not while immersed; reload before another location. Updating a Three r128 texture may reupload mip data, so wait for warm-up before comparing, and don't switch settings in XR. The existing mode A/B/C controls remain independent.
 
Test: open link above, use mode A and Raw colour off, look along the terrace floor at a shallow angle. Compare Default, 1×, 4× and Max with identical camera and quality; report actual applied level and device max shown in panel. After textures settle, tap Measure 8s per setting; capture rAF FPS, median, p95, and subjective clarity/shimmer. Mode A is inside the lab shader, not an unpatched baseline; use ordinary URL for separate baseline. No claim of extra resolution: anisotropic filtering improves oblique texture sampling, not source texture quality. No guarantee of improvement if Max=4 or if limited by foveation/display. Only advance if clarity improves without unacceptable cost; actual Quest testing remains required. 
Validation this round: loaded actual vendored Three.js r128 in V8 and executed checked-in test assertions using real Texture/MeshStandardMaterial objects for shader hooks, mocked renderer/window, plus mock texture objects for sampler target/cap/restore. Passed JS parse, shader text checks, mode/guard checks, 735 lattice edge comparisons, filter selection, deduplication, cap and reset. Did not run Node CLI, DOM UI, full build, GPU compilation of Lab 1.3 or Quest benchmark here.

## Lab 1.4 — texture storage R&D (7 Dec 2026; no renderer changes)
**Priority candidate for Claude: collapse verified constant roughness maps to a 1x1 RGBA8 texture.** Do not merge or change production now; this is a CPU-verified representation experiment, not deployed rendering code.

### Source inventory
Read-only `node tools/texture_audit.js` scans every src/*.js file in a checkout, or pass a subset of paths. It extracts contiguous embedded data:image base64 payloads, groups exact MIME/payload duplicates, reads WebP dimensions from headers and reports source bytes, compressed bytes and equivalent decoded RGBA8 bytes. Unknown formats counted separately. Does not measure resident CPU/GPU memory, fetch time, mip allocation, network compression or actual usage. No source rewritten.
Measured at v66 / lab baseline: 36_lib_tex_data, 36_extra_tex_data, 61_st_tex_data, 76_lb_tex_data, 81_gr_tex_data, 86_ge_tex_data (six modules, not the entire repository).
| Module | References | Encoded payload bytes | Compressed image bytes | Equivalent decoded RGBA bytes |
|---|---:|---:|---:|---:|
| 36_lib | 11 | 387812 | 290848 | 11534336 |
| 36_extra | 9 | 423732 | 317788 | 9437184 |
| 61_st | 29 | 1497432 | 1123048 | 32600064 |
| 76_lb | 45 | 2463264 | 1847410 | 39032064 |
| 81_gr | 36 | 2433380 | 1824994 | 36771328 |
| 86_ge | 62 | 3869548 | 2902104 | 72982784 |
| Total | 192 | 11075168 | 8306192 | 202357760 |
177 unique payloads, 15 redundant copies in 15 groups; potential removal of 560964 base64 bytes (5.1% of measured payload), equivalent to 420710 compressed image bytes. Top repeats: GR olive/GE olive 111208 base64 bytes; ST boug2/GR bougC 83008; ST boug/GR boug 72016; LB gilding/GE gilding 59056; ST cloud/LB cloud 41244. Dedup only after checking lazy bundle dependencies, service worker offline cache and first-place startup cost; moving all assets into shared initial payload may harm initial load. No dedup implementation in engine.

### Higher-value candidate: constant roughness
02_textures.js roughTex currently writes every pixel as RGBA [255, quantized roughness, 0, 255], and dtex enables mipmaps. 62_st_suite.js stTexLoad supplies 18 fixed F(v) roughness callbacks (wash, poolp, strata, vrock, lava, bedlin, weave, door, ceram, fSide, plaster, pot, sisal, linen, rattan, marble, stripe, bark). Source WebP headers and actual ST/EX/LIB lookup show 17 at 512x512 and door at 384x384. Using the real roughTex source with a capture stub for dtex, the CPU test reproduced all 18 fields and verified each RGBA byte equals the corresponding byte of a one-pixel texture. Nonconstant maps rejected by collapseConstantRGBA.
- Existing base-level pixel arrays: 18,415,616 bytes (17.5625 MiB).
- Theoretical RGBA8 full mip chains: 24,554,124 bytes (23.4166 MiB).
- Candidate separate 1x1 maps: 72 bytes of pixel payload total (not driver allocation).
- Potential pixel storage reduction: 24,554,052 bytes (~23.42 MiB) for these roughness maps alone if all are uploaded with full mip chains. No measured VRAM or loading-time improvement; driver allocation overhead and actual upload/residency differ. CPU base payload saving is separate, not additive VRAM.
- Integration suggestion: after reviewing latest Claude changes, check all roughness consumers for dimension-dependent sampling, format or mip assumptions. For verified constant inputs only, create 1x1 texture with same quantization, encoding, channel values and compatible wrap/filter, preserving per-material roughness multiplier. Avoid allocating full constant arrays in the first place if caller supplies explicit constant metadata; generic detector can establish correctness but costs a scan. Keep variable roughness and colour/normal maps unchanged. Test all affected places, raw samples, renderer memory and startup/teardown before enabling.
- Secondary candidate: RG normalized texture storing existing R/G, with GL B=0 and A=1. CPU roundtrip covers all 256 roughness values; halves roughness pixel payload for nonconstant maps. Three r128 exports RGFormat, but actual sized internal format/upload compatibility is NOT verified; WebGL2-only prototype must verify real upload, sampling, mipmaps and custom shader consumers. Do not replace RGBA in production yet.

### Reproduce / handover
`node tools/texture_audit.js` (full repo inventory); optionally pass the six measured source paths. `node tools/texture_audit_test.js` checks the v66 roughTex representation and fixed fixture sizes; update fixture only after inspecting source if Claude changes it. Exact inventory functions executed in V8 with six actual GitHub source files through a readFileSync adapter; matched 192 refs, 177 unique, 560964 redundant bytes, zero unknown headers. Exact test assertion body executed in V8 with real roughTex source and mocked fs/assert/dtex. All 18 constant maps and all 256 RG values passed; varying map preserved. Node CLI/full build not run here. No headset or phone needed for these CPU checks. No deployed optimisation; GPU validation is required later. New files are under tools/ only, not included by build.py. Existing Lab 1.3 preview unchanged.

## Lab 1.5 — actual shader readback test (7 Dec 2026)
**No user headset test required for this round.** No renderer or app files changed. Reproducible new script: `tools/roughness_gl_test.py`, tested locally with Python ctypes, surfaceless EGL 1.5, OpenGL ES 3.2 Mesa 25.0.7-2, llvmpipe LLVM 19.1.7 (256 bits). The checked-in Git blob matches the locally executed script. Chromium WebGL2 initialization still returned null, so this is software OpenGL ES validation, NOT Three.js/WebGL2 integration or actual Quest GPU timing.

Test creates full-size RGBA8 textures matching the 18 source-derived constant roughness fixtures (17 at 512x512, one at 384x384), and equivalent 1x1 textures, generates mip chains, samples with explicit fractional LODs and UVs crossing texture boundaries in a GLSL ES 300 fragment shader, with trilinear minification and linear magnification, and reads an RGBA8 64x64 framebuffer. Tests both repeat and clamp-to-edge wrapping. Each output byte must equal the expected source pixel, not merely match the other texture. Also tests synthetic varying 128x128 roughness RGBA8 vs RG8, with mipmaps and both wrap settings.
- Constant fixtures: 36 paired draws, 147,456 pixel comparisons, exact RGBA byte equality including expected constant value.
- Variable RG8: 2 paired draws, 8,192 pixel comparisons, maximum channel difference 0.
- No GL errors during uploads/readback. Shader compiled and linked. These are sample-output comparisons, not independent real-world visual frames, not physical GPU speed, and not a comprehensive sampling proof.
- Existing theoretical Santorini saving remains 24,554,052 bytes (~23.42 MiB) of full mip-chain pixel payload, conditional on all 18 textures being uploaded. Not measured VRAM reduction. RG8 offers 50% smaller pixel payload for eligible nonconstant maps, but do not combine savings for maps already collapsed.

### Claude integration recommendation (not approved for merge)
Prefer constant-map optimisation before RG packing. Add explicit constant roughness metadata where F(v) is used; avoid allocating full roughness arrays and writing identical bytes when possible. Match existing Float32 then Uint8 quantization, keep RGBA channel semantics and sampler compatibility, and do not alter material roughness factors. Verify no custom shader reads texture dimensions or relies on map-specific state; retain separate texture objects unless ownership/disposal is proven safe. For RG8, separately verify real Three r128 WebGL2 sized internal format, mipmap generation, all channel consumers, browser compatibility and XR transitions. Run before/after pixel comparisons, complete app boot/layout tests, memory/profiling and repeated place-switch tests before considering production. Do not change colour/normal maps, appearance, lighting, geometry or Claude's unfinished work. No need for Ollie to manually inspect this research now.

Reproduce from full checkout:
```sh
node tools/texture_audit_test.js
EGL_PLATFORM=surfaceless LIBGL_ALWAYS_SOFTWARE=1 python3 tools/roughness_gl_test.py
```
New script has no Python package dependencies, but needs Linux Mesa EGL/GL libraries with GLES3 support. A failed EGL setup means test unavailable, not evidence of a texture failure.

## Lab 1.6 — visual-first material depth (7 Dec 2026)
Standalone `tools/material_depth.py` (Python 3, NumPy, Pillow). Run from repo root: `python3 tools/material_depth.py /tmp/places-material-depth`. Outputs a six-panel PNG with same camera/lighting for A normal-only, B 12-step POM + 2 binary refinements, C 96-step + 2 refinements numerical reference; 640x400 each, two camera depressions (22°, 43°). Verified Git blob matches the locally executed script. Synthetic periodic 512² staggered paving height, albedo and normal from a common field, 0.8 m tile, max 22 mm depth. This is deliberately NOT a Places screenshot, shader integration, actual stone asset, ground truth geometry, or GPU benchmark. All variants use identical shading including height-based darkening. POM changes hit UV via first crossing of height field, so front edges can visually hide recessed mortar; no silhouette displacement, true shadows, collision change or stereo validation. CPU results reveal jaggies/repetition and near-horizon aliasing; texture sampling is bilinear only, no mip filtering. Angle-based fade and explicit texture gradients needed in real GPU implementation.
 
Measured RGB mean absolute error (8-bit output units) vs 96-step reference:
| March steps | 22° | 43° |
|---:|---:|---:|
| 0 | 15.496 | 9.828 |
| 4 | 4.986 | 1.547 |
| 6 | 2.900 | 0.898 |
| 8 | 1.843 | 0.635 |
| 12 | 1.472 | 0.473 |
| 16 | 1.029 | 0.343 |
| 24 | 0.661 | 0.209 |
Sweep reproduction: import material_depth as m, uv,path=m.camera(angle); ref=m.render(uv,path,96)[0].astype(float); for each n compute np.abs(m.render(uv,path,n)[0].astype(float)-ref).mean(). Run with OPENBLAS_NUM_THREADS=1 to limit CPU variability. Local run 12 steps 0.442/0.413s vs 96 steps 2.166/1.832s for 22/43 degrees respectively; vectorized CPU only, not indicative of Quest frame rate. 12-step uses 15 height reads for traversal (one initial, 12 march, two refine) vs 99 reference, plus same three final map reads; 84.85% fewer traversal reads vs reference, NOT vs normal mapping. 12-step reduces error vs normal-only by ~90.5% / 95.2% on this synthetic fixture. Consider 8 steps as cheaper candidate, 12 for higher quality; normal fallback for distance and shallow/grazing pathological views. No selected production variant. Reference itself is approximate and errors do not establish human-perceived quality or accuracy versus real geometry.
 
Next technical gate: standalone shader with fixed bound loops, explicit UV gradients evaluated before control flow; view vector transformed in correct tangent frame independently per XR eye; clamp/fade displacement with projected footprint and grazing angle, no shader recompilation in XR. Sample aligned normal/albedo/roughness at hit UV and test existing Toksvig consistency. Preserve real material-specific height; do not assume albedo luminance is physical height, do not apply to fabric or polished surfaces blindly. A 512² one-channel R8 height texture with full mips has 349,525 bytes of theoretical pixel payload (~0.333 MiB), contingent on actual Three r128 RedFormat/WebGL2 support. The constant-roughness research could offset this storage, but it does not fund extra fragment reads or establish actual memory headroom. Compare unmodified normal baseline, 8/12-step and geometric reference under matching camera, stereo, motion and target GPU; reject if instability or timing unacceptable. Use only selected close-range masonry if approved. Keep all Claude-owned location, light/tone, water and geometry code untouched. No app/render changes in this round.
 
## Lab 1.7 — compiled GLSL relief with mip stability guards (7 Dec 2026)
New standalone tool: `tools/material_depth_gl.py`. Git blob SHA verified against locally executed script: 61b82ca22a601e4a46885b7942f3da7cd2ba2bfd. Uses previous `material_depth.py` synthetic fixture and `roughness_gl_test.py` EGL helpers (which rerun roughness tests on import); no engine or build changes. Requires Python, NumPy, Pillow, Mesa EGL/GL and DejaVu Sans. Run from repository root:
```sh
OPENBLAS_NUM_THREADS=1 python3 tools/material_depth_gl.py --out /tmp/depth-gl.png
OPENBLAS_NUM_THREADS=1 python3 tools/material_depth_gl.py --photo src/61_st_tex_data.js --out /tmp/depth-santorini.png
```
Second command extracts the real ST_TEXP.paving WebP, creates a provisional brightness-based recess proxy and uses real albedo, NOT an authored/measured height map. Actual asset key and data URL verified in GitHub (30,324 base64 characters); private asset bytes not transferred into local software renderer, so actual Santorini rendering is untested. The photo path was tested with a locally generated WebP fixture. Don't use luminance height in production without art review. Comparison labels are the same for both fixtures, use filenames to distinguish.
 
Compiled/linked GLSL ES 300 on Mesa 25.0.7-2 llvmpipe OpenGL ES 3.2. Mipmapped RGBA8 inputs; explicit textureGrad for all samples, gradients computed before divergent control flow. Ray-aligned offset bounded by 22 mm nominal depth and grazing/footprint fades; smoothstep(.12,.30,-normalize(ray).z) and 1-smoothstep(2.,8.,footprint in texels). Early exit for zero path and first hit, fixed upper bound 96, two refinements. Real candidate should use compile-time upper bound 8 or 12, benchmark coherence and GPU time; don't ship 96 loop bound without reviewing. Same angle/camera/lighting and mip rules in each mode; aligned normal/albedo/height sample. No silhouette, collision or self-shadow displacement; simple shared shading, not production PBR. Roughness not included in this isolated shader. Current shader uses RGBA8 height, optional R8 is future investigation. No texture memory reduction claimed here.

Measured mean absolute RGB error (8-bit units), software GLSL synthetic fixture vs 96-step same-fade reference:
| Steps | 22 degrees | 43 degrees |
|---:|---:|---:|
| 0 | 9.7448 | 9.6360 |
| 4 | 1.7578 | 1.3352 |
| 8 | 0.6564 | 0.5757 |
| 12 | 0.4905 | 0.3794 |
| 16 | 0.3649 | 0.3127 |
12-step reduces error vs normal-only by 94.97%/96.06% on this specific fixture, not general photorealism score. Max traversal reads 15 vs 99 reference, plus three final reads for every mode (early exit reduces actual count; not measured on target). Single warmed software draw + readback observations: 22 degrees baseline 6.8 ms, 12 steps 10.7 ms, 96 steps 29.4 ms; 43 degrees 5.6/10.6/27.5 ms. No timing distribution or hardware GPU timings; not Quest FPS. 12-step zero-height outputs exactly equal normal-only at both angles (512,000 RGB pixels total); nonzero relief changes output; independent +/-32 mm eye offsets change output relative to centered camera and to each other. This proves separate camera positions are respected, NOT correct binocular disparity, stereo comfort or temporal stability. Regression roughness tests also passed. No GL errors. Actual synthetic render evidence generated as PNG locally, reproducible with script; PNG not checked in.
 
Next: real paving with art-approved height map; test high-frequency detail, moving camera, geometric reference and per-eye tangent-space view transforms. Compare existing material PBR + Toksvig against a scoped parallax variant with aligned roughness and explicit gradients, then profile GPU timer queries on a real WebGL2 device. Consider 8 steps as candidate near-field, 12 as quality option, no traversal when faded. Preserve normal mapping fallback and Claude's ownership. Do not merge or modify existing production shaders, geometry, lighting or locations before gates and approval. No user headset test needed for this round.
 
## Historical research log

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
