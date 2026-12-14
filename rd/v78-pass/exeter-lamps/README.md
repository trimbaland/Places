# Exeter bedside lamps

**Parked after the shader repair.** Both lamps now compile and switch correctly. The two bedside fixtures gain brighter local pools, but the phone view of the room changes across 54% of the frame. Light distribution still needs tuning. Keep the current lamps.

## What the experiment changes

The light count, grade, turn-down, shadows, desk lamp and original light pools stay fixed. The two named existing point lights use inverse-square falloff with a minimum distance of 18 cm and a smooth cutoff. A fabric shade transmits 32% sideways, rising to 100% towards the openings. Its emissive gradient is limited to 0.86–1.14. This is an approximation without an IES profile.

Use `tools/rd/v78_lamp_distribution.js` only in a scratch Exeter build. At load, `rdLampCollect(spot)` samples a 13 × 9 ray grid, `rdLampFit(samples,lights)` estimates two scales, and `rdLampInstall(fit)` wraps standard materials. Keep the installation alive across camera changes. Use `set(0)`, `set(1)`, `register(PERF_FEATURES,available)` and `dispose()` outside XR. The calibration ignores occlusion, bounce, grade and colour. Scales of about 0.453 and 0.434 still overestimate the room proxy by 20–24% and underestimate the low absolute bed contribution by about 80%.

## Results and reproduction

The first failure was caused by Three r128's cube-UV macros `m0` and `m1`. They expanded the shader's local variable names to negative literals. The renamed variables and regression test fix this. Discard the old exeter-lamps images.

[The repaired run](https://github.com/trimbaland/Places/actions/runs/49306515843) produced [four comparisons](../evidence/exeter-lamps-fixed/manifest.json) with no browser errors. Its final assertion failed because it required a visible change in **every** camera. The bed faces the TV and the unmodified desk lamp. No pixel there changed by more than three levels at 960 × 720. The manifest's complete status refers to capture only.

| Camera | Resolution | Mean absolute change /255 | Pixels changing by over 3 levels | Mean luminance change |
| --- | --- | ---: | ---: | ---: |
| Room | 412 × 860 | 4.749 | 54.42% | −4.12% |
| Room | 960 × 720 | 4.723 | 43.73% | −0.72% |
| Bed | 412 × 860 | 0.365 | 3.65% | −0.74% |
| Bed | 960 × 720 | 0.0038 | 0% | −0.007% |

The revised check requires both room views to change, limits spill at the TV to mean absolute change below 1/255 and caps the absolute mean luminance change at 5%. These criteria were applied retrospectively to the same four captures. They pass. Restored frames match exactly. Nine programs compiled at warm-up, zero during timing. No additional calls, triangles or textures. No headset performance measurement.

Run `node tools/rd/v78_lamp_test.js` and `python3 tools/rd/v78_lamp_check.py` from the root. To regenerate, build the app first and run `python3 tools/rd/v78_lamp_ab.py`. Retain the negative control if tuning the shade distribution. Inspect indirect light and wall spill before proposing an integration.
