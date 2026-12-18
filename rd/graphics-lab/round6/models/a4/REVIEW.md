# R9 R6 A4 expanded model candidates — 18 December 2026

**Offline candidates, not a replacement runtime or final approval.** All review images are matched Blender Cycles studio renders against geometry extracted from the actual Places builders. Same camera and swatch colors; actual tiling materials, lighting, room joins/collision and Quest behavior are not demonstrated. The earlier CC0-first sourcing direction is applied. See [source/licence register](../SOURCES.md) and [machine-readable GLB report](model_report.json).

| Piece | Original triangles | LOD0 | LOD1 | Studio judgement |
|---|---:|---:|---:|---|
| Bed (2 meshes/pages) | 7,200 | 8,995 | 3,396 | Worth A/B; fuller upholstered shapes, rounded shams, fabric folds, less boxlike runner. |
| Turn-down fold | 38 | 938 | 276 | Optional; underside no longer reads black in studio. Check complete bed and actual switch/material normals. |
| Bergère | 7,836 | 6,213 | 2,151 | Strongest value: sculpted gilt frame, carved crest/apron, rounded seat, reduced geometry. |
| Commode | 1,934 | 4,888 | 2,048 | Worth A/B; inset rounded drawers, oval gilt hardware, curved marble corners, better legs. LOD1 is 42% rather than one-third. |
| Chimneypiece | 936 | 4,999 | 1,631 | Worth A/B; fluted pilasters, garland and stepped moulding are visible. Check aperture against retained black firebox and hearth. |
| Salon chandelier | 8,644 | 12,995 | 4,495 | Worth A/B; new brass scrollwork and visible support chains, intact rose and lowest crystal. |
| Bedroom chandelier | 5,356 | 8,999 | 3,098 | Worth A/B; more refined form and corrected disconnected-looking shaft, same candle locations. |
| Tub | 1,216 | 5,298 | 1,408 | **Do not replace by default**: rolled lip and flush gold rings are subtle for the LOD0 cost. Keep existing taps/tray unchanged. |

All 18 exported GLBs verified indexed triangles, named material meshes, finite unit normals, UV0/UV1 attributes, UV1 CCW with no degenerate triangles. Pre-export atlas raster reports zero overlapping texel centers, reversed or degenerate UV triangles, 4.5 px edge guard, zero padding and metric density violations (1cm maximum per-axis target). Bed frame/bedding have co-located independent charts to fit the target; combined bounds differ by 2.0/2.2mm. Largest individual envelope deviation is 9.3mm (salon chandelier LOD1), less than 20mm. UV0 is *chart-local* metrically scaled, not perfectly isometric; real damask and timber pattern continuity must be checked. UV1 raster verification excludes subpixel-only overlaps; no runtime attachment or actual render budget run.

## Visual critique by sheet

- **Bed:** Front reads as more deeply upholstered, with softer corners and tightly arranged shams. Three-quarter shows rounded mattress and flowing runner. Detail shows the runner's edge is still a touch uneven and large folds on the foot could read as faceting with actual linen. Silhouette fits current width/depth and slightly smooths headboard corners. Verify original bedside positions and the separate night fold.
- **Turn-down:** Front/three-quarter show the same triangular fold outline with light underside; no longer an obviously black triangle in this renderer. Detail remains restrained rather than heavily draped; silhouette near identical. Integration must place both sheets on the bed, not show alone, and avoid coplanar surfaces.
- **Bergère:** Front/three-quarter: carved crest, scallop apron and larger exposed gilt arm links provide period character. Detail: arm upholstery/gilt boundary has minor angularity, and the source changes relative arm/back silhouette. Silhouette is richer, with thicker frame than the current chair. Check seat eye height and textile grain.
- **Chimneypiece:** Front, three-quarter and detail clearly show fluting, stepped cornice, garland. Small dark joins at the pilaster bases need checking with marble and the retained firebox; opening must not interfere with grate or fire. Silhouette stays in the envelope.
- **Commode:** Front shows separate rounded drawer faces and oval pulls; three-quarter shows more natural top and leg transitions. Detail looks markedly more finished but marquetry is only a flat swatch, so it needs real UV tiling review. Silhouette is unchanged in width/height.
- **Salon chandelier:** Front and silhouette show original rose, both tiers and hanging crystal tip. Three-quarter is richer; connecting chains make the previously floating drops plausible. Detail: metal curl and pan profiles are visible but the narrow lower connection and sparkling crystals need a real night view. LOD1 must be checked in headset, not inferred from the LOD0 sheet.
- **Bedroom chandelier:** The old suspension rod looked disconnected; new front/three-quarter show a longer, uninterrupted suspension and finer arms. Detail focuses on shaft/candle cups (some detail falls outside the close crop); silhouette maintains original lower crystal and envelope. Preserve existing halos and attachment transform.
- **Tub:** Front/three-quarter show tighter flush rings and smoother rolled lip. Detail difference is subtle without the porcelain material and surrounding bathroom; silhouette is similar, extra triangles are not justified yet.

## Integration map / reproduction

- `model_report.json` records original captured anchors and `source_to_local_yaw`; invert capture transform for placement. Chandeliers are floor-local asset geometry captured relative to ceiling fixtures, not new light/halo positions. Preserve all original light logic; if replacing only decorative parts, do not double-draw retained bulb/wax/rose geometry. All 4 curtain aliases have matching dimensions; use the single existing French-door asset with each recorded transform. The other club chair reuses the Part A chair GLB.
- Original captures from the R5 geometry `3ef47ea` (no runtime changes in Round 6). Install `numpy==2.3.5 pillow==13.0.0 scipy==1.17.0 xatlas==0.0.11 rectpack==0.2.2 fast-simplification==0.1.13 playwright==1.62.0`. Blender 4.3.2, 32 spp studio. The source texture for Arm Chair 01 is used solely for material classification and is not committed. Source register lists exact 1K Blender versions/hashes.

```sh
bash tools/build.sh
python tools/bake/round6_a4_reference.py ref.json --albedo-export r6-export/eiffel_geometry.json
# CC source file layout as described in source register; also obtain its 1K Diffuse JPG.
blender -b --python-exit-code 1 --python tools/bake/round6_a4_source_extract.py -- CC/ArmChair_01/ArmChair_01_1k.blend CC/ArmChair_01-geometry.json
blender -b --python-exit-code 1 --python tools/bake/round6_a4_source_extract.py -- CC/Chandelier_03/Chandelier_03_1k.blend CC/Chandelier_03-geometry.json
python tools/bake/round6_a4_geometry.py ref.json models.json CC
blender -b -t 4 --python-exit-code 1 --python tools/bake/round6_a4_blender.py -- ref.json models.json studio
python tools/bake/round6_a4_review.py ref.json models.json studio rd/graphics-lab/round6/models/a4
cp studio/*.glb studio/*.blend rd/graphics-lab/round6/models/a4/
```

## Claude's integration gates

No code in `src` has changed. Need approved visual choices first, append loaded variants and colliders at original anchors, run per-piece textured comparison and placed view checks, then bake exact replacement geometry (never reuse original receiver hashes), validate all hours incl turn-down, shade budget, `fallback_check`, `flagoff_check`, preflight and Quest performance.
