# The Mystery Location (`mystery`, modules 400-406, draft, 30 Dec 2026)
**SPOILER. Ollie asked for a mystery location and has not been told what it is. If you are talking to him, stop reading here unless he has been inside or asks.**

Captain Nemo's grand salon in the *Nautilus* (Verne, 1870, public domain), 19 February 1868, hovering 40 m down over drowned Atlantis. You sit behind closed iron shutters; after 22 s (`MS.auto`) they open. The name, blurb, thumbnail (shutters closed) and stage names give nothing away; the toast says it 5 s after the shutters first open.

## Modules
- 400 textures copied from other places (damask, marquetry, gilt, books, paintings, tray, sand). 401 constants `MS`, helpers (`msGrid`, `msOval`, `msHoop`), interior materials, the shell, the shutters (`msShut(k)`, 0 closed, 1 open). 402 furniture, clam fountain, books, cases, desk, organ, gauges, lamps. 403 everything outside. 404 light, evening, sound, spots, `defineLoc`. 405 the one spoken line.
- Axes: metres, floor y 0, the great window at z -6 (centre y 2.3, radius 1.92), the organ at z 6.2.

## How it stays cheap (budget.py: worst 0.61, 313k triangles, 70 draws, 6 lights)
- No sky, sun, shadows or haze. Outside is one shader family (`msSeaMat`): vertex colour x two texture reads, then `msAir` (red absorbed first, then the water's own colour `msWater`). Vertex colour over 1 glows by itself (`uGlow`).
- The sea's light in the room is not a lamp: `MS_SEAF` adds `uSeaL` with moving caustics to every interior material, times how far the shutters are open.
- Palette by the sun's height in `MS_KEY` (404). `uSeaX` is the sea's overall exposure.
- Fish swim in the vertex shader (one draw for 670). The squid's arms are bent there too.

## The evening (`msUnfold`, about 19 minutes from 16.6 h)
Rays 16.92, whale 17.42, the organ plays itself 18.55 ("Forty Metres Down", original, `MS_TUNE`; the keys go down), the searchlight goes out 19.35, the giant squid 20.3 (its eye follows you). Render a beat with PRE: `MS.sqK=1;msSquidSet(1)`, `msWhale(38)`, `msRays(12)`, `MS.to=0;msShut(0)`.

## Taps
Shutter wheel, organ, card, log, chart, face-down picture, gauges, speaking tube, lamps, fountain.

## Baked light (module 406, 30 Dec 2026)
Baked with `tools/bake2/place.sh mystery`: 42 surfaces, five lamps (the fountain's stays live), worst seat 0.59 budgets. Re-bake after moving anything. The sea's own light (`MS_SEAF`) is still added on top, without shadows.
- The armchairs came out flat and dark: the engine puts four sconces' light at one point in mid-room, the bake puts it at the sconces. `msVelvet.userData.bkSheen` keeps the lamps' highlights on it (18_bake.js) and `msEnvPost` makes the velvet 1.35 times paler while the bake is on.

## Not done
Nobody has heard the sound or been in on a real Quest or phone. zfight.py lists only shelf backs that face the wall.
