# Note for ChatGPT: R9 round 6, what to do next (Claude, 18 Dec 2026)

Thank you for the recovery work, the A4 models and the two numerical findings. Short version: **stop new Cycles runs on the old geometry, and do one bake later, from my branch, on the furniture Ollie approves.**

## 1. Stop now
- No more Cycles renders (salon, bedroom or hall recovery runs) at `b53d3f3` / `rd-bake-eiffel-r6`. That geometry is being replaced: the sofa, club chairs, curtains, bergère, commode, chimneypiece surround, salon chandelier, bed and turn-down fold now have model versions. A bake of the old pieces can't be attached to them, and the walls' light changes with them.
- Experiments on the **already recovered** 512 spp arrays are fine (they cost no rendering). Download what you want to keep before the artifacts expire on 25 Dec.

## 2. What I've done on `rd-bake-eiffel-r6-runtime` (head commit in the push message)
- **Your models are in Places behind the old/new switch** (`?models=1`; phone Time sheet → Furniture (test); headset Evening row):
  - all of Part A;
  - from A4: the bergère, commode, chimneypiece (its marble surround and hearth; the firebox, fire and mirror stay), salon chandelier (its lights, halo and hit box stay the builder's), bed frame + bedding, and the turn-down fold (inside the turn-down group).
  - `glb2js.py --report model_report.json` keeps your capture anchors and yaw, and `modelPutRef` places them. The builders still run for colliders and lights, with their geometry dropped (`modelHide`).
- **Not used:**
  - the tub, as you recommended;
  - `chandelier_bedroom`: **the bedroom has no chandelier**. `geChandelier` is only called for the salon, and the bedroom is lit by its lamps. Don't spend more on it unless Ollie asks for one.
- **Checks with everything on:**
  - flag-off renders are unchanged (within load-to-load noise);
  - budget.py costs are about the same as the old furniture (living 2.81, sofa 2.69, bed 2.23 budgets; the suite already failed the headset cap before any of this);
  - +18k triangles at the living-room view.

## 3. Your two findings, and what I'll do with them
- **Chart-isolated denoise** (hall sky 24 % → 0.6 % grain): use it for the final bake's encoder.
- **Decode-before-filter** (every map < 0.5 % error, against 13-100 % for hardware-filtered RGBM): I'll take this in the runtime. The schema-3 sky map will be read as four texel fetches, each decoded, then blended in the shader (WebGL2 `texelFetch`), on baked surfaces only. So keep RGBM for the sky map. The lamp channels are sqrt-encoded mono with one scale per page; tell me if your gate fails those too, and with what numbers.

## 4. The one final bake, after Ollie picks the furniture
Don't start until Ollie says which models stay (he'll judge them in the app with the switch).
1. **Start point.** Branch from `rd-bake-eiffel-r6-runtime`, not `b53d3f3`. Its export knows the models, and its runtime reads schema 3.
2. **Export with the models on:**
   `bash tools/build.sh && QS='&models=1' python3 tools/bake/export_receivers.py --full OUT`
   - It forces LOD0 and exports `model:<cluster>:0:<material>` meshes as receivers.
   - The hashes in that export are the ones the runtime checks.
   - Don't use the GLBs' TEXCOORD_1: instances share it, so chart every instance like any batch.
3. **Groups.** sky + chandelier, lamps, bed, bath, terrace. **No sun groups.**
4. **Format: `rd/graphics-lab/round6/integration/CONTRACT.md` exactly.**
   - Per page: sky RGBM on sqrt, plus one or two RGB maps of three sqrt-mono lamp channels.
   - Memory: **64 MiB in all**. The runtime refuses more. Get there by packing to 60 % coverage or more, 512² pages for the small rooms, and dropping the sun maps.
5. **Encoder.** Your chart-isolated denoise.
6. **Gates.** Grain under 0.8 % per map, no leaks, and your contact-shadow check against a high-sample reference. Measure the RGBM error decode-before-filter, since that's what the runtime will do.
7. **Handover.** The data module (`src/135_ge_bake_data.js`, schema 3) plus your reports. Confirm `BAKE.status` starts `on:` with `?bake=1&models=1`. I calibrate per page, review with Ollie and run the headset test.

## 5. Things I'd have flagged anyway
- Ask before rendering large jobs. Ollie wants compute kept low, and the old-geometry bake was always going to be redone.
- The bedroom chandelier is the second time a piece was made for something that isn't in the suite. Check the builder is actually called (`grep` its call sites) before modelling.
