# Places: explorable VR locations

A single-file Three.js (r128) web app containing a growing set of explorable places: Paraty, Paris (Saint-Germain), the Orient Express, Bangkok (Silom Soi 4) and Capri. You can view them on a phone, in phone-VR or in a WebXR headset. The owner is Ollie. He adds a new place regularly, one chat per place.

## Working with Ollie
- He views on an **Android phone (portrait)** and a **Quest 3S with hand tracking only** (he has no controllers, so never assume them).
- He likes candid, short updates. He wants changes checked in renders before you say they're done, and issues fixed, not deferred.
- **Keep usage low.** Work in one chat per place, send him batched feedback rounds, and render a standard set of views rather than many single shots. Never `Read` the `*_tex_data.js` / `*_photo_data.js` files: they are megabytes of base64. Use `grep` for keys instead.
- **Live app:** https://claude.ai/artifact/5V6dhR1MdvZWYfJGmwBcRi. Always republish to this URL: Artifact tool, `url` = that link, file = `/mnt/user-data/outputs/places_vNN_<what>.html`. The latest is v21 (artifact version 51).
- When a place is finished, commit and push, and add anything a future chat needs to this file.

## Build and layout
- `tools/build.sh` concatenates `src/00_ui.html` with `src/[0-9][0-9]_*.js` in name order, producing `dist/bar-da-praia.html` and `dist/app.js`, then runs `node --check`. Module names must match `NN_name.js` or the build skips them.
- At runtime three r128 comes from a CDN. The tests serve `vendor/three.min.js` instead.
- Engine modules:
  - 01 core: `LOCS`, `defineLoc`.
  - 03 render:
    - `SHU`, the shared uniforms;
    - `GLSL_SKY` (sky and art-sky);
    - `patchStd`, `stdMat` and `texMat`;
    - `installGrade` (the grade, inside ACES tone mapping).
  - 04 build helpers: `SB` (static batcher), `mtx`, `cylG`, `colRect` colliders.
  - 10 time/sun/weather: each frame it resets the place grade, then calls `LOC.envPost`.
  - 11 sound.
  - 12 nav grid and collision.
  - 13 modes, tour, walking, UI sheets: `goSpot`, `sitAt`, `switchPlace`.
  - 14 phone VR, and `14_xr_headset_vr.js` (WebXR hands).
  - 15 staged loading, main loop, `window.__qa`.
  - 18 photo textures: `phLoad`, `phTile`.
  - 37 physical sky (Rayleigh, Mie and ozone, with a JS twin).
- Place files:
  - Paraty: 19, 34, 35.
  - Paris: 20, 32, 33.
  - Orient Express: 21, 30, 31.
  - Bangkok: 22–29.
  - Capri: 38–43:
    - 38: terrace, piers, plants, materials;
    - 39: rocks, sea, boats, headland;
    - 40: `defineLoc`, look keyframes, env, UI, sound;
    - 41 and 43: texture data;
    - 42: clouds, village, sails.
- **New place:** add files numbered after the last one (44+), ending with `defineLoc({...})`. Use `40_capri_life.js` as the template: it shows every key, including stages, spots, seats, start, envPost, plights, sound hooks and qaKeys.

## Gotchas that cost time before
- `patchStd(mat, {key: 'xx', ...})`: every custom-shader material needs a **unique `key`**. The program cache key is `'bp'+key`, and a collision silently reuses another shader.
- Photo textures are sRGB. Custom shader samples must decode them with `pow(c, vec3(2.2))`.
- Tone mapping is ACESFilmic. A `ShaderMaterial` that includes `tonemapping_fragment` must carry the `SHU` grade uniforms (`uGrOn`, `uGrLift`, `uGrGain`, `uGrGam`, `uGrSat`, `uGrCon`). Without them it skips the place grade (see `CP.cloudU`).
- **Look and grade per place:** `LOC.envPost` sets the grade (`uGr*`) and the sky hue (`uArt*`: horizon toward and away from the sun, mid sky, zenith, band width, glow knee) every frame from keyframes keyed by sun elevation. Copy `CP_LOOK` in `40_capri_life.js`.
  - Ollie's per-time-of-day **reference images** are the best target: sample their colours and match the renders side by side.
- Large vistas need `camera.far` raised in `LOC.start`. Capri uses 50000.
- Shared engine edits affect every place. After touching 01–18, 37 or `00_ui.html`, boot another place (`python3 tools/qa_all.py paraty`).
- Canvas textures drop RGB where alpha is 0, so build alpha textures as `DataTexture`. Clouds use premultiplied alpha.
- The sun's direction comes from lat, lon, day of year and `bearing`. Capri rotates the scene with `SEA_BEARING` so the sun sets just right of the stacks.

## Testing (swiftshader is slow: about 1–3 min per boot, so batch views into one call)
- `python3 tools/rv2.py PLACE PREFIX '{"name": VIEW, ...}'` writes `/tmp/PREFIX<name>.jpg`.
  - VIEW keys:
    - `spot`, `seat`, or `pos` + `look`;
    - `hour`, or `rel` (minutes from sunset);
    - `weather`.
  - Env: `W`, `H` (default 412×860 phone portrait; use 960×720 to compare with references) and `PRE` (JS run before the render).
- `tools/look.sh PREFIX` renders Capri at night, sunset, day and twilight as one sheet. Set `VIEW=table` for the seated view. Adapt it for a new place.
- `PLACE=x python3 test.py checks` runs the layout checks: colliders, nav and tour clips.
- `python3 tools/qa_all.py p1,p2` boots places and reports errors. Set `MOTION=1` to add `__qa.motion()` (tour and sunset timing). `__qa.audio()` hangs headless, so skip it.
- Other tools:
  - `tools/mob.py` and `tools/mob2.py`: phone touch emulation;
  - `tools/ui.py`: UI;
  - `tools/xrmath.js` and `tools/xrsim4.js`: XR teleport maths.

## Textures
- Ollie makes texture sheets: AI-generated grids of tiles, one sheet per batch. In the **first reply** of a new place, give him the full list of textures needed so he can make the sheets in one go.
- `tools/tex/phlib.py` with `run_cp.py` / `run_cp2.py` is the pipeline: crop, make seamless, grade and encode WebP base64 into `src/NN_*_tex_data.js`. It's an example to adapt per place.

## Open items
- Frame rate on the Quest is unmeasured on the device. WebXR may be blocked inside the claude.ai viewer (the app's card explains this).
- **Planned next:** lazy-load each place, so its textures and code load only when picked. The app is 6 MB and grows by about 1–2 MB per place, and everything loads up front today.
