# R6 — Trees as geometry

**v78 follow-up · 14 December 2026.** The [Grand Riad comparison](../v78-pass/tree-crowns/README.md) tested photographic orange and olive crowns in the garden. Keep the current trees. The original v70 prototype and its historical instructions follow.

**Claude v75: sent back (claude_review_species.jpg, claude_review_palm.jpg). Module parked at rd/R6/18_rd_tree.js; requirements in CLAUDE_GRAPHICS_QUEUE.md.**
**Result: candidate module, actual Three r128 + Builder regression passed (22 species/LOD combinations). Parked for visual and frame-cost acceptance: local WebGL2 unavailable, 0 scene renders.** Fresh v70 base f668832; branch rd-2-r6, no production or place edits.

## Install / API
Copy src/18_rd_tree.js only into engine (18_ module build order). During the existing place's load, use kitTree(B,x,y,z,{species:'olive',h:5,seed:87,lod:'near'}). Returns triangle count, species and lod. rdTreeGeometry(species,h,seed,lod) returns owned merged bark/leaf geometries; dispose if not added to Builder. rdTreeMaterials(species) uses per-species MATS cache, existing alphaMipTex + patchStd keys and wind:'palm'/a2c. No runtime fetch. 128² generated foliage textures (no external image assets). Eleven species keys: olive, stonePine, italianCypress, datePalm, fanPalm, planeBare, plane, birchSnow, holmOak, orange, lemon. Species shapes are stylized candidates, not scanned models. Near/mid fixed at load; select by distance to closest navigable viewpoint, e.g. <=8m near, 8–20m mid, beyond 20m existing cards; tune with images. Avoid runtime LOD swaps and shader compilation. Build one trial tree, not whole forests. Claude owns collision, ground contact, place layout and far-card replacement. Do not add close foliage to existing trees without removing overlapping original geometry.

## Evidence / cost
Run node tools/rd/tree_test.js from checkout root. Actual vendor Three.REVISION=128 and current main Builder/mergeGeos used in V8 (1.276 s final run); 22 combinations with two deterministic copies and another seed, finite positions/normals/colors/UV/wind, valid indices, nondegenerate triangles, translated Builder batch preserves attributes. Tested 6m height, seeds 87/88; budget guard at every generation.
| Species | Near | Mid |
|---|---:|---:|
| olive / plane / holmOak | 1930 | 544 |
| stonePine | 2132 | 544 |
| italianCypress | 2536 | 544 |
| datePalm / fanPalm | 280 | 140 |
| planeBare | 1624 | 320 |
| birchSnow | 1960 | 448 |
| orange / lemon | 1968 | 584 |
Near geometry buffer bytes 20,752–241,424; mid 11,304–51,664 (attributes and index before aggregate Builder; no VRAM measurement). Each species normally two shared material batches (bark and foliage), one for bare tree; not two draws per tree when aggregated. One 128² RGBA8 full mip chain ~87,380 bytes per leafy species (~0.83 MiB for all ten), engine alpha coverage mip generator. New programs up to two color variants per species if all unique keys, plus depth etc; actual counts unmeasured. Compile at load. Bark casts, moving foliage explicitly does not cast to avoid mismatched static depth (Builder's wind-depth whitelist excludes this material); visual tradeoff, future dedicated depth hook if approved. Leaf cards fixed orientation with inner-to-outer vertex darkening; slight wind uses existing SHU and retained attributes. Existing wind function does not move bark, possible detached foliage in strong wind. Alpha-to-coverage requires MSAA; engine fallback, no shimmer claim. Draw/pass/GPU ms and load impact unmeasured; use R1. Procedural textures are simple leaf silhouettes; inspect alpha coverage, plausible branching, palms and snow, fruit scale, normal orientation and lighting. Seed controls geometry; LODs not geometrically identical.

## Visual gate
Build with bash tools/build.sh, then:
python3 tools/rd/tree_render.py --species datePalm --out /tmp/r6-palm
python3 tools/rd/tree_render.py --species olive --geometry-only --out /tmp/r6-olive
Harness boots Paraty then isolated test scene using actual renderer, existing pyCardMesh(PH_IMG.palms) vs new candidate; existing palm card may depict a different species, not pixel-equivalent geometry. Captures 412x860 and 960x720 at 36° headset vertical FOV; 5/15/40m, same light and camera, 25mm lateral headshift pair and 5 warmed render+gl.finish timing samples per variant; isolated costs not full-place or headset. --geometry-only for all other species until matching card chosen (--card expression if available). At 5m tree is intentionally cropped, inspect branching. Run render harness in Claude's WebGL2 environment; not executed here (local Chromium with required flags returned false for WebGL2). No actual image evidence or quality verdict. Full boot may exceed 3 min; geometry regression is quick. Reject if shape unrealistic, obvious card planes/holes, alpha shimmer, wind detach, missing shadows or frame regressions. Keep current assets as fallback. No place or runtime integration authorized before review.
