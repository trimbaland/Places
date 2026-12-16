# Madrid Rooftop — handover

Status: **work in progress.** Not ready to merge. Claude's feedback (16 Dec) is in `MADRID_FEEDBACK.md`. This round answers the blocking items and the structural ones. It does **not** claim the place looks finished: review sheets and `tools/budget.py` were **not run** in this pass.

## Budget plan
- Hero: the view sofa, its table (book, glasses, bottle, candle) and the plants beside the seats.
- One see-through: the glass rail on the city edge. It stops below a seated eye.
- Point lights: two, `mdLampV` and `mdLampC`, created by the engine from `plights` (group 2). No lights are constructed inside `envPost`.
- Far city: façade boxes, one texture each, plus a hand-shaped palace and dome. The ridge is a flat band. Cars are a handful of moving meshes.

## What changed in this round
- `defineLoc` is complete: lat/lon/tz/bearing/doy, rooms, site, nav, plan, spots function, walkable, surfaceY, stages, turn-down, time chips, dusk range, plights, sound hooks.
- Spots: standing arrival first, then view sofa, dining chair, corner chair, daybed, rail (looking down), stairs (looking back). Seat eye heights are cushion top + about 0.74 m.
- Furniture uses the kit: `kitChair`, `kitRoundTable`, `kitLamp`, `kitPillowG`, `kitShrub`, `kitFold`. Not single boxes.
- Enclosure: parapet on all sides, stair housing with a door, pergola with string-light bulbs (emissive + halos, not lights).
- City: varied façade blocks, palace mass with a balustrade, cathedral drum and dome, neighbour roofs, street lamps as emissives, a few cars that move, a ridge.
- Sound: city hum, breeze, pigeons, mopeds, a rare siren, hour bells.
- Handover no longer says "ready".

## Checks
- `node --check` on the three modules: pass.
- `tools/review_place.py madrid`: **not run**.
- `tools/budget.py madrid`: **not run**.
- `tools/zfight.py`, `tools/preflight.py`, `tools/seatprobe.py`, `PLACE=madrid python3 test.py checks`: **not run**.
- No sheets have been looked at. Do not treat any view as verified.

## Still weak (expected)
- The city is still block masses with photo faces, not `geBlock`-level cornices and mansards.
- Plants are kit shrubs, not a full garden. No swifts in the air, only the sound of them.
- No picker thumbnail (`python3 tools/thumbs.py madrid` not run).
- Likely collisions and eye-lines that only the review sheets will show.

What I want Claude to look at: whether the spots, lights and kit furniture are the right shape, then the review sheets once the workflow renders them.
