# R9 Round 6 — offline handover (2026-12-18)

**Status: modelling test candidates, not accepted; original-geometry full-suite reference bake in progress.** Never attach these maps to changed receiver geometry. No runtime changes, merge, deployment, or Quest performance claim.

## Models (Part A, CC0-first)
[Source / licence register](models/SOURCES.md) · [Model report](models/model_report.json) · [Studio comparison renders](models/renders/). Both upholstery candidates start from Fran Calvente's [Sofa 03](https://polyhaven.com/a/sofa_03), [CC0](https://polyhaven.com/license): the sofa kept its sculpted arms, seats and pillows; the club chair is a single-seat adaptation using the same source's intact arm, body, feet and centre cushion geometry. Stuffin3D's independent CC0 Vintage Club Armchair was rejected after visually inspecting tears in the reduced mesh. The curtain is custom, because no sufficiently close complete set was identified. Chandelier 03 (Kirill Sannikov, Poly Haven, CC0, 29,301 source triangles) is now the basis for both A4 chandelier candidates, not runtime-approved.

| Piece | Original tris | LOD0 | LOD1 | Size (W × D × H m) | UV1 maximum target |
|---|---:|---:|---:|---|---|
| Sofa | 5,072 | 6,993 | 2,338 | 2.320 × 0.928 × 1.006 | 1cm |
| Chair | 2,976 | 5,457 | 1,810 | 0.897 × 0.864 × 1.040 | 1cm |
| Curtain | 3,332 | 7,748 | 2,260 | 2.170 × 0.302 × 3.045 | 2cm |

All model exports use GLB + .blend per LOD, metre-scale Places local Y-up/-Z-front, floor-centred origin, one mesh/material slot, UV0 chart-local metre scaling (not globally isometric), UV1 independent non-overlapping texel-center raster, 4.5 px edge guard; actual GLB checks in model_report. Upholstery slots: velBlush/velMust, damaskC, geLegWood; curtain: damaskC, sheer, fringe, gilt. Source textures are deliberately absent. Actual Places material A/B and Ollie's Quest approval remain to do. The sofa is more ornate and the chair has a camelback silhouette and shorter feet than the current piece; keep as optional comparison, not a silently substituted final look.

## Full-suite original geometry bake (Part B)
[Actions run](https://github.com/trimbaland/Places/actions/runs/50249085243) at `b53d3f3bbec5b5a609ef4915d627365985585c53`. The offline scripts are on this branch; the runtime loader for schema 3 / variant meshes was not present, so the workflow bakes **old geometry only**. Local flag-off export from R5 base `3ef47ea698bd96e62ace03d354e4a9889988d6e5`: 109 context batches / 150,890 triangles; 68 receiver batches / 95,759 triangles; 22 room pages (salon 9, bedroom 5, bathroom 3, foyer 2, hall 1, shared 2); 6,441 charts / 10,808 source vertices needing seam split. UV preflight: zero overlapping texel centres, CW faces, degenerate UV triangles, density and padding violations. Mean coverage 26.48%; **792 MiB RGBA8 for 9 maps × 22 pages** if all resident, too high, need room paging and a compact format. Full hashes/transforms and per-corner contract are produced in `r6-eiffel-geometry` artifact. Local [export](bake/export_summary.json) and [UV report](bake/uv_report.json) are not the CI run's hashes. Context is actual procedural occluder geometry with approximate mean diffuse albedo, not material-accurate photometry; fixed DataTexture colour mean bug, extracted true sun vectors after shadowFollow. Original merged material batches preclude proof of per-object 0.05 m² exclusion. 
Local [hall preflight](bake/hall-local/) Blender 4.3.2 CPU, 128 spp, 2 cores, 435.76s, 9/9 exact float32 NPY re-read, OIDN 1.4.3 guides used; **quality failed**: grain sky 24.34%, lamps 54.10%, chandelier 9.55%, sunA 35.34%, sunG 0.197%, sunS 0.179%; bilinear RGBM p99 53.57–99.64%. 1.65 MB lossless WebP for hall. Do not use these textures: inspect 512 spp workflow results, increase/target sampling in dark indirect charts, improve chart-aware denoise and test linear HDR/alternative packed decode filtering rather than changing gates. Direct sun diagnostics only; leak, shadow patch alignment, fallback, flag-off, calibration and headset budget not verified. Requested 5.2.6 unavailable locally; pinned official 4.3.2 instead.

## Reproduce
```sh
pip install playwright==1.57.0 numpy scipy pillow xatlas==0.0.11 oidn==0.2.1
playwright install chromium --only-shell
bash tools/build.sh
python tools/bake/export_receivers.py --full r6-export
python tools/bake/round6_atlas.py r6-export/eiffel_geometry.json r6-bake
python tools/bake/encode.py --full r6-bake r6-export/eiffel_geometry.json --validate-only
blender -b -t 2 --python-exit-code 1 --python tools/bake/bake_cycles.py -- --full r6-export/eiffel_geometry.json r6-bake --room hall --samples 512 --threads 2
python tools/bake/encode.py --full r6-bake r6-export/eiffel_geometry.json --oidn --room hall
# Repeat room matrix per workflow; salon/bedroom also sun*_direct.
python tools/bake/round6_piece_reference.py ref.json --albedo-export r6-export/eiffel_geometry.json
# Download verified Sofa 03 .blend using SOURCES.md. No texture assets needed.
blender -b --python tools/bake/round6_cc0_extract.py -- sofa_blush sofa_03_1k.blend sofa.json
blender -b --python tools/bake/round6_cc0_extract.py -- club_chair sofa_03_1k.blend chair.json
python tools/bake/round6_cc0_model.py ref.json cc0.json sofa.json chair.json
blender -b --python tools/bake/round6_model_blender.py -- ref.json cc0.json studio
# Curtain: subset ref.json to curtain_frenchdoor, use round6_model_geometry.py, then same Blender step.
# Merge model JSONs and copy GLBs/BLENDs to output; run round6_model_review.py ref.json combined.json studio output.
```
Claude: pull this directory and `tools/bake/round6_*.py`. Check loader/per-piece exporter on the intended integration build before re-export, re-bake replacement receivers and LOD policy. Use existing materials and light/halo positions for any A4 chandelier. Do not attach A4 until Ollie approves it in the actual suite.

## Continuation: A4 and original-bake recovery

The [A4 model review](models/a4/REVIEW.md) includes 8 comparison sheets and nine GLB/BLEND pairs per LOD (bed split in two). All candidate GLB gates passed, including corrected salon chandelier crystal and rose. Best value: bergère, bed, commode, chimneypiece and both chandeliers; keep the original tub by default. Other curtains and second club chair reuse the existing approved-candidate geometry/transform. No code in `src/` changed.

[Recovery workflow run](https://github.com/trimbaland/Places/actions/runs/50257521352): the original workflow successfully baked 512 samples for foyer, bathroom and shared, but OIDN failed to import `libtbb.so.12`. Reuse the raw artifacts rather than baking again. Hall had an HTTP 403 downloading Blender; recovery runs hall alone with cache/retry. Original bedroom completed 512-spp raw rendering and hit the same OIDN dependency failure; salon is still rendering. Recovery's OIDN dependency smoke check and artifact downloads passed. Foyer raw hash verification passed (22 arrays, two pages). Current RGBM quality gate still fails, as intended: only 4/18 maps meet grain limits; standard filtered RGBM has 13.42–100.00% p99 error across 18 maps. **Decode-before-bilinear diagnostic passed 18/18 under 0.5%, worst 0.4232%; linear half-float passed 18/18, worst 0.0463%.** These are numerical experiments on the identical sample coordinates, not runtime approval; evaluate shader cost of 4 texture fetches vs linear half-float room paging. Bathroom and shared recovered successfully through encoding too (33 and 22 raw arrays verified respectively), then failed the unchanged quality gate. Across all 63 recovered maps, 10 pass grain, zero pass existing filtered RGBM, **63/63 decode-before-filter** (worst 0.4518%) and 58/63 direct linear half-float (five very dark bathroom maps have quantization/underflow; retest normalized half-float per group). See [per-map measurements](bake/recovery_metrics.json). Need chart-aware denoise/contact checks, leak tests and engine patch alignment. Do not attach any current maps until all gates pass. Original artifacts expire 25 Dec. `r9-round6-recover.yml` can be dispatched for salon and bedroom when their raw artifacts exist (the bedroom artifact now exists).

## Additional experiment: isolated-chart guided denoise

New `tools/bake/round6_chart_denoise_trial.py` packs separate lightmap charts into temporary 24-px-padded rectangles, replicating only their own edge texels before OIDN. This avoids cross-chart contamination without rejecting the 6-px border of each narrow chart. On the local 128-spp hall preflight the sky's measured grain drops **24.33% → 0.623%**, sunA **35.34% → 0.703%**, lamps **54.10% → 2.01%**, chandelier **9.55% → 2.74%**; sunG and sunS also remain below 0.8%. Four of nine light groups pass grain instead of two. The uncalibrated light groups reaching the hall from remote rooms remain very noisy; isolated denoise is not a blanket pass. Mean lamp irradiance drops 7.5%; bathroom contribution drops ~16.5% (nearly dark). The synthetic four-texel contact-shadow fixture preserves a dark strip but lifts its mean from true 0.080 to 0.087 and slightly softens edges; actual contact preservation is **not** established. [Report](bake/hall-local/isolated_denoise_report.json) and [raw / baseline / isolated atlas comparison](bake/hall-local/isolated_denoise_comparison.jpg). These are still atlas diagnostics, not in-app visuals. Re-run the experiment on all recovered 512-spp maps, independently validate contact shadows against high-sample reference, and only then consider changing the production encoder. Current encode path/gate unchanged.
