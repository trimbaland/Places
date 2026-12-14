# Sky-matched aerial perspective — Capri and Zermatt
**Hold for visual review. The corrected comparison changes all 12 views and restores the originals exactly.** The strongest effect is at Zermatt. Keep the authored sky, lighting and reflection paths until the terrain tint is approved.

## Why / method
v78's PATCH_HAZE already computes height-integrated scalar extinction and derives toward/away colours from physical sky JS. But it blends the tone-mapped/encoded object with tone-mapped/encoded airlight, and approximates azimuth with a single interpolation. rdHazeShader moves attenuation + in-scattering into linear radiance before the existing grade and encoding. Reuses tPhysSky, current uPhys scale, the exact current artSky GLSL function (renamed to avoid collisions), and cloud-darkening uniforms from SHU. One bilinear sample of the existing physical sky texture along the terrain viewing direction (below horizon clamped to horizon). The sky itself uses 4-tap cubic sampling and cloud/sun layers; this is a close clear-air base-sky approximation, not exact skyFull/clouds or full spectral multiple scattering. Existing authored density, scale height and weather remain. Stable height integral handles equal endpoint heights / zero extinction; no new view-dependent CPU update. No forced haze strength changes, no change to sea shader, moon/sky grade, distant village geometry or near room materials. Existing sea haze can mismatch terrain; check coastline. Physical distance/viewpoint geometry not validated here, no external photo-derived color targets in this pilot. Do not hide bad geography with fog.

## API
tools/rd/v78_sky_haze.js: rdHazeInstall() only at load, WebGL2 and physical sky, target place only; wraps existing onBeforeCompile and cache keys. set(on) switches a uniform, off restores exact existing PATCH_HAZE path. register(PERF_FEATURES,available) returns unregister; dispose outside XR, never compile mid-session. Prewarm original/altered terrain variants and reflection/shadow/capture paths at load. Shared sky texture/uniforms already updated by place. 0 added geometry, draw passes and texture allocations by design; one extra sampler binding + one filtered lookup and scalar extinction/artSky arithmetic per terrain fragment when enabled; one variant per patched material key. Actual warmup count/calls/tris in manifest. No measured Quest GPU time.

## Corrected comparison

Run `python tools/rd/v78_sky_haze_ab.py capri` or substitute `zermatt` after the normal build. The corrected script installs the shader once and keeps the uniform reference across poses. Use only [these results](../evidence/sky-haze-fixed/). The earlier comparison changed only 2 of 12 views.

| Place | Views | Mean absolute RGB change out of 255 | Pixels changing by over 3 levels | New programs at warm-up |
| --- | ---: | ---: | ---: | ---: |
| Capri | 6 | 0.24–1.52 | 4.49–19.49% | 4 |
| Zermatt | 6 | 2.33–6.19 | 24.58–52.84% | 1 |

The original, off and restored samples agree exactly. Neither draw count nor triangle count changes. No new programs during timing. Raw main pass, phone and headset density, at 45 minutes before sunset, sunset and 30 minutes after. The first view is an unpatched reference. Subsequent baselines use the off path. SwiftShader cannot establish device cost.

**Image review.** The Capri stacks get a little warmer and softer against the horizon. At Zermatt the golden-hour valley picks up a noticeable orange tint and the rock face loses contrast. The mountain becomes cooler at dusk. Try a weaker near-terrain mix before considering that view. Inspect the sea/reflection boundary and both eyes before a rollout. No production changes.
