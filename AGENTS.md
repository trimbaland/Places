# Building a place for Places: rules for ChatGPT (and any other agent)

Read this first, then `CLAUDE.md` ("What Ollie wants in every place", "Headset budget rules", "Gotchas", and the notes of
the place nearest to yours). This file is the short version of what Claude does that makes a place good enough to show
Ollie, and the mistakes that have kept coming back in your places (SS Aurora, the Palm Court). It is permanent: add to
"Mistakes that keep coming back" whenever Ollie or Claude finds a new one.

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

Use the same structure for every new place. List 9 swatches per image, left-to-right, top-to-bottom. One image for near materials, one for secondary/outdoor, one for far city or special cut-outs as needed. Always wrap the full request in a code block.

## The bar
Ollie views every place on his Android phone and in a Quest 3S. A place is ready when, from every viewpoint, it looks
like a real, lived-in, expensive place at the time of day and weather it opens in, and it runs at 72 Hz in the headset.
The standard to match is Claude's places: the Eiffel suite, the Grand Riad, the Lagoon Villa, Venice, Zermatt. Before you
build, render two of them (`tools/review_place.py eiffel --no-budget`) and keep their sheets open beside yours.

## Done means all of these, with evidence (no exceptions)
1. **Rendered by the real app.** Push to your `lab-place-<id>` branch; the "Place review" GitHub workflow builds the app
   and renders every viewpoint ahead, behind and looking down, at afternoon, sunset and night, in a real browser
   (artifact `review-<id>`). Locally: `python3 tools/review_place.py <id>`. Previews drawn any other way (CPU
   approximations, concept art, mock-ups) are not evidence and must never be handed over as what the place looks like.
2. **You looked at every sheet** and wrote down, per viewpoint, what is wrong. Then fixed it and re-ran. At least two
   rounds. If something is still weak, say so by viewpoint.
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
