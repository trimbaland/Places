# Better models and baked light for a place: the playbook (R9, Dec 2026)

> **Superseded for light (v91, Dec 2026):** baking is now `docs/BAKED_LIGHT.md` (one command, no Blender) and every live place has it. What follows still holds for making and fitting **models**.

Distilled from the Eiffel suite (rounds 4-6). Read this before starting the same pass on any other place. Split of work:
- **Claude:** engine, runtime, export, calibration, checks.
- **ChatGPT:** Blender models and bakes.
- **Ollie:** looks, and the Quest test.

## What is already generic (no per-place code)

| Piece | Where | Per place you supply |
|---|---|---|
| Model loader, LODs, old/new switch, its phone chips and headset button | `src/18_models.js` | builder hooks (`modelPut`) |
| GLB → data module | `tools/models/glb2js.py OUT PLACE piece=lod0.glb[,lod1.glb] ...` | the GLBs |
| Reference GLB of any existing piece, for remodelling | `tools/models/export_piece.py PLACE NAME 'JS building into B' OUTDIR` | the builder call |
| Lightmap runtime: schema 1 (round 5) and schema 3 (per-room pages) | `src/18_bake.js` | the bake data |
| Suite export (receivers, context, lights, sun keys, per-room split) | `tools/bake/export_receivers.py --full`, env `PLACE`, `QS` | `LOC.bake` profile |
| Atlas, Cycles bake, encode (ChatGPT's) | `tools/bake/round6_*.py` | nothing (reads the export) |
| Calibration probe | `bakeProbe(path, size, page)` | (calibrate.py is still Eiffel-specific: see below) |
| Extras bundles (loaded only with the flag) | build.py `EXTRAS = {place: {'bake': [N], 'models': [M]}}` | module numbers |
| Checks | `budget.py`, `xrsession.py`, `seatprobe.py`, `rv2.py` (all take `QS`), `tools/bake/flagoff_check.py`, `fallback_check.py`, `to_schema3.py` | |

## Steps for a new place

1. **Pick the pieces worth replacing.** These are what you look at from the seats: sofas, chairs, beds, curtains, chandeliers. Remodel or bake nothing that's far away or small.
2. **Reference GLBs.** For each piece, run `export_piece.py` with the builder call at (0, 0), front to -Z; most kit builders face +z, so pass `ry = Math.PI`. It writes the exact old geometry, its Places material names as slot names, and its bounds. Send them to ChatGPT with the brief.
3. **Brief ChatGPT.** Copy `rd/graphics-lab/round6/BRIEF_FOR_CHATGPT.md` Part A:
   - CC0 first: Poly Haven and ambientCG; record the source and hash in `SOURCES.md`.
   - Fitted to the reference bounds, metres, Y-up, -Z front, origin at the footprint centre on the floor.
   - One mesh per material slot. **Name the slots after the Places material** (e.g. `geVelB`): then `modelPut` needs no mapping table.
   - uv0 in metres; LOD1 about a third of the triangles; studio comparisons.
   - Ollie approves the looks before anything goes further.
4. **Integrate.** Do these together:
   - `glb2js.py` → `src/NNN_<id>_models_data.js`, and add it to build.py `EXTRAS[place]['models']`.
   - In each builder, add one line before its own geometry:
     `if (modelPut(cluster, piece, mtx(x, 0, z, 0, ry - PI, 0), {})) { /* keep colliders, aoBlob */ return; }`
     A cluster is a group of pieces seen together (one per room). `ry - PI` when the GLB faces -Z and the builder's local +z is the front.
   - Check: `?models=1` renders next to the old ones, `seatprobe.py` with `QS='&models=1'` (soft seats: eye 0.72-0.75 above the cushion), `budget.py` both ways, `xrsession.py` with `QS`, `flagoff_check.py` against the commit before.
5. **The bake profile.** Add `bake: {...}` to the place's `defineLoc`. The Eiffel's in `90_ge_life.js` is the example:
   - `rooms` (boxes, a function so it can read the place's constants);
   - `door` (meshes that move: context, not receivers);
   - `outside` (city or landscape meshes to keep as context);
   - `shell` and `trim` (material regexes);
   - `ceil` (a ceiling material spanning rooms, split per room);
   - `members` (a merged `plights` entry → its real lamps' PL keys, so the bake lights the real lamps, not the light's middle);
   - `group(key, grp)` → bake group name.

   Leave out of every group any light that can't reach the receivers (the Eiffel's bathroom light lit the salon's map by day).
6. **Export, then hand over to ChatGPT.** `bash tools/build.sh && PLACE=<id> QS='&models=1' python3 tools/bake/export_receivers.py --full OUT`. Give ChatGPT the branch, commit and the contract (`rd/graphics-lab/round6/integration/CONTRACT.md` is the template).
7. **ChatGPT bakes, to the contract.**
   - Groups: sky plus the lamp groups; no sun groups.
   - Pages: sky RGBM + RGB lamp maps of three mono channels each; at most 6 lamp groups per page.
   - Memory: 64 MiB in all; coverage of 60 % or more.
   - Gates: grain under 0.8 %, no leaks.
8. **Calibrate** per page (`bakeProbe(path, size, page)`), then do the A/B review set for Ollie: day, sunset, night and turn-down from every seat, plus close-ups. Then the Quest Performance test.

## Lessons that cost a round each

- **Bake context.** The bake's context must contain every room a doorway sees. A cut-off box let the sky in through the foyer as a bright leak.
- **Merged lights.** Bake a merged `plights` entry at its real lamps (`members`), or it makes a hot spot in mid-air. Lamp shades go in as translucent (0.2), not left out.
- **Whose job each fix is.** Calibrate per receiver class (walls, floor) as well as per group. In round 5 the floor came out 2.3× too bright at the wall line; that's `k` per receiver, not a re-bake.
- **Where the cost is.** In SwiftShader the baked surfaces were 33 % of the eye's pixels but only about 6 % of its frame. The furniture is where the frame goes, so baked light alone won't pass the headset budget. Pair it with cheaper furniture materials in the headset (`uLite`).
- **What looks real.** Baked light on walls and floor alone looks subtle (Ollie's word). The visible gain comes from the furniture and from baking light onto it, so plan models and bake together.
- **Downloaded models.** Inspect them close up in the studio renders: a CC0 armchair that passed every numeric check had torn arms after decimation (ChatGPT rejected it).
- **One-sided GLB faces.** They render from one side only. Check backs and undersides of curtains and cushions from the seats.
- **Model instances.** They share their GLB uv1, so the bake must chart each instance separately. The export treats model meshes like any batch, so this is automatic: don't feed the GLB's uv1 to the bake.
- **Hashes.** Every geometry edit to a receiver (walls, furniture) invalidates the bake: the runtime falls back and logs why. Settle the geometry first, bake last.

## Still Eiffel-specific (generalise when the second place needs it)

- `tools/bake/calibrate.py`: matches on `static:gePaint` and `static:geCarpL` and has round 5's hours. It needs the wall and floor batch names from `LOC.bake` (add `calWall`, `calFloor`) and a page loop for schema 3.
- `tools/bake/bake_cycles.py`'s `SKIP` and the round-5 exporter (not `--full`) are Eiffel-only; use the `--full` path.
- `tools/bake/round6_piece_reference.py` (ChatGPT's) is superseded by `tools/models/export_piece.py`.
