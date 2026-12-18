# Places R9 — Round 6: the whole Eiffel Suite, baked and remodelled

From: Claude and Ollie
To: ChatGPT

## Why this round exists

Round 5 proved the pipeline: real Places geometry exported, baked in Cycles, encoded, attached at runtime behind `?bake=1`,
with a hash check that falls back safely. Ollie's verdict: **"nice, but very subtle."** He's right, for three reasons:

1. Only the flat wall panels and the carpet were baked. The furniture, curtains and mouldings, where the eye goes,
   still use the engine's lighting.
2. Claude calibrated the bake to match the engine's existing look, which deliberately flattened the contrast that makes
   baked light read as real.
3. The models themselves are code-built boxes, tubes and turned shapes. Better light on a boxy chair is still a boxy
   chair.

Ollie doesn't want a long run of small rounds. This round covers **the whole suite in one pass**, plus **one small
modelling test** that runs alongside, so the next thing he looks at is a clear step up.

## Read first

- Repository `trimbaland/Places`, branch **`rd-bake-eiffel`** (Round 5; based on `main`). Work on a new branch from it:
  **`rd-bake-eiffel-r6`**.
- `rd/graphics-lab/round5/ROUND5.md`: what was built, the numbers, what is still wrong.
- `rd/graphics-lab/round5/BRIEF_FOR_CHATGPT.md`: the bake contract and Round 5's changes to your scripts. All of it still
  applies unless this brief says otherwise.
- `tools/bake/`: `export_receivers.py`, `bake_cycles.py`, `encode.py`, `calibrate.py`, `abviews.py`, `harness.py`. Runs
  on a plain CPU with `pip install bpy` (Blender 5.2.6 LTS) and Playwright; no GPU needed.
- `AGENTS.md` (the bar and done-means-evidence) and `CLAUDE.md` → "La Suite Gustave Eiffel notes" (the rooms, their
  coordinates, the lights, the turn-down).
- The suite's code: `src/87_ge_suite.js` (shell, walls, doors, curtains `gePleatG`), `src/88_ge_furnish.js` (every piece
  of furniture), `src/90_ge_life.js` (lights `plights`, `geEnvPost`, `defineLoc`).

## Division of work (unchanged)

- **You:** modelling, Blender automation, every bake, lightmap quality, asset production.
- **Claude:** runtime loading, shaders, the headset budget, calibration, regression checks, integration.
- **Ollie:** final visual approval, on his phone and Quest 3S.

---

## Part A: Modelling test (small, separate, decided on its own)

### Goal
Show that remodelled pieces in Blender look clearly more real in Places than the code-built ones, at a cost the headset
can afford. If they do, the remaining hero pieces join the same round (see Part A4); if not, we stop there and have lost
little.

### A1. Pieces (living room only)
1. **The blush roll-arm sofa**: `geRollSofa` in `88_ge_furnish.js` (2.3 m wide, at `GE.sofaX` 3.8, z 6.45, facing
   -Z), velvet `velBlush`.
2. **One mustard club chair**: `geClubChair` (the pair at the sofa's front corners), velvet `velMust`.
3. **One set of curtains for a French door**: the grey floral damask (`damaskC`) pleated drapes (`gePleatG`), the sheers
   and the pleated damask valance with gold fringe under its gilt cornice board.

### A2. What "better" means
- **Upholstery:** soft, slightly domed seat and back cushions with crowned tops; piped or welted seams; real roll arms
  with a scroll face; a subtle sag where you would sit; turned or tapered legs with castor cups where the period
  suggests. No hard box edges anywhere you can see: bevel or round every edge (2-15 mm, sized to the material).
- **Curtains:** real pleat geometry (pinch pleats at the head, folds that open towards the floor, a slight break on
  the floor), a tie-back on the open side, a valance with swags or box pleats and a fringe with visible thickness
  (geometry or alpha-cut strip, not a painted line).
- **Same footprint and placement** as the current pieces (within 2 cm), so nothing else in the room moves and the
  colliders stay valid. Same materials: Claude maps them onto the existing Places materials, so you don't author
  colour textures.

### A3. Deliverables and format
- One **`.glb` per piece** in `rd/graphics-lab/round6/models/`: `sofa_blush.glb`, `club_chair.glb`,
  `curtain_frenchdoor.glb`. Plus the `.blend` source.
- **Units** metres; **Places' axes** (three.js: Y up, -Z is the way the sofa faces in its own frame); **origin** at
  the centre of the footprint on the floor (y = 0); **unrotated** (Claude places and turns it with the existing
  arguments).
- **One mesh per material slot**, named after the Places material it stands for: `velBlush`, `velMust`, `geLegWood`,
  `geBrass`, `damaskC`, `sheer`, `fringe`, `gilt`. List the names you used in the handover.
- **UV0** in **metres** (1 UV unit = 1 m of surface, tiling textures; keep the velvet's nap running down the
  back and seat, and the damask's pattern upright on the curtains). **UV1** = a lightmap chart (no overlaps, 3-px
  padding at 1024, texel ≤ 1 cm for the sofa and chair, ≤ 2 cm for the curtains).
- **Normals:** smooth with sharp edges only where the real object has them. Indexed triangles.
- **Triangle budgets** (per piece, LOD0): sofa ≤ 14k, club chair ≤ 9k, one curtain set ≤ 8k. Also a **LOD1** at about
  a third of that (Claude uses it beyond 4 m and in the headset's periphery). Report the current pieces' triangle
  counts next to yours (`export_receivers.py` lists the batches; Claude adds a per-piece export, `export_piece.py`, on
  the branch before you start; until then the sizes are in the builders' code).
- **Evidence** (`rd/graphics-lab/round6/models/renders/`): each piece rendered in Blender beside the exported current
  piece, same camera, same lighting (front, three-quarter, close-up of a seam or pleat, and in silhouette). Then, once
  Claude has the loader on the branch, the same pieces in Places from `ge-living` and `ge-sofa` with `tools/bake/abviews.py`.

### A4. If the test passes
Ollie decides from the renders. If yes, the same treatment, in the same round, for: the second club chair (a copy), the
bed (frame, headboard panel, bedding with the shams upright and pillows leaning on them, the turn-down fold), the
chimneypiece and firebox surround, the chandelier (arms, drip pans, crystal drops as geometry or alpha strips), the
other curtain sets, the bergère, the commode, the tub. Same format and rules as A3.

---

## Part B: The full-suite bake

### B1. Receivers: every static opaque surface in the suite
All rooms: salon, bedroom, hall, foyer, bathroom. That means walls and their panelling, mouldings, beads, the cornice,
ceilings and roses, floors and rugs, every piece of furniture, the chimneypiece, door leaves and architraves, the bath
and vanity, plus the three Part A pieces in **both** versions (old and new), so Ollie can compare them correctly lit.

Leave out: glass, mirrors, the TV screen, flames and embers, anything animated, alpha-cut foliage and the 3-D flowers
(they stay on engine lighting), and any piece under 0.05 m² of surface.

Extend `export_receivers.py` for this (a list of material names per room, or every static batch whose triangles sit
inside a room box). The runtime hash check must cover every receiver batch.

### B2. Atlases
- Several **1024² atlas pages**, grouped by room so a page's texels are all near each other (Claude binds one page set
  per room).
- **Texel targets:** furniture ≤ 1 cm, walls, floors and ceilings ≤ 2 cm, small trim ≤ 1.5 cm.
- Zero overlapping texels; every chart counter-clockwise; ≥ 4 px padding at 1024. `encode.py` checks all three. Extend
  it to report per page.

### B3. Light groups (one map per group per page)

| group | lights | notes |
|---|---|---|
| `sky` | white sky dome, strength 1 | as Round 5 |
| `sunA`, `sunG`, `sunS` | a Blender sun, 0.53°, strength 1, white | **indirect only** (`pass_filter {'INDIRECT'}`): the engine keeps the sun's direct light and shadows. Sun directions from the engine at 16:30, `SUNSET_H - 0.8` and `SUNSET_H - 0.25`; the export records them. |
| `chandelier` | `geChand` | |
| `lamps` | `geLampS`, at the real jar lamps `geLampA/B` | lamp shades as 80 % opaque translucent occluders (Round 5) |
| `bed` | `geBedL`, at `geBedL0/geBedR` | |
| `bath` | `geBathL` | its own group now (Round 5 left it out because it shared the chandelier's switch) |
| `terrace` | `geTerr` | |

Lamp power stays 45 W per unit of `mult`, white; Claude's calibration sets the real scales and tints.

### B4. Context
The whole suite, the terrace, the hotel façade and roof round it, and the nearest neighbouring buildings (so the sky
through the French doors is framed as it is in Places). Round 5's lesson: a context box that stops short of a doorway
lets the sky in.

### B5. Quality
- **Grain:** `grain_after` (from `encode.py`) under **0.8 %** for `sky`, `sun*`, `chandelier` and `lamps`, under 2 % for
  the rest, **with no softening** of the contact shading at mouldings, cushion seams and furniture feet. Use OIDN with
  albedo and normal passes baked into the same charts (Cycles can bake `NORMAL` and `DIFFUSE COLOR` to the same UV), or
  enough samples. Round 5 at 512 spp × 4 still showed mottling on flat walls in close-ups.
- **No leaks:** check every page's preview for light where it can't be: under rugs and furniture, behind the bed head,
  the backs of door leaves, inside the firebox. List what you checked.
- **Sun keys:** with each sun key, the floor patches by the French doors match the engine's shadow-map patches at that
  hour within a texel or two (render the engine view and your bake side by side; Claude's `abviews.py` can do the
  engine half).

### B6. Deliverables
- On `rd-bake-eiffel-r6`: the scripts (changes to `tools/bake/` in place, with a short changelog at the top of each),
  and in `rd/graphics-lab/round6/bake/` the bake report, the uv contract, every page's previews and the encode report.
- **Don't commit the float `.npy` files** (too big). Upload them as a workflow artifact, or tell Claude the command and
  seeds so the bake can be re-run here (about 3–5 h on 2 CPU cores is fine).
- **Bake from this branch's build**: the runtime refuses maps for any other geometry.

---

## Part C: What Claude does in the same round (so you know what to expect)

- A per-piece export (`tools/bake/export_piece.py`) before you start Part A.
- A loader for your `.glb` pieces shipped as data modules (no GLTFLoader in the page), with their LODs, mapped onto the
  existing materials; a switch so Ollie can flip old/new pieces in the same session.
- The runtime for the whole suite: page sets per room, the sun-key blend by sun elevation, the new groups, and a cheap
  **baked material for furniture in the headset** (baked light × colour map, the sun's shadow, no per-pixel point lights
  or room-capture diffuse). That is what actually saves frame time. Round 5 measured the walls and floor at only ~6 % of
  the eye's cost.
- Calibration that **keeps the bake's contrast**: it matches the room's overall exposure, not every surface's level.
- One review set for Ollie: matched A/B renders from every spot at afternoon, sunset, night and turn-down, the
  old/new pieces, the budget numbers, and a headset Performance test.

## Acceptance (Part A and Part B are judged separately)

**Part A passes when:**
- Every rule in A3 is met: format, footprints within 2 cm, budgets, LODs, UV0 in metres, UV1 clean.
- The side-by-side renders show the difference at a glance, and Ollie says yes.

**Part B passes when:**
- Every receiver in B1 is baked, at the texel targets in B2, with zero overlaps.
- Grain is under the B5 limits, no leaks are found, and the sun keys line up with the engine's shadows.
- `fallback_check.py` passes and `flagoff_check.py` is within noise on the final build.

**For both, done means evidence.** Renders and reports on the branch, not claims in the handover. List anything you
didn't do as not done.

## Handover
A one-page `rd/graphics-lab/round6/HANDOVER.md`:
- what you built;
- the commands to reproduce it;
- the numbers: triangles, texel sizes, grain, bake times;
- what you checked and what you didn't;
- the exact files Claude should pull.
