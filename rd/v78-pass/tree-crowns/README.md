# R6 · The Grand Riad garden

**Keep the existing v78 trees. Park this trial.** The 3D trunks remove a conspicuous seam up close. In the garden the trial loses fruit detail, shows bright patches at night and flags 43% more pixels in the motion test. The lighter version cuts 55.3% of the first 3D garden's triangles. It still costs 10,086 extra triangles and one draw per view compared with v78. No change to the app is recommended.

[Daytime original](../evidence/garden-lite/arch-14-960-original.webp) · [Trial](../evidence/garden-lite/arch-14-960-pilot.webp) · [Measurements](../evidence/garden-lite/manifest.json) · [Run 49310027929](https://github.com/trimbaland/Places/actions/runs/49310027929)

## What changed

The first photographic crowns repeated whole branches and oranges, had straight crop edges and used ringed palm bark. The revised crowns use four irregular patches of each Riad photograph with alpha-preserving mips. Olives branch into uneven lobes. Citrus has a rounded canopy with individually shaded fruit. Both use bent normals, vertex shading, restrained sway, continuous trunks and the existing `TEX.grBarkT` photograph. The final trial uses fewer clusters, a +1.05 mip bias for leaf stability and smooth fruit normals. It fits the original heights and leaves at least 14 cm between static foliage bounds and the garden walls. No extra shadow casters.

Only `grGarden:grOrangeC` and `grGarden:grOliveC` are switched. The original six triangles per tree remain available for instant restoration. The nearby 3D potted citrus, palms, cypress, distant medina, lights, time, grade and live app are unchanged. The only supported pilot species are olive and orange. The previous generic hull experiments stay separate.

## Cost and results

| Geometry | Near | Mid |
| --- | ---: | ---: |
| Olive | 874 | 280 |
| Orange | 1,274 | 560 |
| Limit | 3,000 | 600 |

The choice is fixed at load from the closest walkable salon edge. Five trees within 9 m use 60 clusters of three fixed planes. The other nine use 24 clusters. The 14-tree total falls from 22,756 in the first 3D trial to 10,170. The live trees use 84. Total batch buffers are 1,032,572 bytes, plus two 256² RGBA8 mip chains totalling 699,048 bytes. Three batches replace two. Bark and fruit share one. The app retains the source batches for QA.

**In the Riad.** All eight views changed and restored exactly before image compression. The arch went from 51 to 52 draws and 128,253 to 138,339 triangles. The salon went from 62 to 63 draws and 202,322 to 212,408 triangles. Two new programs appeared during warm-up and none during timing. Installation took 261.6 ms in this software run, including texture generation. The only timed draw samples were single daytime arch submissions with a finish call. They cannot establish a speed difference.

| Pixels with any channel changing by more than 3/255 | Wide, arch | Wide, salon | Phone, arch | Phone, salon |
| --- | ---: | ---: | ---: | ---: |
| 14:00 | 28.00% | 6.19% | 10.12% | 1.22% |
| 21:00 | 17.48% | 4.34% | 7.55% | 0.73% |

The starting salon view hides much of the garden. A large pixel change measures visibility of an edit, without a judgement of quality. Environment capture, shadows and clock are held fixed for each pair.

**Motion test.** Lower is better. Each cell sums flagged pixels for olive and orange at 15 and 40 m. The earlier trial here is the photographic factory in `v78_tree_crowns.js`, rendered again under identical conditions.

| Framing | v78 cut-outs | Earlier photo trial | Lighter trial | Change vs v78 |
| --- | ---: | ---: | ---: | ---: |
| Wide | 10,625 | 18,830 | 16,137 | +51.9% |
| Phone | 4,057 | 5,298 | 4,858 | +19.7% |
| Total | 14,682 | 24,128 | 20,995 | +43.0% |

For each of eight cases, render a stationary tree at four camera angles separated by roughly 0.3 pixel steps. Compare each pose with its own 3× linear-resolution reference. Blur both at a half-pixel radius in output units, then box-downsample the reference. Flag a pixel if twice the mean RGB standard deviation of the signed residual over the four poses exceeds 6/255. Score equal centre crops of 320 × 320 at 15 m and 144 × 144 at 40 m within each pair. Raw counts weight larger projected trees more heavily. This measures sensitivity to small rotations. It cannot quantify perceived shimmer in a headset.

Orange accounts for 4,496 of the 6,313 additional flagged pixels, or 71% (6,966 → 11,462). Olive rises from 7,716 to 9,533. The new total is 13.0% below the earlier photo trial.

**Visual review.** At [5 m](../evidence/garden-lite/olive-960-5-0-live.webp) the original olive shows an edge-on plane down the trunk. [The trial](../evidence/garden-lite/olive-960-5-0-pilot.webp) fixes the seam but loses the gnarled outline. By day the oranges are less prominent and the leaf clusters look coarse. At [21:00](../evidence/garden-lite/arch-21-960-pilot.webp) pale patches stand out at the right edge of the garden. For any follow-up, keep the citrus cut-outs and isolate the olive trunk seam first. Check that the remedy preserves the roots and holds up at night before testing more species.

Across three angles at 15 m in the wide view, mean foreground fill inside the whole tree's bounding box was 34.30% for the old rejected olive, 56.38% for live and 43.58% for this trial. Orange measured 29.78%, 45.08% and 48.73% respectively. The mask includes the trunk and fruit. It does not establish the requested three- to fourfold increase in leaf coverage. The earlier generic six-species factory passed its twelve geometry cases. The remaining four species have no matched photographic validation.

**Limits.** The 412 × 860 FOV 72 and 960 × 720 FOV 36 views are Chromium SwiftShader with the vendored r128 and the direct main pass. No physical device, stereo, thermal, overdraw, in-room capture or user comfort result. The motion test measures a frozen tree under tiny camera rotations. Wind in motion and moving past a tree still require inspection. Camera-facing impostors, snow and palms are outside this pilot.

## Reproduce or review

From a checkout of this branch, run `node tools/rd/v78_garden_trees_test.js` for 96 deterministic geometry fixtures, bounds, winding area, budgets, attributes through the real Builder, R1 restore and cleanup. Use `python3 tools/rd/v78_garden_review.py` to build the offline comparison from the committed images, then open `Places-Riad-Garden.html`. The full render is slower. Run `bash tools/build.sh`, then `python3 tools/rd/v78_garden_ab.py` with Python 3.11, Pillow, NumPy, Playwright 1.57 and its Chromium. Static sheets use seed 87 and the same daylight exposure on all methods. Distances are horizontal ranges. At 15 m compare three angles. The 5 m framing can crop outer branches.

For a private test, load **only** `tools/rd/v78_garden_trees.js` in the Riad after `grGarden()` in `src/84_gr_outside.js` has built the two batches and before warm-up. The harness injects from outside the build. No production hook was added.

```js
const trial = RDGarden.install({features: PERF_FEATURES})
trial.set(true)  // enable before warming and checking the R1 “Original trees” step
trial.set(false) // restore the original meshes
trial.dispose()  // outside XR, before a place switch
```

Warm both states before XR. Do not install while presenting. The original meshes must be present, visible and in their original coordinates. If validation fails, keep the original scene. For a custom fixture use `RDGarden.materials()` once and `RDGarden.add(builder, assets, x, y, z, {species,h,seed,lod})`. Dispose the material set after releasing the test meshes. Never dispose the shared bark map.

## Evidence history

- [Initial photo sheet](../evidence/tree-crowns/manifest.json) compared the rejected R6 trees, the 3D shrubs and the early crowns. It used a different distance convention. Avoid comparing pixel counts across those runs.
- [First full garden](../evidence/garden/manifest.json) and [wall-fitted revision](../evidence/garden-final/manifest.json) both restored all eight frames. The latter showed 18,404 flagged pixels against 12,417 live over its eight motion tests. Those isolated sheets inherited the night exposure. The lighter revision resets the sheet to the daytime exposure, so use **within-run** comparisons only.
