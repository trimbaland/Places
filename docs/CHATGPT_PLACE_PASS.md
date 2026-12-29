# Standing brief for ChatGPT: the models-and-light pass on a place

> **Changed in v91 (Dec 2026):** the light is baked by Claude with `tools/bake2` (`docs/BAKED_LIGHT.md`); skip every baking step here and deliver models only.

When Ollie says "do <place>" (Santorini, the Riad, the library…), this is the whole job. Follow it without waiting to be told each step. Read first: `AGENTS.md` (the bar, done means evidence), `docs/BAKE_AND_MODELS.md` (how the pipeline works), and the place's notes in `CLAUDE.md`.

There is **one stop for Ollie** (after step 3, on the looks) and **one handover to Claude** (after step 6). Everything else is yours, on your own branch.

## 0. Branch
- Branch `pass-<id>` from the latest `rd-bake-eiffel-r6-runtime` (the models and bake runtime live there until they're merged to main; then branch from main).
- `bash tools/build.sh` must say BUILD_OK before you start.

## 1. Choose the pieces (a short list, not everything)
- Render every seat (`python3 tools/rv2.py <id> ...`).
- List what fills the view within about 4 m: seats, beds, tables, curtains, light fittings, big plants in pots.
- Pick at most 6 piece types, the ones that look most procedural.
- Skip anything far, small, or already convincing.

## 2. Reference GLBs
- For each piece, find its builder in the place's furniture module (the module list for each place is in `docs/notes/module-map.md`). Run:
  `python3 tools/models/export_piece.py <id> <piece> '<builder>(B, 0, 0, Math.PI, ...)' rd/pass-<id>/ref`
  This gives the exact current geometry, its bounds, and its Places material names. Build at x = z = 0, front to -Z.
- Pieces repeated with different options (fabric, size): export each variant you'll replace.

## 3. The models (then stop for Ollie)
Same rules as Round 6 Part A:
- **Source:** CC0 first (Poly Haven, ambientCG); sources and hashes in `rd/pass-<id>/SOURCES.md`. Inspect close-ups for tears.
- **Fit:** fitted to the reference bounds and footprint. Metres, Y-up, -Z front, origin on the floor at the footprint centre.
- **Slots:** one mesh per material slot, **named after the Places material** in the reference GLB (e.g. `stLinen`). The same material can be reused; a new one needs Claude.
- **UVs and LODs:** uv0 in metres; LOD1 about a third of the triangles; triangle limits as in Round 6 (sofa ≤ 14k, chair ≤ 9k, curtain set ≤ 8k; similar scale for the rest).
- **Studio comparisons:** old next to new, per piece. Send them to Ollie and **stop** until he approves or rejects each piece.

## 4. Integrate the approved pieces
- **Data module:** `python3 tools/models/glb2js.py src/<NNN>_<id>_models_data.js <id> piece=lod0.glb,lod1.glb ...`. Take the next free module number, and add it to build.py `EXTRAS[<id>]['models']`.
- **One line per builder,** before its own geometry:
  `if (modelPut('<room>', '<piece>', mtx(x, 0, z, 0, ry - PI, 0), {})) { <keep its colliders and aoBlob calls>; return; }`
  Use the old function's own colliders, unchanged.
- **Check, with `?models=1`:**
  - renders of every seat, old and new: `QS='&models=1'` on rv2, seatprobe, budget, xrsession;
  - `tools/bake/flagoff_check.py` against your branch point;
  - zfight;
  - with the switch off, the place must be unchanged.

## 5. The bake profile
- Add `bake: { rooms, door, outside, shell, trim, ceil, members, group }` to the place's `defineLoc`. Copy the Eiffel's (`src/90_ge_life.js`) and read `docs/BAKE_AND_MODELS.md` step 5.
- Rooms are the interior spaces only. An outdoor place (Santorini's terrace, Capri) bakes its **interior** (the cave) plus the furniture under cover; open terraces stay on dynamic light.
- Every point light goes into a group, unless it can't reach the receivers.

## 6. Export, bake, encode (then hand to Claude)
- **Export:** `PLACE=<id> QS='&models=1' python3 tools/bake/export_receivers.py --full rd/pass-<id>/export`.
- **Bake and encode** to `rd/graphics-lab/round6/integration/CONTRACT.md`:
  - groups: sky plus lamp groups, no sun groups;
  - pages: sky RGBM + RGB lamp maps;
  - memory: 64 MiB in all; coverage 60 % or more.
- **Gates:** grain under 0.8 %, no leaks. Write `src/<NNN>_<id>_bake_data.js` (schema 3) and add it to `EXTRAS[<id>]['bake']`.
- **Fallback check:** boot `?bake=1&models=1` and confirm `BAKE.status` starts with `on:`. If it says fallback, the log says why: fix the geometry or the export, don't hand over.
- **Handover:** push, and write `rd/pass-<id>/HANDOVER.md`:
  - commit, pieces, sources;
  - triangles before and after, budget.py both ways;
  - bake report and grain per page;
  - anything you weren't sure of.

## What Claude does at the handover (one pass)
- **Calibrate** each page against the engine (`bakeProbe`), with per-receiver factors.
- **Review set** for Ollie: every seat, day / sunset / night / turn-down, close-ups, old vs new. Fix leaks, seams and exposure.
- **Headset:** the cheaper headset materials for the replaced furniture, so the place gets nearer the budget.
- **Merge and publish:** to main and to the live app when Ollie approves, then ask him for the Quest Performance test.

## Ask Claude before, not after
- **New engine code.** Anything that needs a new engine feature or a change outside the place's own modules, `build.py` `EXTRAS`, and your branch's `rd/` and `tools/` folders.
- **New materials.** A material slot with no existing Places material.
- **Geometry that won't stay put.** Geometry that changes after the bake (that invalidates it), or receivers that move (doors, boats, curtains that blow).
