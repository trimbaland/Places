# Places: R&D brief for ChatGPT

8 Dec 2026 · written by Claude for Ollie (the same brief as Ollie's Claude doc)

## Purpose

ChatGPT's R&D should produce tools, data and drop-in modules that Claude can put into Places within an hour, backed by evidence, rather than reports.

- Claude builds and maintains the places (repo `trimbaland/Places`, main at v68, commit `31d882b`). ChatGPT works on its own branch and hands over.
- The eight workstreams below are ranked by how much they unblock production. R1 and R2 come first.
- A workstream is finished when its handover is complete and Claude has integrated it, or when it is parked with numbers that say why.

## The gaps R&D fills

Claude works in a cloud sandbox with no GPU, no speakers and almost no web access. Four gaps follow, and the first four workstreams answer them.

| Gap | Effect today | Workstream |
| --- | --- | --- |
| No real GPU: tests render in SwiftShader | Frame time on the Quest 3S and Galaxy S24 is unknown, so every graphics feature waits for numbers | R1: turn Ollie's devices into measuring instruments |
| Problems are found late | Ollie spots floating cushions, inside-out faces and objects in doorways from phone screenshots, one round each | R2: automatic pre-flight checks |
| No web access from the sandbox | Terrain and cities are modelled from guesses | R3: real-world data baked into files |
| Claude can't hear | Sound events are simple synthesis that nobody has reviewed | R4: sound recipes Ollie can audition |

Two pipelines (R5 textures, R6 trees) and two research questions (R7 Quest browser features, R8 night interiors) complete the list.

## Ground rules

Everything must run in three.js r128 on a Quest 3S at 72 Hz without compiling a shader mid-session.

**Engine**

- three.js r128 exactly (`vendor/three.min.js`). The page is built by `tools/build.sh`; modules are named `src/NN_name.js`.
- WebGL2 first; a WebGL1 device must still run, so detect features and fall back.
- Custom shading goes through `patchStd(mat, { key, ... })` with a unique key; shared uniforms live in `SHU`. Geometry is batched with `SB` / `mergeGeos`, which keep only position, normal, uv, color, aWind, aPhase and `MERGE_ATTRS`.
- GLSL traps that have each cost a round: reserved words (`flat`, `smooth`); a texture fetch inside a per-pixel `if`; derivatives outside uniform control flow; `smoothstep(a, b, x)` with a ≥ b; photo textures not decoded from sRGB.

**Devices**

- Quest 3S, hand tracking only (no controllers), WebXR at 72 Hz: 13.9 ms a frame. r128 draws each mesh once per eye; stay under about 200 draw calls per eye.
- No shader may compile mid-session: compile at load, switch features with uniforms, and never toggle a light's `visible`.
- Loading code never awaits `requestAnimationFrame` (the Quest pauses it during a session); use `yieldFrame()`.
- Galaxy S24 in portrait, and an installable offline app: nothing may fetch from the network at runtime apart from three.js from its CDN.

**Branch**

- Work on a new branch, `rd-2`, from the latest main, and rebase before every handover. Keep `graphics-lab-v1` as an archive: it carries v66's Santorini file.
- New code goes in new files (`src/18_rd_*.js`, `tools/rd/`, `rd/`). An existing file gets at most one marked opt-in hook line. Never edit place files (modules 19–90) or copy whole files from an older main.
- Never merge to main, publish the artifact or change the live app.

**Testing**

- The render harness gives WebGL2 and real screenshots in a sandbox: Playwright Chromium with `--use-angle=swiftshader --enable-unsafe-swiftshader --ignore-gpu-blocklist` (see `tools/rv2.py`). The lab's earlier runs couldn't create a WebGL2 context; these flags can.
- Before starting, read these sections of `CLAUDE.md`: Gotchas, Headset VR, Testing, Flicker hunting, Graphics lab.

## Handover format

Each workstream hands over one folder, `rd/<id>/`, that Claude can review in ten minutes.

1. `README.md`, one page: what it does, its API (two to five functions), its cost, how to test it, the risks, and the integration step (which file, which line, which places).
2. Cost numbers: ms per frame (SwiftShader, and the device where possible), draw calls, triangles, texture MB, new shader programs, load time.
3. Evidence: before and after renders of the same view and time at phone size (412×860) and headset density (960×720 at a 36° field of view, about the Quest's 20 px a degree).
4. Tests that run headless in under 3 minutes, with the exact command.
5. A status line in `CLAUDE_GRAPHICS_QUEUE.md`: Ready; Needs Ollie (what he must do, in under 2 minutes); or Parked (why, with numbers).

Keep the logs short: replace stale sections rather than appending, and put the result first.

## Workstreams

Eight workstreams, in priority order; each says why it matters, what to build and when it counts as done.

### R1. Device performance probe

**Why.** Every graphics decision waits for real frame times: rolling surface depth out, the sunbeams' step count, sea reflections, sharper filtering, the material pilots. Claude only has SwiftShader.

**Build** `src/18_rd_perf.js` (engine, opt-in):

- Started from the headset panel (Settings → Performance test) or the phone's More sheet.
- Holds the view, warms up for 5 s, then runs a fixed script: baseline, then each feature off in turn, 5 s each.
- Features come from a registry a place can extend, `PERF_FEATURES = [{ id, label, off(), on() }]`: surface depth (`pomOn`), sunbeams, sea reflections (`seaReflOn`), the sun's shadow pass, bloom, foveation at 0, 0.25 and 0.5.
- Records per step: median and 95th-percentile frame time, the share of frames over 15 ms, GPU time where `EXT_disjoint_timer_query_webgl2` exists, draw calls and triangles from `renderer.info`.
- Output: a report of 25 lines or fewer, shown on the panel and copied to the clipboard, so Ollie can paste it into a chat.
- Toggles use uniforms or skip passes only (skip any feature that would recompile), and every setting is restored afterwards.

**Done when** it runs in Santorini, Lyngen, the Eiffel suite and Capri under `tools/xrsession.py` with no new shader programs, and a run takes Ollie under 2 minutes per place.

### R2. Pre-flight checks

**Why.** The mistakes listed in `CLAUDE.md` under "Mistakes that keep coming back" are found from Ollie's phone screenshots, one round each. `tools/zfight.py` catches z-fighting; nothing catches the rest.

**Build** `tools/preflight.py PLACE`, in the same harness as `zfight.py`. It prints one ranked list of 40 lines or fewer, each issue with its nearest spot and a crop:

- Inside-out faces: the green/red `gl_FrontFacing` test from every spot in six directions, listing single-sided meshes that show back faces.
- Resting contact: small static meshes floating more than 5 mm above the surface below, or sunk more than 15 mm into it; cushions passing into their seats or backs.
- Doorways: anything standing in the 0.9 m in front of a doorway, with doorways found as the nav grid's narrow passages.
- Through walls: furniture crossing a large vertical face by more than 2 cm.
- Cut-out fringes: light, grey pixels in the alpha edge band of every cut-out texture.
- Visible tiling: autocorrelation peaks in floor renders at headset density.
- Cards: camera-facing cards closer than 2.4 m to each other, and any card within 6 m of a seat (it should be 3-D).

**Done when** it finds old bugs reintroduced in a scratch copy (Santorini's inside-out walls from v39, the riad's sunken cushions from v66, the Eiffel console in front of the door from v63), and its list for current main can be read in 2 minutes.

### R3. Real-world data

**Why.** The sandbox can't reach map or elevation services, so terrain and cities are hand-modelled: Santorini's caldera from a traced polygon, Lyngen's fjord from guesses, Paris's blocks placed one by one.

**Build** `tools/rd/geo/` (Python). Input: latitude, longitude, bearing and radius. Output: a compact `*_geo_data.js`, 300 KB or less per place.

- Terrain from an open elevation model (Copernicus GLO-30, or national lidar where open: IGN RGE ALTI for France, Kartverket for Norway), resampled to a polar grid round the viewpoint, 16-bit, with a JS sampler `geoH(x, z)`.
- OpenStreetMap: building footprints with heights or levels and roof shapes, roads with widths, water, parks and single trees, clipped and simplified, in scene metres on the place's bearing (each place's frame is in its `CLAUDE.md` notes, e.g. `stGeo`, `geXZ`).
- A horizon profile for the sun, like Santorini's skyline table.
- Attribution strings (OSM ODbL, Copernicus).

First places: Santorini (Imerovigli), Paris 16e (Shangri-La), Capri, Lyngen (Djupvik), Porto Cervo.

**Done when** a hillshade-and-footprints preview of each place lines up with satellite maps, and spot heights match known values.

### R4. Sound recipes

**Why.** Ollie rates sound as highly as visuals, and neither Claude nor ChatGPT can hear the result. Today's events (`kitBell`, `kitGull`, `kitSiren` and the rest) are simple synthesis.

**Build** `src/18_rd_sound.js` in the kit's style: one function per sound, `(ctx, out, opts)`, seeded variation, Web Audio nodes only (generated buffers are fine; no recorded samples).

- Bells with real partials (hum, prime, tierce, quint, nominal) and peals; surf breaking and backwash; rain on roof, glass, leaves and canvas; fire; footsteps on gravel, stone and wood; a car pass-by with Doppler and tyre noise; a moped; a jet overhead.
- Birds and insects true to species and region: swifts, herring gulls, blackbird, robin, rooks, tawny and Tengmalm's owls, Mediterranean cicadas, crickets. Wind in pines and in palms. A distant crowd, glasses and cutlery.
- Rooms: generated impulse responses for a small bedroom, a stone cave, a 7.8 m library, a riad courtyard and a tiled bathroom; occlusion presets for a closed sash and an open door.
- An audition page, `tools/rd/audition.html`, where Ollie plays each recipe and its variants on his phone and rates them; the ratings export as text.

**Done when** each recipe states its cost (nodes, CPU), works after the audio unlock, and Ollie has rated it at least 4 out of 5.

### R5. Texture pipeline

**Why.** Ollie's AI-made sheets carry baked lighting, gutter lines and soft seams. Surface depth needs a height map for each material, and today Claude writes each one by hand (`stPaveH`).

**Build** a new script beside `tools/tex/sheet.py` (don't rewrite it), with the same output format (base64 WebP in a data file):

- Automatic gutter detection and edge-line healing, folding in `inset` and `heal_edges.py`.
- De-lighting: remove baked gradients and vignettes, so a tile has no repeating bright patch.
- Seams by quilting or graph cuts instead of cross-fades, which blur.
- Height maps by material class (paving with sunken mortar, brick, cobbles, rough plaster, planks, roof tiles, zellige), and roughness by class.
- A repetition score for each tile.

**Done when** before-and-after sheets for ten existing tiles (Santorini paving, riad zellige, Lisbon limestone, the country house's flags, the library's marble, the Eiffel terrace stone, Exeter's carpet, Capri's terrace, the Orient Express's larch, Porto Cervo's deck) tile better, and their height maps look right with surface depth on in the harness.

### R6. Trees as geometry

**Why.** "Flat sprite plants seen up close" keeps coming back. `kitShrub` covers shrubs under 2 m; trees at 5–40 m are still camera-facing cards that turn with the head in the headset.

**Build** `kitTree(B, x, y, z, { species, h, seed, lod })`: a trunk and branch mesh with clustered leaf cards fixed in the world, ambient occlusion baked into vertex colour (darker inside the crown), aWind/aPhase for sway, and alpha-to-coverage leaves.

- Species: olive, stone pine, Italian cypress, date palm, fan palm, plane (bare and in leaf), birch with snow, holm oak, orange and lemon.
- Budget: 3,000 triangles near, 600 at mid distance; it must merge through `mergeGeos`.
- Leaf textures from the existing cut-outs, or generated.

**Done when** renders at 5, 15 and 40 m beside today's cards, at both densities, show no shimmer, with triangle counts and a note on where cards should still take over.

### R7. Quest browser features

**Why.** Some possible big wins can only be confirmed on the device. r128 submits every mesh twice (no multiview), and the panel's text is drawn into the scene rather than into a sharp compositor layer.

**Build** a one-page memo of what the current Quest Browser supports, with detection snippets: multiview (`OVR_multiview2`), WebXR Layers (a quad layer for the panel), timer queries, `KHR_parallel_shader_compile`, frame rates and foveation behaviour, hand-joint accuracy for pinches. Plus two small test pages Ollie can open on the Quest: a multiview draw-call test (is backporting it into r128 worth it?) and a quad-layer panel.

**Done when** Ollie has run both on his Quest 3S and the memo carries the numbers.

### R8. Night interiors: bounced light

**Why.** Turn-down nights rely on point lights with linear falloff and no bounce, so lamp-lit rooms look flat or patchy.

**Build** a standalone test room with a cheap irradiance probe grid baked at load for each light state: small cube renders at the probe points, projected to spherical harmonics (L1 or L2), sampled by world position in a `patchStd` hook. States blend by a uniform, so nothing compiles mid-session.

**Done when** day and night side-by-sides in the test room show believable bounce, with the bake time and per-pixel cost. Claude integrates it into the places.

## Parked, and out of scope

The remaining graphics-lab tickets wait for R1's device numbers; the places themselves stay with Claude.

**Parked until R1 reports**

- Anti-tiling (P2). If it resumes, try hex tiling with histogram-preserving blending on Santorini's paving and the library's marble.
- Aged brass (P3), fabric sheen (P4) and contact shade under table props (P6): bundle them as one materials pilot in the Eiffel suite.
- Sharper floor filtering (anisotropy above 4x): settle it with R1's numbers.
- De-duplicating textures shared by several places (about 5 % of the payload).

**Out of scope (Claude owns these)**

- The places themselves: layout, furniture, lighting, grades and tone mapping, the sky, water, turn-down, the plants and sounds placed in each place, the UI.
- Merging, publishing, or any change on main.

## Order of work

Start with R1 and R2: one unblocks every graphics decision, the other stops repeat mistakes reaching Ollie.

1. Start `rd-2` from main (`31d882b`, v68), point the lab Worker at it, and mark P0, P1 and P5 done in the queue (live since v67b and v68).
2. R1 performance probe; then ask Ollie for one run each in Santorini, Lyngen and the Eiffel suite.
3. R2 pre-flight checks.
4. R5 textures and R3 real-world data, which feed new places and the surface-depth roll-out.
5. R4 sound recipes, which need Ollie's ears.
6. R6 trees, R7 the Quest memo, R8 night interiors.

Hand each workstream over as soon as it is ready rather than in batches.
