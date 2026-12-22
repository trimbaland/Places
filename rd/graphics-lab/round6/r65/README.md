# R6.5: texture-array bake runtime on the remodelled Eiffel suite (experimental, off by default)

Branch `rd-bake-eiffel-r65-arrays` (from `rd-bake-eiffel-r6-runtime`). **Not merged; nothing here is on main or in the live app.**

## What it is
ChatGPT's R6.4 design, built into Places: each source batch becomes **one** baked mesh whatever pages its triangles sit on.
Each vertex carries its page's layer and channel groups (`aBkA`) and scales (`aBkB`); they are `flat`, so constant over a
triangle. Every page is a layer of two `sampler2DArray`s (sky RGBM, lamps three sqrt-mono channels). The old per-page runtime
(R6) stays as the comparison: the same data drives both.

| | Engine (off) | Baked pages (R6) | Baked arrays (R6.5) |
|---|---|---|---|
| Receiver meshes | – | 528 | 82 |
| Draw calls, living room (SwiftShader, one view, incl. post passes) | 338 | 1049 | 371 |
| Draw calls, bathroom (mirror captures included) | 1028 | 2204 | 1121 |
| Lightmap memory (all resident) | 0 | 62 MiB | 62 MiB |

R6.4 projected 394 → 85 partitions for the *original* geometry. On the remodel, measured: 528 → 82 meshes, and draws go from
+700 over the engine (pages) to +33 (arrays). These are SwiftShader counts, which are exact; **frame time on the Quest 3S is
not measured.**

### budget.py (one headset eye, 960×960, SwiftShader; per eye)
| View | Draws off / pages / arrays | Cost estimate off / pages / arrays (budgets) |
|---|---|---|
| ge-living | 187 / 478 / 204 | 3.03 / 1.97 / 2.93 |
| ge-sofa | 197 / 488 / 214 | 3.46 / 2.79 / 2.44 |
| ge-lounger | 149 / 269 / 164 | 2.17 / 1.92 / 1.70 |
| ge-bed | 151 / 320 / 163 | 2.46 / 1.61 / 1.57 |
| ge-terrace | 97 / 97 / 97 | 1.43 / 0.86 / 0.99 |

The draw counts are exact. The cost column swings far more between runs than the modes differ (living: pages 1.97 vs
arrays 2.93 on the same shading), so it ranks nothing; the suite fails the budget in every mode, as before. Only the
headset's Performance test can say what arrays cost or save on the GPU.

Also checked: `xrsession` in arrays mode (0 shaders compiled mid-session), switching pages → arrays → engine → arrays in
one page (`placeSwap(id, true)`, maps freed, no errors), the furniture switch in the headset (it never rebuilt before: fixed).

## Switch
- Off by default. `?bake=arrays` / `?bake=pages`, `window.__bake`, or the switch (remembered as `places-bake`).
- Phone: Time sheet → **Lighting (test)**: Engine / Baked pages / Baked arrays (reloads), Compare: engine light (instant A/B on
  the same meshes), Show pages (each page/layer in its own colour), Baked light only (the maps on 18 % grey).
- Headset: Time & weather row → **Light: …** (cycles Engine → pages → arrays, swaps the place), **A/B engine**, **Debug**.
  The Settings tab's footer shows mode, meshes, layers, MiB, draws and triangles per frame (both eyes).
- Baking needs the new furniture, so turning it on turns the furniture on; turning the furniture off turns baking off.
- Every lab-log document (`perf`, `smooth`, cost map) now carries `bake: bakeInfo()`, so headset numbers say which mode they are.

## Geometry: re-exported, not reused
- Re-exported at this commit with the furniture models (`QS='&models=1'`): 177,518 context triangles, 82 receiver batches,
  129,447 receiver triangles. Atlas `round6_atlas.py` at 512² pages (`ATLAS_SIZE=512`, density × 0.56) → **31 pages**
  (salon 14, bedroom 8, bathroom 4, foyer 2, hall 1, shared 2), so both arrays fit the 64 MiB cap (62 MiB).
- `round6_atlas.py` fix: `target_m` now records the texel size actually used (a density multiplier < 1 made every face read
  as "distorted").
- Attachment finds each batch by **content**: every mesh of that name whose FNV hash (vertex/index counts, positions, normals,
  uvs, index) and world matrix (1e-4) match; `#n` picks among identical copies. Anything missing or different → the whole bake
  falls back before any mesh is touched (`bakeFail`), the place keeps its own lighting.
- Fail-closed checks: `tools/bake/r65_failclosed.py` (results in `failclosed.json`).

## The test maps are NOT a bake
No Cycles bake exists for the remodel. `tools/bake/r65_capture.py` draws the **engine's own** light into each page
(`bakeProbe('engine')`, 18 % grey card, sun off, the room capture's diffuse left out and kept live at runtime, `keepEnv`):
- sky: hemisphere only, at 15:00; at runtime it follows the hemisphere's sky **and ground** colours per pixel by the surface's
  facing (`bkHemi`, a ceiling sees the ground colour);
- each lamp group alone at 10 × its mult, minus the same night with every light off, ÷ 10.
Baked and engine light should look nearly the same; differences show the pipeline (charts, seams, encoding, page ids),
not a lighting model. **The grain gate is not passed and was not tested; these maps say nothing about bake quality.**

Limits of the test maps: arrays take at most three lamp channels a page, so each page keeps its three strongest groups
(`encode_report.json`: the dropped ones are at most 17 % of a page's lamp energy, mostly the bed lamp in the bathroom).
Texels are 1.8–3.6 cm (512² pages). Models' LOD1 (past 6.5 m) is not a receiver: it uses engine lighting.

## Contract additions for a real bake (ChatGPT)
- Every page the same size (arrays); ≤ 3 lamp channels per page, named in `ch` with per-page scales `sCh`.
- Receivers: `batch` (name#n), `h` (FNV of the live local geometry), `wm` (world matrix), `page`, `tris`, `uv2`.
- `keepEnv: false` for an offline bake (its maps carry the bounce); no `hemi0` (that is only for engine captures).

## Files
`src/18_bake.js` (arrays runtime, debug views, switch, HUD), `src/137_ge_bakea_data.js` (generated), `tools/bake/r65_capture.py`,
`r65_ab.py`, `r65_failclosed.py`; `build.py` (`EXTRAS`: bake 137, round 5's 135 kept as an unused `bake5` bundle).
