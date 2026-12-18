# R9 Round 6: runtime integration and the bake contract (Claude, 18 Dec 2026)

Branch `rd-bake-eiffel-r6-runtime` (from ChatGPT's `16922f7`). Nothing merged to main, nothing published.

## What's in the runtime now

**Models (`src/18_models.js`, data `src/136_ge_models_data.js`)**
- `tools/models/glb2js.py` turns the six GLBs into a data module (base64 float32 / uint16 arrays, glTF v flipped to Places' flipY). It's built as its own bundle, `places/eiffel-models.<hash>.js` (build.py `EXTRAS`, 1.35 MB), fetched only when the switch is on. There's no GLTFLoader.
- **The switch.** `?models=1`, `window.__models = 1`, or the place's own control: on the phone, Time sheet → "Furniture (test)" → Current / New models; in the headset, the Evening row → New furniture. It's remembered (`places-models`). The phone reloads; the headset swaps the place in place.
- **Binding.** The builders ask `modelPut()`. When the switch is on they skip their own geometry but keep their colliders and contact shade.
  - `geRollSofa` (the 2.3 m salon sofa).
  - `geClubChair` (the two salon chairs, the bedroom chair with its linen cushion).
  - The four curtain sets in `geWindows` (the whole set: rod, board, valance, fringe, drapes, sheers, tie-backs).
- **Material slots → Places materials.** velBlush → geVelB, velMust → the chair's upholstery, damaskC → geDamC (the bedroom chair's cushion: geLinenW), geLegWood → geLacq, sheer → geVoile, fringe → geGoldM, gilt → geGild. uv0 is divided by each material's `tile`, as the Builder does.
- **Placement.** The sofa and chair GLBs are the old pieces turned by PI, so they're placed at `ry - PI`. The curtain set's centre is 0.151 m off the wall (its footprint is 0.302 deep), turned by `wall ry + PI`. All four openings are 1.4 m wide, so there's no stretching.
- **LOD.** Pieces merge into one mesh per cluster (salon, bedroom), LOD and material. LOD1 shows past 6.5 m from the cluster's middle, with 0.5 m hysteresis. It's a visibility swap on the same materials, so nothing compiles. `window.__modelLod = 0/1` forces a level.

**Lightmaps, schema 3 (`src/18_bake.js`, alongside round 5's schema 1, which is unchanged)**
- **Pages.** Each page has one sky map (RGBM on sqrt, as round 5) and one or two lamp maps. Each lamp map holds three lamp groups as sqrt-encoded mono channels in R, G and B, alpha unused (a browser drops RGB where alpha is 0). That's at most six lamp groups per page and three texture reads per pixel.
- **Gains.** Every frame, each group's live gain (its lights' intensity, flicker, switch, turn-down and colour) goes to each page that carries it.
- **Batches across pages.** One batch can be split across pages (e.g. `static:gePaint` in every room); all its parts are split in one pass. A model mesh (`model:<cluster>:0:<material>`) is a receiver like any static batch.
- **Safety checks.** Every receiver batch is hash-checked before anything changes. A triangle on two pages, an unknown page or group, a missing batch, or pages over `maxMiB` (default 64) all mean fallback, with the reason logged.
- **Residency.** Pages stay resident and are uploaded at load (`initTexture`), so no texture uploads happen in a headset session.
- **Calibration.** `bakeProbe(path, size, pageId)` probes one page at a time.
- **Tested** by rewriting round 5's bake as schema 3 (`tools/bake/to_schema3.py`): it renders the same as schema 1 (ab/schema1_vs_schema3_*.jpg, within load-to-load noise). A synthetic two-page set with a split batch and two model meshes attached cleanly.

## Checks (SwiftShader; nothing measured on the Quest)

| | Current furniture | New models |
|---|---|---|
| budget.py ge-living | 2.78 | 2.69 |
| ge-terrace | 1.14 | 1.12 |
| ge-lounger | 2.24 | 2.09 |
| ge-sofa | 2.63 | 2.54 |
| ge-bed | 2.12 | 2.04 |
| triangles (living) | 534k | 547k |
| draw calls (living) | 179 | 184 |

The models cost the same or a little less (within noise): +13k triangles, +5 calls. Eiffel still fails the cap as before, which isn't the models' doing.

- **Mid-session compiles.** xrsession with the models on: 0 new programs.
- **Flag off.** Unchanged against `16922f7` (flagoff.json, within load-to-load noise).
- **Other places.** paraty boots.
- **Seat height.** The new sofa's seat is 0.51 m (old 0.58); the sofa eye at 1.24 is 0.73 above it, in the soft-seat range.

## The contract for the full-suite bake

1. **Geometry.** Bake from this branch's build **with the models on**:
   `bash tools/build.sh && QS='&models=1' python3 tools/bake/export_receivers.py --full OUT`
   (round6_export.py now takes `QS`, forces LOD0 and exports `model:<cluster>:0:*` meshes as receivers; LOD1 meshes are hidden and stay out of the context). My run: 122 batches, 177,518 context triangles, 120,307 receiver triangles (salon 75,619, bedroom 27,720, hall 1,214, foyer 7,047, bathroom 8,689, shared 18), geometry_sha256 `7b62e078…` (integration/export_summary_models.json). Re-run it yourself; the hashes in your export are the ones the runtime checks.
2. **Receivers.** Every exported receiver keeps its triangle list; the uv2 you make for it is per triangle (three corners), as in round 5. The models' own TEXCOORD_1 isn't used: instances share it, so give every instance its own charts like any batch. Sheers stay out (transparent). Consider leaving the fringe (geGoldM, metallic) out too.
3. **Groups.** sky + chandelier, lamps, bed, bath, terrace. **Drop sunA/sunG/sunS**: round 5 measured the sun's bounce at −0.4 % of the indirect light, and the sun stays dynamic. Each page lists only the groups that reach it (`ch`, at most six; bath only in the bathroom, and so on).
4. **Encoding per page.** `sky`: RGBM on sqrt(E / sSky), 8-bit lossless WebP, alpha = M ≥ 1/255. `lamps`: one or two RGB lossless WebPs, channel = round(255·sqrt(E_mono / sCh)) with E_mono the group's mean over RGB (lamps are baked white; colour comes from the live light). Scales in `sSky`, `sCh`.
5. **Memory.** All pages together ≤ **64 MiB** of GPU memory (size² × 4 × (1 + lamp maps) per page). The runtime refuses more. Your current plan (22 pages × 9 maps, 792 MiB at 26 % coverage) needs:
   - packing to ≥ 60 % coverage;
   - 512² pages for the hall, foyer and shared;
   - 1024² only where the texel target needs it;
   - the sun maps gone.
6. **Data module.** `bakeData({schema: 3, place: 'eiffel', ver, enc: {Rs}, maxMiB: 64, groups: [{id, k, a?, b?}], pages: [{id, room, size, sky, lamps: [..], ch: [..], sSky, sCh: [..]}], receivers: [{batch, h: {vc, ic, p, n, u, i}, page, k?, tris, uv2}], lights: [{key, group, pos, mult, w}]})`. `h` is FNV-1a of the batch's position, normal, uv and index arrays, as round 5. `k` (optional) is the receiver's factor per slot [sky, ch...]. Write it to `src/135_ge_bake_data.js`, replacing round 5's.
7. **Quality gates, unchanged.** Grain < 0.8 %, no leaks, bilinear RGBM p99 within your gate. Don't hand over maps that fail, as your hall preflight did. I calibrate (per page, with the probe) once the maps pass.

## Not done

- No calibration or visual check of a real full-suite bake: there isn't one that passes yet.
- No Quest measurement.
- No A4 chandelier: that waits for Ollie's decision on the three pieces.
- The models' look still needs Ollie's verdict. The sofa is more ornate, with a camelback, and the chairs are a two-seat sofa cut down, with shorter feet (see ab/).
