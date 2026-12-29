# The finish table and the draw order (v120, 29 Dec 2026)

Ollie: "look through all places and do a good pass over it all ... also enhance the look." Every place was rendered against v119 by opening hour, noon and late (the country house has its own notes; Trombeta was looked at and left alone).

## The finish (`src/18_finish.js`)
- One table, `FINISH`, with a line for each place. `finishLook(el)` runs right after `LOC.envPost` (10) and only moves numbers, so it adds no work. Keys go by the sun's height. `window.__noFinish = 1` turns it off for A/B.
- New uniforms in `SHU` (03): `uGrTame` (strong oranges towards gold and natural wood), `uGrSoft` (how early sunlit whites roll off, engine value 0.34), `uDuskK/uDuskH/uDuskZ` (the night sky's own deep blue: the art sky only recolours the physical sky, which is black at night). **A ShaderMaterial with `tonemapping_fragment` and its own uniform list needs `uGrTame` and `uGrSoft` too.**
- Lessons: `soft` at 0.9 or more is for burnt whites by day only; with a low sun it greys the glow, keep it 0.35 to 0.55. `tame` at 0.5 or more turns mustard cloth green (the Eiffel armchairs); 0.3 is safe unless you look.

## Near things first (`finishOrder`, `FORD`)
- `order: 1` in the table: every solid mesh gets a `renderOrder` of 0.1 to 0.5 by its real (area-weighted) distance from the eye, worked out again after 1.2 m of movement. The far things behind them are then skipped by the depth test. Same picture. `window.__noOrder = 1` turns it off.
- Measured in alternating frames on one page: Orient Express table -23 %, library hall -30 %, library window -15 %. budget.py, v119 to v120 on one machine: Orient Express 1.32 to 0.87 (passes), Paris terrace 1.23 to 1.05, library hall 1.89 to 1.27 and overlook 2.51 to 2.08 (still over; Paris also over on triangles and calls). New York, Capri and the Mosaic Pool order themselves by hand and don't use it.

## Faults fixed on the way
- Every place with `18_sea_refl.js`: jumping from day to night left the daylight picture of the land glowing white on the sea for some seconds. A picture taken more than 6 degrees of sun ago is now hidden until the new one is in.
- Santorini: the pool at night was one flat turquoise block (now lit from below with caustics); re-baked. Lisbon: black lumps on the worktop are an espresso machine, kettle and boards, and the light strip along the ceiling is gone; re-baked. Exeter: opens without the photoshoot stand-ins, the TV is on; re-baked. Paris: pictures on the cafe walls, warmer rooms, whiter bakery; re-baked. Tuscany: the grass read as fallen leaves. Orient Express: the ghost sunbeam lines are gone. Also Aurora's teak and glass, Zermatt's glass, Venice's velvet and stucco, Capri's windows at night, Versailles' chair.
- `tools/bake2` needs scipy, numba and opencv-python-headless.
