# Santorini paving relief profile
**Parked after the render test.** The two table frames contain no useful changed paving pixels. The other two views show a small area of floor behind a lounger. These four results cannot support a visual upgrade decision.
- tools/rd/v78_paving_profile.js: rdPaveProfile(L,W,H) performs periodic 3x3 smoothing, connected hysteresis bright-mortar mask (.785 weak/.84 strong), isolated highlight rejection and small enclosed hole fill, capped periodic chamfer distance and rounded stone crown. Height .08 in mortar, rising to .94 inside stones. Chamfer approximate rather than exact Euclidean. Reuse phTile's matching tangent-space normal generator and original fine-detail weighting. Existing albedo/roughness, tile scale, 26mm parallax depth, lighting and shader sampling count unchanged. No geometry, draw calls or shader arithmetic added by design. rdPaveInstall() load/QA only, set(on) swaps paired height and normal, keeps actual compiled uniform bindings, register(PERF_FEATURES,available), dispose outside session. Duplicate alternative 512² RGBA8 height+normal mip chains ~2.67 MiB in QA; replacement-only production would have no net map allocation growth. Warm texture uploads and programs before entering XR.

## Evidence

Run [49170042996](https://github.com/trimbaland/Places/actions/runs/49170042996) completed four comparisons. [The mask](../evidence/paving-profile/mask.png) identifies 37.32% of this tile as mortar. The filled joints are visible in [the new profile](../evidence/paving-profile/height.png). The inspection texture called original.png is the original **height** map. Do not use it as a colour reference.

| Pose | Phone MAE /255 | Wide MAE /255 | Pixels changing by over 3 levels, phone / wide |
| --- | ---: | ---: | ---: |
| Table | 0 | 0 | 0% / 0% |
| Grazing | 1.632 | 0.728 | 13.17% / 6.03% |

The off and restored frames match exactly. The test adds one warm-up program and 2,796,200 texture bytes, with no extra draws, triangles or timed programs. Use a new camera aimed at unobstructed terrace floor before making a visual choice. Keep the authored relief in the meantime. Reproduce with `node tools/rd/v78_paving_profile_test.js` and `python tools/rd/v78_paving_profile_ab.py` after building v78.
