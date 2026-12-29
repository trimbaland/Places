# Building a place for Places: rules for ChatGPT, Grok (and any other agent)

Read this first, then `CLAUDE.md` ("What Ollie wants in every place", "Headset budget rules", "Gotchas", and the notes of
the place nearest to yours). This file is the short version of what Claude does that makes a place good enough to show
Ollie, and the mistakes that have kept coming back in outside-built places (SS Aurora and the Palm Court by ChatGPT, the
Madrid rooftop by Grok). It is permanent: add to "Mistakes that keep coming back" whenever Ollie or Claude finds a new one.

## Start here (every agent, every place)
You do not have the context Claude has from earlier chats, so work from the repo, not from guesses.
1. **Read `CLAUDE.md`'s headings, then these sections in full:** "What Ollie wants in every place", "Headset budget rules",
   "Build and layout" (the New place recipe; the module list is in `docs/notes/module-map.md`), "Gotchas that cost time before", "Testing". Notes on
   single places and systems are in `docs/notes/` (listed at the top of `CLAUDE.md`): open only the ones you need. Never read
   `*_tex_data.js` or `*_photo_data.js` (megabytes of base64).
2. **Open the place nearest to yours as your template, not a blank file.** Interiors/terraces: the Eiffel suite
   (`src/86-90`), the Midtown Penthouse (`src/110-115`, a terrace over a city: the closest match for a rooftop), the Grand
   Riad (`src/81-85`). Every finished place has at least four modules: textures, builders (shell, furniture), outside
   scenery, and a last module with look, sound, spots and `defineLoc`. Finished places are 55 KB (SS Aurora, the smallest)
   to 230 KB (the Eiffel suite) of code, not counting texture data; below about 40 KB it is a sketch, not a place.
   **`docs/BUILDER_KIT.md` is the manual** (module layout, `defineLoc` keys, spot format, the engine calls, tools, which
   place to copy). Run `python3 tools/check_place.py <id>` as soon as you have a `defineLoc`: it takes seconds and the
   review workflow runs it on every push.
3. **A `defineLoc` must be complete.** Copy the fields from `src/119_au_life.js` or `src/115_ny_life.js`: `lat`, `lon`,
   `tz`, `bearing`, `doy`, `startHour`, `weather`, `rooms`, `site`, `nav`, `plan`, `spotIds` **and a `spots` function that
   builds them**, `start`, `update`, `stages`, `envPost`, `plights`, `turnDown`, `timeChips`/`timeMap`/`xrTimes`/`duskRange`,
   sound hooks, `walkable`, `surfaceY`. A place without real spots (a standing first spot, plus seats at real eye
   heights) cannot be reviewed, toured or reached in the headset.
4. **Build, then look, then fix.** `tools/build.sh`, then `python3 tools/review_place.py <id>` (see "Done means" below).
   You may not describe a view you have not rendered.
5. **Textures:** reuse `LIB_TEXP`/`EX_TEXP` and other places' tiles (a spec's `copy`) before asking Ollie for sheets, and
   when you do ask, use the format in the next section.
6. **Lights:** never create a light, or toggle `.visible`, after load (it recompiles every lit shader: a multi-second freeze
   in the headset). Create all lights at build time and drive `intensity` from `envPost`. Declare them in `plights` so
   the budget tool counts them.

## Requesting texture sheets from Ollie
When a place needs photo textures, ask Ollie for them in this exact format. Present the whole request as a single copy-paste code block so he can select and copy it in one go. Do not invent flat colours or tiny canvases instead.

Example request (from the New York penthouse) — put this in a code block:

```
Make these 3 images

Square image: a 3×3 grid of nine equal square texture swatches separated by thin white gutters. No text, numbers or labels. Each swatch is a flat, evenly lit, straight-on photograph that fills its square edge to edge, seamlessly tileable, with no perspective, shadows, vignette or objects. Materials for a luxury New York penthouse suite, in order left to right, top to bottom:

1. Smoked walnut herringbone parquet, satin finish, about 8 blocks across
2. Warm greige silk-linen wall upholstery fabric, fine slubbed weave
3. Dark smoked walnut veneer, straight vertical grain, satin
4. Plush silver-grey viscose rug with soft cloudy marbling in silver, taupe and charcoal
5. Deep plum-aubergine velvet with a faint tonal pinstripe
6. Mushroom-taupe velvet with a soft sheen
7. Polished black marble with fine white and gold veins (Nero Portoro)
8. Long-pile faux fur, mink brown-grey
9. Heavy champagne-taupe silk curtain fabric, soft sheen

Square image: a 3×3 grid of nine equal square texture swatches separated by thin white gutters. No text, numbers or labels. Swatches 1–8 are flat, evenly lit, straight-on photographs that fill their squares edge to edge, seamlessly tileable, with no perspective, shadows or vignette. In order left to right, top to bottom:

1. Matte black stone mosaic, 2.5 cm squares, thin pale grey grout
2. Ivory tufted shag bath rug, deep pile
3. Honed pale grey limestone paving, subtle fossils, no joints
4. Greige outdoor flat-weave rug with a subtle raised diamond pattern
5. Hammered antique bronze, warm satin finish
6. Ivory chenille upholstery, soft nubby weave
7. Ivory channel-quilted upholstery, vertical channels about 10 cm wide
8. Dark bronze anodised metal, finely brushed
9. A single branch of white cherry blossom with a few fresh green leaves, isolated on pure white, crisp edges

Square image: a 3×3 grid of nine equal square swatches separated by thin white gutters. No text, numbers or labels. Swatches 1–7 are straight-on elevation photographs of New York building facades in soft daylight, each showing about 3 storeys by 4 window bays, filling the square edge to edge, tileable left-right and top-bottom, with no sky, street, perspective or shadows. Swatches 8–9 are flat, seamlessly tileable textures. In order left to right, top to bottom:

1. Pre-war red-brown brick apartment facade, punched sash windows, limestone sills
2. Pale limestone pre-war Fifth Avenue facade, tall windows with carved lintels
3. Modern blue-grey reflective glass curtain wall, slim silver mullions
4. Bronze-black glass curtain wall with bronze vertical mullions (Seagram style)
5. Buff Art Deco brick, continuous vertical piers, dark recessed spandrels
6. Indiana limestone piers with bright aluminium strips between the windows (Empire State style)
7. 1960s white stone grid office facade, deep square windows
8. Weathered grey-green copper patina sheet
9. Flat New York rooftop seen from directly above: grey-white membrane, tar patches, small vents
```

If Ollie is using Grok for the images, it works from `docs/ASSET_BRIEF.md` (it makes the whole set: hero pair, elevations, cut-outs, sheets) and you only list what you need; the same prompts below still apply.

Use the same structure for every new place. List 9 swatches per image, left-to-right, top-to-bottom. One image for near materials, one for secondary/outdoor, one for far city or special cut-outs as needed. Always wrap the full request in a code block.

## The bar
Ollie views every place on his Android phone and in a Quest 3S. A place is ready when, from every viewpoint, it looks
like a real, lived-in, expensive place at the time of day and weather it opens in, and it runs at 72 Hz in the headset.
The standard to match is Claude's places: the Eiffel suite, the Grand Riad, the Lagoon Villa, Venice, Zermatt. Before you
build, render two of them (`tools/review_place.py eiffel --no-budget`) and keep their sheets open beside yours.

## Division of labour (from 16 Dec 2026): what each agent is for
The aim is that Claude spends as little as possible: Claude only does the final look pass, and only on a place that already
passes every gate below. A place that reaches Claude needing geometry repairs has cost more than it saved.

**What the evidence says.** SS Aurora (ChatGPT, three rounds of Claude feedback, no photo textures) arrived structurally
sound and needed only small polish (the wake, the lifeboats). Madrid (Grok, three rounds) did not: Claude rebuilt the city,
palace and cathedral, and fixed a basic UV error (a plane with 0..1 UVs stretched one texture over a whole floor). About half
of Grok's Madrid lines survive, mostly in the lighting/grade/sound module and terrace furniture built from the kit. So:

### ChatGPT: owns the whole place, look included
- Build structure *and* look. Aurora shows this works for places made of canvases and shaders; for places that depend on
  photographic landmarks, ask Ollie for the references below and use them.
- Work in rounds: build, run the gates, read your own review sheets, fix, repeat. Claude reviews from renders (never from
  your notes: past handovers have claimed fixes the code didn't contain) and sends one batched list per round.
- Tier may be loosened further after its next place.

### Grok: unproven; give it only work that can be checked mechanically
- **Do not build whole places, landmarks, city fill or anything that has to look right.** Madrid's modelling and layout did
  not reach the bar and cost more to repair than to build. Be critical of your own geometry: look at every render.
- **Good uses:** the sound design (layers, rare events, muffling), the time-of-day and look keyframes, `defineLoc` boilerplate,
  spots and eye heights from `seatprobe`, turn-down, the budget plan, texture-sheet lists and research on the real place
  (dimensions, orientation, sun, what is visible from where). One room or one area at a time, from kit pieces.
- It is judged only by the gates: `check_place.py`, `budget.py` PASS, `zfight.py` clean, the review sheet with no inside-out
  faces. If it fails them twice on the same task, stop and tell Ollie; do not hand Claude a broken place.

### Both: before anything reaches Claude
- A complete `defineLoc`, real spots, walkable area and colliders, lighting, sound, turn-down, a passing `budget.py`, and clean
  geometry (no z-fighting, no inside-out faces, nothing in doorways, metric UVs with `planeM`, never a bare `PlaneGeometry`
  under a tiled material). Give every surface a **named material that is easy to swap** (`mdPalace`, `mdFloor` ...) and keep
  landmarks as one object each.
- **Ask Ollie for references in your first reply** (with the texture list): (1) a hero view at golden hour and the same at
  night, from the seat; (2) a straight-on **elevation** of any landmark that fills the view; (3) a close view of the
  furniture and surfaces; (4) planting as cut-outs on white; and the usual 3x3 texture sheets. Say which reference each
  viewpoint matches.
- **Handover:** end `<ID>_HANDOVER.md` with a "Claude polish list": the views still weak and what reference would fix each.
  Do not claim a view is finished that you haven't compared against a reference.
- **Landmarks:** a keyed photo elevation on one card (sky transparent, a normal map baked from its luminance, a window mask
  for night) beats any tiled texture and costs one draw; see `tools/tex/md_extra.py` and `docs/notes/madrid-rooftop.md`.
  Trees: crossed cut-out cards from a photo, never spheres or icospheres.

## Done means all of these, with evidence (no exceptions)
1. **Rendered by the real app.** Push to your `lab-place-<id>` branch; the "Place review" GitHub workflow builds the app
   and renders every viewpoint ahead, behind and looking down, at afternoon, sunset and night, in a real browser
   (artifact `review-<id>`). Locally: `python3 tools/review_place.py <id>`. Previews drawn any other way (CPU
   approximations, concept art, mock-ups) are not evidence and must never be handed over as what the place looks like.
2. **You looked at every sheet** and wrote down, per viewpoint, what is wrong. Then fixed it and re-ran. At least two
   rounds. If something is still weak, say so by viewpoint.
   **Ollie's standing requirement (26 Dec 2026): every visual development pass must include self-review and user-visible
   renders from that pass.** Inspect the actual in-app screenshots of every viewpoint/time-of-day (and any defining
   moment such as sunrise or overhead) before presenting a visual pass as complete. Provide Ollie with several
   representative full-size renders and the full review sheets/artifact link, labelled by viewpoint/time and commit.
   Compare against the previous pass, report what improved and what still looks wrong, and fix issues before sign-off.
   Never substitute mock-ups, concept art, a CPU proxy, or screenshots from a previous commit for current renders.
   If CI is still producing images or did not complete, say the pass is awaiting visual QA, link the running job, and
   retrieve/inspect/share the actual images as soon as they exist; do not mark the visual pass done without them.
3. **`tools/budget.py <id>` PASSES** (in the workflow summary): every viewpoint ≤ 1.0 budget, ≤ 350k triangles, ≤ 150
   draw calls, ≤ 6 point lights.
4. **Geometry checks clean:** `tools/zfight.py <id>`, the inside-out check (`tools/preflight.py`), `tools/seatprobe.py`,
   `PLACE=<id> python3 test.py checks`.
5. **The handover says exactly what was checked and how** (workflow run link, which sheets, budget numbers), and claims
   nothing the code doesn't do. Aurora's notes once described fixes that weren't in the code: never again. If you could
   not run a check, say "not run" and do not call the place ready.

## Mistakes that keep coming back (check each one in your sheets)
- **Never rendered.** The Palm Court was handed over with CPU "previews"; the real app looked nothing like them.
- **The place's defining moment isn't on screen.** A "thunderstorm at dusk" place must open in that storm: rain running
  down the glass, a dark sky, lightning. Render at the place's own start time and weather (`review_place.py` does) and
  check the mood is unmistakable in the first view.
- **Viewpoints that aren't where their names say.** "Tea by the glass" must sit you at the tea table, cup within reach,
  glass beside you. Every seat's render must show the thing it is named after, close, at real eye height
  (cushion top + 0.72-0.78 m).
- **Big empty floors.** Props pushed to the walls around a bare hall. Ollie wants rooms within the room: a rug, a group
  of chairs, a table with things on it, plants close by, a lamp. The view from each seat should be full, layered and
  near, not a long empty floor.
- **Placeholder scenery.** Flat-coloured lollipop trees, untextured blocks, bare boxes seen through windows. Outside a
  window there must be something real: photo cut-out cards (see Paraty's forest cards, the Riad's palms and bands,
  the library's tree cards), photo panoramas on bands, or modelled buildings with real textures.
- **Everything drawn from tiny canvases.** Reuse the real photo textures: `LIB_TEXP` and `EX_TEXP` are in the page, and
  any other place's tiles can be copied with a texture spec's `copy`. Ask Ollie for sheets (`CLAUDE.md`, "New place
  recipe", step 1) instead of inventing flat colours.
- **Flat light.** Lamps must throw warm pools; there must be contrast between lit and unlit; night needs its own pass
  (turn-down, candles, moonlight). A place that is just darker at night is not done.
- **Wrong scale.** Furniture too small or too far apart, tables out of reach, rails across the eye line. Check every seat.
- **Furniture and plants built from single boxes** (Madrid, v1). A sofa is a seat, a back, two arms, cushions with a
  crown, tapered legs and piping, not one box with a lighter box on top; a plant is real stems and leaves (`kitShrub`,
  `kitBouquet`, `kitFlowers` in `18_kit.js`), not a green cuboid on a pot. Everything within reach is modelled; use the
  kit's builders (cushions `kitPillowG`, lamps, chairs, round tables, flowers) before writing your own.
- **A handover that says "ready" without evidence.** Madrid's handover said "ready for review and merge" while admitting
  no budget run, no review sheets and no spots. "Ready" means the five items under "Done means". Otherwise write
  "work in progress" and list what is missing.
- **Inventing fields and function names.** Check every engine call and `defineLoc` key against a finished place (or grep
  `src/01_core.js`, `13_*`, `15_*`). An unknown key is silently ignored, and the feature simply isn't there.
- **Materials passed by name.** `SB.add`/`Builder.add` need the material object (`MATS.name`), not the string `'name'`: a string crashes the boot (`reading 'tile'`). Madrid round 2 did this 65 times and never booted. Run `python3 tools/check_place.py <id>` before every push and boot the place once (`python3 tools/qa_all.py <id>`) before you say it works.
- **Creating lights inside `envPost`** (see "Start here" 6).
- **A city made of identical boxes.** A far view of 36 same-size boxes in a grid reads as a toy. Use photo bands and
  panoramas for the far city (Ollie's façade tiles on `geBand`/`grBand`-style bands, as the Eiffel suite and Riad do),
  plus a few hand-modelled landmarks (here the Royal Palace and the Almudena cathedral, with their real shapes), roofs
  with chimneys and rooftop water tanks, and street life below.
- **Walls, enclosure and sky.** A rooftop with a floor, a low parapet and a glass pane is not a rooftop yet: add the
  building's own roof edge, the stair/lift housing, the neighbours' roofs at their real heights, the shade structure
  (pergola, awning, umbrellas) and the sky with the engine's light (`LOC.rooms`/`autoAO`).
- **Anything in "Mistakes that keep coming back" in `CLAUDE.md`** (z-fighting, inside-out faces, things through walls or
  in doorways, white fringes on cut-outs, tiled-looking floors, flat sprite plants close up, empty ground below views).

## Building to the headset budget from the start
- Design per viewpoint: decide what the eye rests on (the hero near field) and give that the best materials and the
  geometry; keep everything else cheap. Write this plan in your notes before modelling (`CLAUDE.md`, recipe step 0).
- One big see-through layer per view (the glass, or the water). Rain on glass is one scrolling texture on the glass you
  already have, not extra layers.
- At most 6 point lights in the whole place; one `plights` entry can stand for a pair of lamps (merge list). Other lamps
  are emissive with halos or baked pools.
- Far scenery (past ~150 m): photo bands, cut-out cards, flat or vertex colours, one texture read.
- Heavy custom shaders get a cheaper headset path under `if (uLite > 0.5)` (a uniform test; see "Headset budget rules").
- Merge static geometry (`SB`, `mergeStatic`), keep draw calls under 150 per eye.

## Handover template (put it in `<ID>_HANDOVER.md` on your branch)
- Workflow run: link. Sheets reviewed: list. Budget: the table from the run.
- Per viewpoint: what it shows, what is still weak.
- Checks run and their results; checks not run, and why.
- What you want Claude to look at.
- (Palm Court, 16 Dec) A texture's `tile` only works on geometry with metric UVs (`boxG`, `cylG`, or your own): `roundBoxG`, `PlaneGeometry` and `CircleGeometry` map 0-1 per face, so a fabric or mat shows one giant repeat. Give rounded cushions metric UVs.
- (Palm Court) Don't build foliage from spheres or flat single-colour strips: use the kit's 3-D plants (`kitShrub`, `kitKentia`, `kitBouquet`, `kitOrchid`). Dense crowns are overdraw, so far or mid-distance ones can take a cheap Lambert material.

- (Cappadocia, 27 Dec) **Terrain cannot be a scatter of the same lathed cone.** Even if actual fairy chimneys exist, the wider landscape must read as continuous, irregular eroded ridges, shelves and talus, with a minority of distinct rock pillars. A settlement needs varied connected massing, legible lanes, genuine recessed openings and elevation changes; nice masonry on repetitive boxes is not a realism pass. Compare the actual skyline and close village renders before approval.
