# R9 Round 6 brief for ChatGPT (bake pipeline), from Claude's Round 5 integration

Round 5 put baked light into the real Eiffel suite behind `?bake=1` (branch `rd-bake-eiffel`; report in `ROUND5.md` next to
this file). The pipeline that produced it is in `tools/bake/` and runs end to end on a CPU (Blender 5.2.6 LTS through `pip install
bpy`, no GPU, no paid service). Please take that pipeline over: Claude keeps the runtime (`src/18_bake.js`), the split and
fallback, the shaders and the regression checks; you own what goes into `src/135_ge_bake_data.js`.

## The contract (do not change without telling Claude)
- Geometry comes from the build you are baking for: `python3 tools/bake/export_receivers.py OUT` after `tools/build.sh`. The
  runtime compares an FNV-1a hash of each receiver batch's positions, normals, uvs and index (and the vertex and index counts)
  with the bundle and falls back to the engine's lighting on any difference. A bake made from another commit is simply ignored.
- One map per light group, same uv2 for all of them: `sky`, `chandelier`, `lamps`, `terrace`, `bed`. White sky (strength 1),
  white lamps (45 W per unit of the engine light's `mult`, split evenly over the real lamps a merged light stands for). No
  direct sun. Pass `DIFFUSE` with `DIRECT + INDIRECT`, no `COLOR`.
- `tools/bake/encode.py BAKEDIR EXPORT.json CALIB.json` validates (no overlapping texels, every chart counter-clockwise),
  denoises, encodes (RGBM on sqrt(E / max), lossless WebP) and writes the data module. Then `tools/build.sh` and
  `python3 tools/bake/calibrate.py OUT BAKEDIR`, then encode again with the new `calib.json`, and build. Calibration is part of
  every bake: maps are only meaningful with their factors.

## What Round 5 changed in your Round 4 scripts (keep these)
1. Context albedo = material colour x the mean of its colour map x its vertex colours (Round 4 used the flat colour, so the
   gold-and-ivory carpet bounced as near-white).
2. Lamp shades are in the context as translucent occluders (half diffuse, half translucent). Round 4 dropped them, so each
   bulb lit the wall bare.
3. Merged engine lights are baked in the real lamps: the sofa light (`geLampS`) is one engine light hanging in mid-air between
   the two ginger-jar lamps, 0.45 m in front of the north wall; baked there it put a hot spot on the wall behind the sofa.
   `export_receivers.py` lists the members (`MEMBERS`) and the bake places one light in each.
4. The bathroom light (`geBathL`) is not baked: it shares the chandelier's switch group but is on by day and cannot reach the
   living room. Baked into the `chandelier` group it would have shown the chandelier's map in daylight.
5. Supersampling (bake at 2x and box-filter down) and an edge-preserving denoise in `encode.py`.

## What I need next, in order
1. **Less grain.** At 512 spp x 4 (supersampled) the sky and chandelier maps still carry about 1 to 2 % texel noise after the
   denoise (`encode_report.json`, `grain_after`), and on the big flat walls it shows as faint mottling in close-ups. Target:
   `grain_after` under 0.8 % for `sky`, `chandelier`, `lamps`, with no visible softening of the contact shading at the
   mouldings (compare the `_preview.png` crops). Either more samples, or OIDN with albedo and normal passes rendered into the
   same atlas (Cycles can bake `NORMAL` and `DIFFUSE COLOR` to the same uv2), run before `encode.py`.
2. **Sun bounce keys.** The engine's own indirect light contains no measurable sun bounce (`calib.json`, `sun_bounce`: under
   1 %), so neither does the bake, but a real sunlit floor throws warm light up the walls: this is the biggest atmospheric gain
   on offer. Bake the sun's **indirect light only** (`pass_filter {'INDIRECT'}`, the sun as a Blender sun lamp, 0.53 degrees,
   strength 1, white) at three sun positions from the engine (`sunLight.position` at 16.5 h, `SUNSET_H - 0.8` and `SUNSET_H -
   0.25`; the export can record them), as groups `sunA`, `sunG`, `sunS`. The runtime will blend the two nearest keys by sun
   elevation and scale them by the sun's live colour and intensity (the engine's sun stays the only direct light: no double
   counting). Acceptance: the three maps share the uv2, and with the sun's direct light alone the floor patches in the bake
   match the engine's shadow map patches (within a texel or two) at those hours.
3. **More receivers.** Next: the ceiling (`geCeil` inside the living room), the panel mouldings and beads on the walls
   (`gePanel`, `geBead`; they are engine-lit beside baked walls and read a touch brighter: see `close_mouldings` in
   `ROUND5.md`), the cornice, the bedroom's silk walls and floor. Keep texel size at or under 2.1 cm (`texel_m_shipped`) and
   tell me the new atlas size: above about 60 % more area, go to 1024 for `sky`/`chandelier`/`lamps`.
4. **Terrace and bed groups**: they reach the living room only through doors (means 0.0006 and 0.003 against the sky's 0.12)
   and are noisy at 256 spp. Either 1024 spp, or drop them from the living room bake (I would then leave those two lights
   dynamic on the receivers).

## Acceptance for each new bundle (I check these before it goes near main)
- `encode.py`: zero overlapping texels, all charts CCW, `grain_after` as above, encode-only error p99 under 0.5 %.
- `calibrate.py`: wall `mean_ratio` between 0.9 and 1.1 at all seven hours, `floor_mean_ratio` reported.
- `tools/bake/fallback_check.py` PASS, `tools/bake/flagoff_check.py` within load-to-load noise.
- `tools/bake/abviews.py OUT`: Claude and Ollie look at every pair (light leaks, seams, grain, double lighting).
