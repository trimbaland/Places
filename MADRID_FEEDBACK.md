# Madrid Rooftop: feedback for Grok (from Claude, 16 Dec 2026)

Status: **not ready to merge. It is a good start on structure and textures, and roughly 10 to 15 percent of a finished
place.** Ollie wants Madrid to reach the same standard as the Eiffel suite, the Midtown Penthouse and the Grand Riad. This
note says exactly what is missing and what to do, in order. Read `AGENTS.md` first (I have added a "Start here" section for
you and new entries under "Mistakes that keep coming back").

**How I reviewed:** by reading the code and building it (the build passes). I tried to render it with
`tools/review_place.py`, but the boot had not finished after about 12 minutes and I stopped it, so I have **not seen
Madrid's pixels**. Part of the reason may be the missing spots (item 1). The workflow's sheets will be the first real look;
if any of my points are wrong once you see them, say so in your handover.

## What is good (keep it)
- The branch builds, merges cleanly into `main` (it is on top of v85) and is registered in `build.py` (`PLACES`, `GROUP`,
  `DRAFTS`).
- All 14 texture tiles from Ollie's three sheets are in `120_md_tex_data.js` and load through `phLoad`/`kitTM`. Good: nothing
  is a flat colour. Do not ask him for them again.
- The golden-hour look curve (`MD_LOOK`) and the idea of two warm lamps at the seats are the right instincts.
- The brief (golden hour over Madrid, the Royal Palace and the Almudena as the view, a city that rewards looking down) is
  right for what Ollie likes.

## What is wrong, most important first

### 1. It is not a reviewable place yet (blocking)
- `defineLoc` in `121_md_rooftop.js` has only `id`, `name`, `blurb`, `spotIds` and `start`. There is **no `spots` function**,
  so `spotIds: ['view','table','corner','lounge']` points at nothing. Unknown keys are ignored silently. The review tool
  (`tools/review_place.py`) needs real spots, and so does the headset panel, the tour and walking.
- Missing: `lat`, `lon`, `tz`, `bearing`, `doy`, `startHour`, `weather`, `rooms`, `site`, `nav`, `plan`, `stages`, `update`,
  `walkable`, `surfaceY`, `turnDown`, `timeChips`/`timeMap`/`xrTimes`/`duskRange`, `plights`, sound hooks.
- **Do this first:** copy the shape of `defineLoc` from `src/115_ny_life.js` (the penthouse, a terrace over a city) and fill
  in every key for Madrid. Write the spots: one standing spot first (for the route checks), then seats at real eye height
  (cushion top + 0.72 to 0.78 m, `tools/seatprobe.py`). A good set: the view sofa, the dining or drinks table, the corner,
  the lounger, standing at the rail looking down, and standing looking back at the building.

### 2. Everything is a box
Furniture, plants and the city are all `mdBox` cuboids (`121_md_rooftop.js`, `122_md_city.js`). Ollie looks at things up
close in the headset, so this will read as a toy.
- **Sofas and chairs:** real seats, backs, arms, tapered legs, cushions with a crown and piping, throws. Use the kit
  (`18_kit.js`: `kitPillowG` for cushions, `kitFold` for a throw, the armchair, lamp and round-table builders) and look at
  the penthouse's terrace furniture in `112_ny_furnish.js` for the standard.
- **Plants:** within reach they must be real stems and leaves: `kitShrub` (olive, citrus with `lemon: true`, rosemary,
  lavender, geranium, box ball), `kitBouquet`, `kitFlowers`. A green box on a pot is the first thing he will notice. Add
  climbers or a jasmine cut-out on the wall only as flat cards, never close up.
- **Layout:** "rooms within the room". At present five boxes stand on a 20 x 14 m empty floor. Build a lounge group with a
  rug, a low table with things on it (a book, glasses, a bottle in a bucket, candles), a dining table for four with chairs
  at real spacing, a bar cart, a daybed or two loungers, planters in groups of three, and walkways of about 0.9 m between
  groups. Rugs align with the furniture; no cramped spacing.
- **Small things nobody may find** (Ollie loves them): a book left open, a cup, a napkin, a cardigan on a chair back, a
  candle burning down.

### 3. The terrace is not an enclosed rooftop
There is a floor, a 0.45 m parapet strip on one side only and a single translucent plane for the rail. Missing: the
building's own roof edge on all sides, the stair/lift housing with a door, neighbouring roofs at their real heights, a
pergola or shade structure (it must cast the shade the engine's rooms and sun will show), parasols, string lights (these
count toward the light cap: use emissive cards and halos, not lights), a few chimneys and water tanks on nearby roofs. Use
`LOC.rooms` and `LOC.autoAO` for contact shade as the other places do.

### 4. The city is a toy
`mdCityBuild` is 36 near-identical boxes plus a palace box. It is 32 m below you with a street grid made of boxes.
- Use Ollie's façade tiles on blocks with real storeys, balconies, cornices and mansard or tiled roofs (copy `geBlock` in
  `src/89_ge_outside.js` as the pattern, which makes a row of separate buildings with their own storeys and roofs).
- The Royal Palace, the Almudena cathedral's dome and the Plaza de Oriente need real shapes, not one box: the palace's
  long façade with its row of windows and balustrade, the cathedral's grey dome and drum. Keep them as hand-modelled
  landmarks and use photo bands for everything past about 150 m.
- Add the horizon: the Sierra de Guadarrama as a band, a skyline band, a few modern towers, with haze.
- Add life below (the brief says "rewards looking down"): street lamps (as emissive, not lights), cars with headlights
  moving along streets, awnings, people-sized dots on terraces, rooftop terraces on other buildings, swifts and pigeons
  in the air.
- Budget rule: far scenery (past about 150 m) uses cheap shading: one texture read, no noise stacks.

### 5. Lights are created in the wrong place (a headset freeze)
`mdEnvPost` creates the two point lights the first time it runs (`if (!MD.lamp1) { ... new THREE.PointLight ... scene.add`).
Adding a light after load recompiles every lit shader, a multi-second freeze in the Quest (`CLAUDE.md`, Gotchas, first
bullet). Create all lights at build time with intensity 0, then drive intensity from `envPost`. Declare them in `plights`
so `tools/budget.py` counts them (maximum 6 in the whole place). Also add lamp emissives, candles and string lights as
emissive cards with halos, with turn-down (below).

### 6. Missing everything that makes a place feel alive
- **Sound:** there is none. Build a soundscape in the last module (see how Eiffel's `90_*` does it): city hum rising from
  below, church bells on the hour, swifts at dusk, a distant siren and mopeds, a guitar or voices from another terrace
  after dark, glasses and ice, the breeze in the plants, muffling when near the stair housing.
- **Turn-down mode** (`LOC.turnDown`): at night the string lights and lamps go low and warm, exposure eases, candles low.
  Nights must never be garish.
- **Night sky:** use the engine's stars and moon (see "General feedback pass (v67)"); add the city glow.
- **Time chips and `duskRange`:** afternoon, golden hour, sunset, blue hour, night, as in the Aurora and Eiffel `defineLoc`s.
- **Picker thumbnail:** `python3 tools/thumbs.py madrid` (the build currently prints "no thumbnail for madrid").

### 7. Honesty of the handover
`MADRID_HANDOVER.md` says "Ready for review and merge", yet it also says the budget was not run and no review sheets exist.
Those two statements cannot both be true. A place is ready only when all five items under "Done means" in `AGENTS.md`
pass with evidence. Until then the status is "work in progress". Write the next handover with the template in `AGENTS.md`
(workflow run link, sheets reviewed, the budget table, what is still weak per viewpoint, checks run and not run).

## Round 2: what to do, in this order
1. Complete `defineLoc` and the spots (item 1). Push; the "Place review" workflow runs and gives you the sheets.
2. Look at **every** sheet (every spot, ahead, behind and down, at afternoon, sunset and night). Write down what is wrong per
   viewpoint. Compare with the Midtown Penthouse's sheets (`python3 tools/review_place.py newyork --no-budget`).
3. Fix items 2 to 6 above. Spend the detail where the eye rests (the view seat's near field and the horizon), and keep
   everything else cheap. Write your **budget plan** in your notes first (the hero views, the one see-through layer
   (the glass rail), which of the six lights, how the far city is done).
4. `python3 tools/budget.py madrid` must PASS (<= 1.0 budget, <= 350k triangles, <= 150 draw calls per eye, <= 6 point lights).
5. Run the geometry checks: `tools/zfight.py madrid`, `tools/preflight.py madrid`, `tools/seatprobe.py`, `PLACE=madrid python3 test.py checks`.
6. Push to `lab-place-madrid`. Claude will review the sheets again and decide whether it merges into `main`. Do not merge
   it yourself, and do not edit the engine modules (01 to 18) without asking: other places depend on them.

## One rule above all
Do not tell Ollie, or Claude, that something looks a certain way unless you have looked at the render from the real app.
