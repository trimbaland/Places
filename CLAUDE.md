# Places: explorable VR locations

A single-file Three.js (r128) web app containing a growing set of explorable places: Paraty, Paris (Saint-Germain), the Orient Express, Bangkok (Silom Soi 4), Capri, an English country house (1925), a private yacht in Porto Cervo, the Lisbon flat, a cave suite in Santorini, a standard double at the Exeter Rougemont Hotel, a wood-fired hot tub under the northern lights in the Lyngen Alps, the Lake Library (a Louis XV library above a lake), the Grand Riad (a palace riad at the Royal Mansour, Marrakech), La Suite Gustave Eiffel (Shangri-La Paris, the tower across the Seine) the Grand Canal (the piano nobile of a Gothic palazzo in Venice, across the water from the Salute) a chalet above Zermatt (the top floor of an old larch chalet at Ried, the Matterhorn in its glazed gable, at Christmas) the Lagoon Villa (an overwater villa in a Maldives lagoon at sunset) the Midtown Penthouse (a hotel penthouse 280 m above Sixth Avenue, New York, with a wraparound terrace and the Empire State Building in its glass) the Palm Court (a candlelit Victorian hothouse in a thunderstorm) the Painter's Terrace (a painter's roof terrace above Via Margutta, Rome, on an autumn evening) SS Aurora (the boat deck and Art Deco bar of an invented 1936 liner mid-Atlantic, built by ChatGPT) Cabana 3, Beverly Hills (a pink hotel's pool on an evening in September 1957) and the Nautilus (Captain Nemo's salon over drowned Atlantis, 1868); the full list is `PLACES` in `build.py`. You can view them on a phone, in phone-VR or in a WebXR headset. The owner is Ollie. He adds a new place regularly, one chat per place.

## Where the other notes are
This file holds only what every job needs. Everything else is in `docs/notes/`, one file per subject. Open the one for the place or system you are working on, not all of them. "See X notes" or "notes below" anywhere in these docs means the file here. Put new notes there and keep this file under about 45 KB.
- `publish-history.md`: every published version and its live version id.
- `module-map.md`: module numbers and prefixes of each place.
- `feedback-backlog-by-place.md`: Feedback backlog by place
- `headset-performance.md`: Headset budget; Sharpness; Headset speed
- `headset-vr.md`: Headset VR
- `bangkok.md`: Bangkok notes (the men on film)
- `capri.md`: Capri notes
- `country-house.md`: Country house notes
- `porto-cervo.md`: Porto Cervo notes
- `paraty.md`: Paraty notes
- `paris.md`: Paris notes
- `palm-court.md`: Palm Court notes
- `lisbon-flat.md`: Lisbon flat notes
- `audiobook.md`: Audiobook
- `general-feedback-pass.md`: General feedback pass
- `r-d-review.md`: R&D review
- `graphics-lab.md`: Graphics lab
- `santorini.md`: Santorini notes
- `exeter-rougemont.md`: Exeter Rougemont notes
- `lyngen.md`: Lyngen notes
- `lake-library.md`: Lake Library notes
- `grand-riad.md`: Grand Riad notes
- `eiffel-suite.md`: La Suite Gustave Eiffel notes
- `realistic-models.md`: Realistic models
- `shared-picture-library.md`: Shared picture library
- `orient-express.md`: Orient Express notes
- `farme.md`: Farme notes
- `beverly.md`: Beverly notes
- `new-year-s-eve.md`: New Year's Eve
- `light-and-colour.md`: Light and colour
- `finish-and-draw-order.md`: the finish table (each place's last touch on light and colour) and near-first drawing, v120
- `baked-light.md`: Baked light, new models and soft furnishings
- `place-picker.md`: Place picker
- `sky.md`: Sky
- `flicker-hunting.md`: Flicker hunting
- `offline-app.md`: Offline app
- `sea-and-water.md`: Sea reflections and specular AA; Water in the headset
- `shadows.md`: Shadows
- `rooms-daylight-and-sunbeams.md`: Rooms, daylight and sunbeams
- `venice.md`: Grand Canal notes
- `zermatt.md`: Zermatt notes
- `maldives.md`: Lagoon Villa notes
- `new-york.md`: Midtown Penthouse notes
- `ss-aurora.md`: SS Aurora notes
- `madrid-rooftop.md`: Madrid Rooftop notes
- `kyoto.md`: Kyoto notes
- `rome.md`: Rome notes
- `versailles.md`: Versailles notes
- `tuscany.md`: Tuscany notes
- `prague.md`: Prague notes
- `crimson.md`: Crimson notes
- `room-lock.md`: Room lock
- `hands.md`: things to pick up, stroke, play and turn (`18_hands.js`, `HAND_PLACES`); run `tools/handtest.py PLACE` after moving furniture in a place that has some
- `sound.md`: Surround sound and each room's echo (v124); where sounds come from
- `music.md`: the recorded music in every place (`18_score.js`, `music/`); a new place needs a line in `music/places.json`
- `voices.md`: short spoken lines, scenes where a man makes the first move, and the "The men" switch (`18_voices.js`)
- `unfolding.md`: places that change while you sit there (Venice, Paris, Santorini, Zermatt) and how to give another place a story
- `dressing-room.md`: Dressing room notes
- `keystone.md`: Keystone notes
- `trombeta.md`: Trombeta Bath notes, v103 rework; Trombeta Bath patrons; Trombeta Bath notes
- `mosaic-pool.md`: Mosaic Pool notes
- `cappadocia.md`: First Light, Göreme notes
- `mystery.md`: The Nautilus, 1868 notes (place id `mystery`; it began as "The Mystery Location")

## Working with Ollie
- He views on an **Android phone (portrait)** and a **Quest 3S with hand tracking only** (he has no controllers, so never assume them).
- He likes candid, short updates. He wants changes checked in renders before you say they're done, and issues fixed, not deferred.
- **Keep usage low.** Work in one chat per place, send him batched feedback rounds, and render a standard set of views rather than many single shots. Never `Read` the `*_tex_data.js` / `*_photo_data.js` files: they are megabytes of base64. Use `grep` for keys instead.
- **Live app:** https://claude.ai/artifact/5V6dhR1MdvZWYfJGmwBcRi (slug `2450d9fa-6075-4a28-8012-8611274ff035`). It is a multi-file artifact: `index.html` plus `places/<id>.<hash>.js` and `thumbs.<hash>.js` (the picker's pictures, v56). Republish with `publish_files`, `mode: "replace"`: `index.html` = `dist/bar-da-praia.html`, every `dist/places/*.js` as `places/<same name>`, and `dist/thumbs.<hash>.js` as `thumbs.<same hash>.js`. Copy the page to `/mnt/user-data/outputs/places_vNN_<what>.html` first. Run `list_files` before publishing. **The latest live one is v136 (31 Dec 2026).** When you publish, replace that version here and add a line at the top of `docs/notes/publish-history.md`. `dist` is over `publish_files`' 64 MiB a call (since v91), so publish with `mode: "patch"`: name only the files `list_files` doesn't have, send new place and model files first, then `index.html` with the rest and the replaced files in `remove`. **Fetch and rebase onto `origin/main` before building to publish**: other chats push engine changes, and publishing a stale build silently reverts them in the live app (v36 did this once, then fixed it).
- When a place is finished, commit and push, and add anything a future chat needs to this file.
- **Places built by ChatGPT or Grok** (branches `lab-place-<id>`; SS Aurora by ChatGPT, the Madrid rooftop by Grok): the standing brief is `AGENTS.md` (the bar, done-means-evidence, the mistakes they keep making, budget design, handover template) and the manual is `docs/BUILDER_KIT.md` (module layout, `defineLoc` keys, spot format, engine calls, tools, which place to copy). `python3 tools/check_place.py <id>` is a seconds-long static check (also run by the review workflow); a place that fails it is not worth rendering. Every push to such a branch runs the "Place review" workflow (`.github/workflows/place-review.yml`): it builds, renders `tools/review_place.py <id>` (every viewpoint ahead / behind / down at afternoon, sunset and night, in the place's own weather) and runs `budget.py`; download the `review-<id>` artifact. Review its places from those sheets (or run the tool yourself), write feedback as `<ID>_FEEDBACK.md` on its branch, and add any new repeated mistake to `AGENTS.md`.
- The Places artifact declares three capabilities, `downloads`, `db` (v75) and `assets` (v136: the recorded music, see `music.md`; never publish `places/t-*.js`, they don't fit under the 256 MiB a version may hold). A republish keeps them; if you ever call declare_capabilities, pass all three (the declaration is the whole list).
- **Pushing to `main` also deploys the offline app** (once Ollie has connected Cloudflare Pages, see "Offline app"); the artifact still needs its own publish.

## What Ollie wants in every place (his general feedback, 6 Dec 2026: read before building or revisiting any place)
- **Model what you look at closely.** Sprites/cards are fine for distant trees and planting, but flowers in vases, potted plants beside a seat and anything you can walk round must be real 3-D (petals, leaves, stems).
- **Soundscapes matter as much as visuals.** Make each one authentic and layered: near and far sources, rare events (a siren, a bell, a dog), sounds tied to visible things (moving cars, the fire, a clock), and proper muffling indoors.
- **A TV is never a black box**: always at least a holding image (a welcome screen, a channel logo, a view), glowing faintly.
- **Turn-down service**: every place with interiors gets a soft, cosy night mode: main lights down or off, lamps and candles low and warm, exposure eased, the bed turned down where there is one. Nights must never be garish (the Lake Library's night is the example of what not to do).
- **Exaggerate for the headset** unless told not to: richer, more opulent and more intense than the real place, as long as it stays believable (the real Shangri-La suite is the starting point, not the limit).
- **Lighting and fine detail in every place.** Small quirks that may never be found (a book left open, a scuff, a note, a chocolate on a pillow) give depth and authenticity.
- **Night skies, the moon and stars** deserve real care and originality in every place (the engine sky's stars and moon are due a pass).
- **Space and proportion**: furniture must never look cramped or oddly spaced; leave real walkways; rugs line up with doors and walls; beds have properly arranged pillows (shams upright against the headboard, pillows leaning in front).
- **Bathrooms make sense**: toilet (and a bidet in France), taps on every bath and basin, room to move; mirror frames actually frame the mirror.
- **Views reward looking down**: streets, pavements, kerbs, lamps, parked and moving cars, people's traces, not empty ground.
- **Floors read as what they are**: a carpet must look plush (soft pile, sheen, no tiled repeat), not like tiles.
- **What he loves** (for imagining new places): golden hour and blue hour over a famous view, water and terraces, opulent historic interiors (Louis XV/XVI, Haussmann, palace riads), cosy nights with fires and candles, snow and auroras, trains and journeys, life in the distance (boats, swifts, bells, traffic). He goes back and forth between phone and Quest, so things must look right at headset density too.
- **Mistakes that keep coming back** (check every time): z-fighting (run zfight.py), inside-out faces, things placed in front of doors or through walls, black boxes where detail should be, rugs and furniture misaligned with the room, white fringes on cut-outs, blocky steam/particles, tiled-looking floors, flat sprite plants seen up close, views with empty ground below.

## Headset budget rules (hard cap, from v84: read before designing any place)
Ollie (15 Dec 2026): "There should be a hard cap... the creative development should incorporate that so that things look their absolute best and don't have to be reverse engineered." Sharp and smooth in the Quest beats big and detailed. A place is **designed** to the budget. Trimming a finished place later does not count as meeting it.
- **The cap:** the Quest 3S at 72 Hz with both eyes at full resolution (1.0) has **13.9 ms a frame** from every viewpoint. Nothing else counts as finished. Places run out of **per-pixel shading**, not triangles: the first cost maps (v81b to v83) found near surfaces 35-48 ms, see-through layers 11-28, the sky 4-13, New York's instanced façades 16-37, shadows and resolution changes small. SS Aurora is the reference: about 1.35 budgets at full resolution, and it looks sharp. Budget a new place to about **half** of Aurora's per-pixel work and spend the saving where the eye rests.
- **Hard limits per eye from any viewpoint** (`tools/budget.py` checks them):
  - Cost estimate ≤ 1.0 budget.
  - Triangles ≤ 350k.
  - Draw calls ≤ 150.
  - **Point lights ≤ 6** in the whole place (v84: measured about 1 % of a lit frame per light at night, so the cap moved from 4 to 6). Fake the rest with emissive glow, halos or baked pools; one `plights` entry can stand for several lamps (its 6th element lists their PL keys: one light at their middle).
- **Design rules (the creative brief starts from these):**
  - **Spend detail where you look.** The hero view's near field (the table, the seat, the view's focal point) gets the best materials. Everything else should be cheap and believable.
  - **At most one big see-through layer per view** (the sea, or the pool, or the glass; never all three on top of each other). Water reads the sky through `skyR(R)`, never `skyFull`. Additive decals and halos covering a large area (the Riad's lantern patterns) count as a see-through layer.
  - **Far scenery (past about 150 m) uses cheap shading:** a photo band, flat or vertex colours, one texture read, no triplanar and no noise stacks. Triplanar noise and 3+ octaves are allowed only on near hero surfaces. Big terrain gets one octave of relief plus a photo tile.
  - **Instanced cities and forests:** keep their per-pixel shader to a few texture reads and no lit-window maths past about 600 m (a band or an emissive texture instead). Keep camera-facing cards that overlap each other to a minimum, because each one is overdraw.
  - **Sky:** use the engine sky (in the headset it comes from a cache). Don't add domes that draw over the whole sky every frame; draw a custom night glow only below the horizon or fold it into the sky's keyframes.
  - **Interiors:** daylight from `LOC.rooms` and the room capture, not extra point lights. Lamps are emissive plus at most one shared light per room.
  - **Reflection captures and mirrors:** one per place, refreshed rarely, far scenery only.
- **Gates before showing Ollie or publishing a new place** (also after any big change to an old one):
  1. `python3 tools/budget.py PLACE` must PASS, with every viewpoint under the cap. It renders each seat and the first spot as one headset eye (960×960, 90°) in SwiftShader against Aurora; its estimate matched the device within about 10 % in Santorini (35 ms vs the cost map's 33). About 3-8 min per place.
  2. Ask Ollie for one headset **Performance test** at the start seat (panel Settings; it saves to db `perf`, `kind: 'cost'`) and read the rows before calling the place done.
- **The headset switch `SHU.uLite`** (v84; 1 in the headset, `window.__lite` for renders; declared in every patchStd shader, ShaderMaterials declare it themselves): heavy shaders take a cheaper path under a *uniform* test (no recompiles, no mip sparkle). Done in v84: roughness maps (their mean, `uRMean`, from `roughTex`), Santorini/Capri/Lyngen/Zermatt/Paraty/library terrains (one photo scale, fewer noise octaves), the seas (no finest ripple layer; foam, sparkle and moon maths only where they can show), the Maldives seabed and water, Venice's water (boats out of reach skipped), Lyngen's steam (64 puffs), Paris's weathering. Engine-wide (all devices): the specular AA reuses the normal map's texel, lamp pools only read when a light group is on, haze skipped where it can't show, the Riad's wall stack reads only the band under each pixel (textureGrad). Use the same pattern for any new heavy shader.
- **Tools:** `tools/counts.py PLACE ...` (v127: triangles and draws at every seat, fast), `tools/leantest.py` (ordinary against headset shaders). `tools/budget.py PLACE` (BREAK=1 adds a per-material breakdown at the worst view, savings against the median run; HOUR=h, PRE='js'). `tools/costab.py PLACE SPOT` (HOUR=h) times one view with parts of the shading switched off: env, normal, roughness and colour maps, shadows, point lights, rooms, site maps, haze, spec AA, place code, see-through, tone mapping (the `window.__no*` switches in patchStd). Run them one at a time: two SwiftShader browsers at once run out of memory and the numbers are noisy (±5 %).
- **Where the places stand (v127, 30 Dec 2026, estimates, nothing run on the Quest yet; the headset's own build, see `headset-performance.md`):** worst seat timed: library 0.99 (the daybed; budget.py), Palm Court 0.75, Paris 0.90, Paraty 0.90, Maldives 0.86, Lyngen 0.86, Santorini 0.67, Riad 0.84, Zermatt 0.73, Venice 0.71, New York 0.66, Lisbon 0.61. All inside the cost cap. Still over on triangles or draws: Paraty (380-411k), Paris's café-street spot (564k, 187 draws), New York's sofa and bed (375k, 359k), Porto Cervo (471k, 164 draws). The older lists below are history.
- **What the v84 measurements found:** in the interiors no single material dominates; the cost is the standard material itself on every pixel (colour, normal and roughness maps, lights, rooms, site maps, haze each 5-15 %). Outdoors the terrain and sea shaders are the biggest single items (0.4-1.0 budget each). New York's city and Paris's street canyon are mostly façade pixels.
- **Where the places stand (budget.py, 16 Dec 2026, after v84):** Maldives 0.95-2.9 (seats over the water near 1, the living room and bed 2.5-2.9), New York 1.8-3.3, the Riad 0.7-2.3, Venice 1.0-2.5, the Eiffel suite 1.15-2.8, Zermatt 1.5-2.7, Santorini about 1.6, Capri about 1.2, Paraty 1.25-1.9, Paris 1.4-2.25, Orient Express 1.7, Lyngen 1.2-1.7, the library 2.3+, Exeter 0.9-1.8, Lisbon 1.1-1.3, the country house 1.2 (some measured before their last v84 edits). None passes yet. Next: interiors need fewer, cheaper surfaces per pixel (a lite standard material in the headset, or simpler rooms), not more per-shader trims; confirm SwiftShader's proportions on the device with one cost map in an interior before redesigning.
- **Where the old places stood (budget.py, v83, before v84):** Santorini 2.5-2.7 budgets (6 point lights), the Maldives 2.0-4.0 (8 lights, 530-580k triangles, up to 240 calls), New York 2.9-4.5 (14 lights, 1.1-1.2M triangles, up to 320 calls). The other places haven't been checked yet; run them as each one is revisited. They're being brought under the cap one by one (see "Headset budget (v82)" → Next).

## Build and layout
- `tools/build.sh` runs `build.py`, then `node --check` on every bundle. Module names must match `NN_name.js` or `NNN_name.js` (v71: modules past 99 have three digits and sort by number; 99 is boot) or the build skips them.
  - The page (`dist/bar-da-praia.html`) holds the engine, the kit, the shared texture library and a manifest of places (name, blurb and spot ids for the picker).
  - Each place's modules go into `dist/places/<id>.<hash>.js`. `boot()` loads only the picked place's file. Switching place reloads the page, except inside the headset (see Headset VR).
  - build.py turns each place file's top-level `const`/`let` into `var` (so a place file can run twice in one page), lists them in `PLACE_VARS`, and lists the engine's own globals in `__ENG` (with `__engGet`/`__engSetLets`). It refuses a top-level place name that clashes with a browser global (`tools/winprops.json`). There are no draft places since v135 (Ollie, 30 Dec 2026: "all places are just places"): every place in `PLACES` is in the picker, so a new one goes in only when it's ready to be seen.
  - **`PLACES` in `build.py` maps each place to its module numbers. A new place must be added there.**
  - Place files are separate scripts. They can use anything in the engine, but not each other's code or data. Something two places need goes in the engine, the kit or the shared library.
- At runtime three r128 comes from a CDN. The tests serve `vendor/three.min.js` instead.
- Engine modules:
  - 01 core: `LOCS`, `defineLoc`.
  - 03 render:
    - `SHU`, the shared uniforms;
    - `GLSL_SKY` (sky and art-sky);
    - `patchStd`, `stdMat` and `texMat`;
    - `installGrade` (the grade, inside ACES tone mapping).
  - 04 build helpers: `SB` (static batcher), `mtx`, `cylG`, `colRect` colliders. `mergeGeos` keeps position, normal, uv, color, aWind/aPhase and the names in `MERGE_ATTRS` (v59: `aTip`); any other attribute is dropped when a mesh is batched.
  - 18 echo (`18_echo.js`, v124): surround sound and each space's echo; a new place needs a line in `ECHO`; see `sound.md`.
  - 18 lean (`18_lean.js`, v127): the headset's own cheaper shaders and draw lists (nothing behind you is sent, near first inside each mesh, lighter copies far off); `?lean=1` on a desktop; `userData.cutPad` / `cutSea` for custom-shader terrain and seas; see `headset-performance.md`.
  - 18 score (`18_score.js`): recorded music for every place, `scoreAt` for one piece on request; see `music.md`.
  - 18 unfold (`18_unfold.js`): a place's evening as timed beats (`LOC.unfold`); see `unfolding.md`.
  - 18 finish (`18_finish.js`, v120): `FINISH`, one line of light and colour per place, applied after `LOC.envPost`; see `finish-and-draw-order.md`.
  - 18 sea reflections (`18_sea_refl.js`, v59): see "Sea reflections and specular AA".
  - 18 baked light (`18_bake.js`), 18 models (`18_models.js`), 18 soft (`18_soft.js`): v91, see "Baked light, new models and soft furnishings".
  - 18 New Year (`18_newyear.js`, v95): fireworks, see "New Year's Eve (v95)".
  - 18 lab log (`18_lab_log.js`, v75): `labSave(col, id, data)` writes to the artifact's db (silent where there is none); see "R&D review (v75)".
  - 18 Eiffel (`18_eiffel.js`, v62): `eiffelTower({ x, y, z, ry, haze })`, the tower as a shared block (see the suite's notes). Paris uses it too since v110.
  - 10 time/sun/weather: each frame it resets the place grade, then calls `LOC.envPost`.
  - 11 sound.
  - 12 nav grid and collision.
  - 13 modes, tour, walking, UI sheets: `goSpot`, `sitAt`, `switchPlace`. A spot with `cut: true` (an upper floor, a roof) is reached and left by a cut, not a glide through the building; `LOC.tourDwell` sets the seconds per tour stop (default 9) (v54).
  - 14 phone VR, `14_xr_headset_vr.js` (WebXR hands, seat heights, foveation) and `14_xr_panel.js` (the in-headset control panel).
  - 15 staged loading, main loop, `window.__qa`; `15_xr_switch.js`: `placeSwap(id)`, changing place without a reload.
  - 18 photo textures: `phLoad`, `phTile`. `phLoad` falls back to `LIB_TEXP` for any key a place's data lacks.
  - 18 rooms (`18_rooms_light.js`, v50): `LOC.rooms` → daylight from windows, corner AO, sunbeams + dust motes, box-projected reflections; `LOC.autoAO` → contact shade round colliders. See "Rooms, daylight and sunbeams" below.
  - 18 kit (`18_kit.js`) also has (v67) 3-D plants (`kitBouquet`, `kitFlowers`, `kitOrchid`, `kitKentia`, `kitShrub`: olive, citrus (`lemon: true`), rosemary, lavender, geranium, box ball), `kitPillowG`, `kitFold` (a turned-down duvet corner), `kitTD` (turn-down state) and sound events (`kitBell`, `kitGull`, `kitSiren`, `kitMoped`, `kitDog`, `kitOwl`, `kitCoo`, `kitTick`, `kitPluck`, `kitJet`, `kitTramBell`).
  - 18 kit (`18_kit.js`): building blocks taken from the country house: walls with world-aligned UVs, bead rectangles, picture frames, table lamps, round tables, armchairs, live fire, cup steam, falling snow, an overcast sky dome and a cube-mapped mirror. The header lists every function.
  - 36: shared texture data: `EX_TEXP` (the extra sheet) and `LIB_TEXP` (mahogany, burr walnut, burgundy velvet, brass, leather, snow, bark, meadow, marble, linen and rattan). They are in the page, so every place can use them.
  - `planeUV`, `planeM`, `boxF` and `aUV` are now in 04 build helpers.
  - 37 physical sky (Rayleigh, Mie and ozone, with a JS twin).
  - Stars (v48, in `GLSL_SKY`): one random star per cell of a grid over the six faces of a cube round the eye (the old latitude/longitude grid pinched overhead into needles), a soft spot about a pixel wide, brightness from the real counts (flux ∝ u^-0.8), denser in the Milky Way. The Milky Way is a mottled band round `SHU.uGalPole` with a dust lane, strength `SHU.uMwK` (default 0.35; Lyngen 0.8). Keep the star code loop-free: a loop over neighbouring cells made every night frame slow.
  - Place hooks for time (v48): `LOC.timeChips` + `LOC.timeMap` (the phone's Time sheet chips), `LOC.xrTimes()` (the headset's presets), `LOC.duskRange` [h0, h1] and `LOC.duskLabel` (the 10-minute "sunset" run; polar night has no sunset).
  - The room capture (`sceneEnv`) is taken from (`LOC.sceneEnvX` || 0, `sceneEnvY`, `LOC.sceneEnvZ` || 0) (v44). Put it inside the room: Exeter's origin is a wall corner, and a capture there saw the sky through the walls.
  - `LOC.nav` is merged into `NAV`, so a place can set the walking radius `R` (default 0.28; Exeter uses 0.2 for its tight room). The VR place swap restores it.
  - 03 also has `GLSL_UPRIGHT` (`uprightBB`: world-space, vertical-axis billboards for clouds; never offset in view space, it rolls with the head in VR) and `GLSL_SPECAA` (`specVar`, `powAA`: specular anti-aliasing for water). `patchStd` takes `afterProject` (code after `project_vertex`).
- Place files: which modules belong to which place is in `docs/notes/module-map.md`.
- **New place recipe (keep it cheap):**
  1. First reply: the texture list (sheets of nine) and nothing else. Check `LIB_TEXP` / `EX_TEXP` first, and reuse those tiles instead of asking for them again.
  2. Sheets in: write a spec and run `tools/tex/sheet.py` (modes: seamless, raw, strip, cutout, tree, round, band, skyline). Check the printed gutters and one preview, then go straight on.
  3. Code: files 50+, add them to `PLACES` in `build.py` and the place to a collection in `GROUP` (build.py refuses a place without one), and end with `defineLoc`.
     - Indoors: copy the shape of the country house (46 room, 47 furniture, 48 outside, 49 life) and use the kit.
     - Outdoors: copy Capri (38–42).
     - Don't re-read engine modules: the lists in this file and the kit's header are enough.
  0. Before any modelling: write the place's **budget plan** in its notes (the hero views, what gets the expensive materials, the one see-through layer, which ≤ 4 point lights, how the far scenery is done) against "Headset budget rules". Ollie sees the plan with the texture list.
  4. Check with `PLACE=x tools/sheet.sh PREFIX '{...views}'`, with 4–6 views per batch. Aim for 4–5 batches in all. Read the gotchas below before the first render: most of them cost a whole round once.
  5. Give it a picture for the picker: add one or two views to `VIEWS` in `tools/thumbs.py`, run `python3 tools/thumbs.py <id>` (writes `thumbs/<id>.webp`; `PICK` there says which candidate is used, `save id:K` re-saves another), then `python3 tools/posters.py <id>` (the tall picture for the front page, loading screens and headset menu, v131), then rebuild.
  6. Run `python3 tools/budget.py <id>` and fix until it PASSES (hard gate; never publish a FAIL as finished), then ask for one headset Performance test at the start seat.
  7. Bake its light (`docs/BAKED_LIGHT.md`: a number in `tools/bake2/numbers.json`, then `bash tools/bake2/place.sh <id>`) once the geometry is final, and look at `tools/bake2/pairs.py`.
  8. Publish (see Live app), commit and push, and add a short notes section here.

## Gotchas that cost time before
- **Never toggle a light's `.visible` (or add a light) after loading**: every lit shader recompiles for the new light count, a multi-second freeze in the headset. Turn lights off with `intensity = 0` (v42).
- InstancedMeshes that share a material must all have per-instance colours or none: r128 doesn't re-pick the program when only that differs, so one draws with the other's program and throws (`instColorFix()` in 15_xr_switch gives the odd ones white colours at load; v42).
- A pass into a render target with another encoding or tone mapping (captures, mirrors) uses its own shader variants: compile them at load (see `sceneEnvCompile`), and spread such passes one cube face per frame in XR.
- **Noise on walls and cliffs:** never feed a 2D noise a sheared domain like `vn(p.xz * f + p.y * g)`; on steep faces it stretches into parallel diagonal flutes (v43: Santorini's cliffs looked scratched). Use triplanar noise (`stTN` simplex / `stTV` value, 64) and fade each relief octave once a pixel covers about a third of its wavelength (`fwidth(vWPos)`). For bumps prefer simplex `sn2` (`ST_SNOISE`, 62) to `vn`: vn's smoothstep fade flattens its slope along every lattice line, a faint grid of creases. A 2D noise of `p.xz` alone is constant down a cliff: vertical stripes.
- Photo tiles with long directional strokes (whitewash) repeat visibly along long thin surfaces such as a parapet's crest and read as stitching: keep their relief low (phLoad `k` ≈ 0.2) and let a procedural lump carry the plaster (v43).
- `patchStd(mat, {key: 'xx', ...})`: every custom-shader material needs a **unique `key`**. The program cache key is `'bp'+key`, and a collision silently reuses another shader.
- Photo textures are sRGB. Custom shader samples must decode them with `pow(c, vec3(2.2))`.
- Tone mapping is ACESFilmic. A `ShaderMaterial` that includes `tonemapping_fragment` must carry the `SHU` grade uniforms (`uGrOn`, `uGrLift`, `uGrGain`, `uGrGam`, `uGrSat`, `uGrCon`). Without them it skips the place grade (see `CP.cloudU`).
- **Look and grade per place:** `LOC.envPost` sets the grade (`uGr*`) and the sky hue (`uArt*`: horizon toward and away from the sun, mid sky, zenith, band width, glow knee) every frame from keyframes keyed by sun elevation. Copy `CP_LOOK` in `40_capri_life.js`.
  - Ollie's per-time-of-day **reference images** are the best target: sample their colours and match the renders side by side.
- Large vistas need `camera.far` raised in `LOC.start`. Capri uses 50000.
- GLSL ES 3.0 reserves `flat` (and `smooth`, `centroid`, `sample`…): a variable with that name breaks the whole shader with only a console error (v37 lost all Santorini terrain to `float flat`).
- `makeBasis(X, Y, Z)` must be right-handed (X = Y × Z). A mirrored basis flips the winding but not the shading normal, so the face shows from behind and lights as if it faced the other way (v37's wall end caps glowed in the sun).
- Never fill a room's volume with a mass box: from outside, its face hides the room through the door (v37's cave looked dark from the terrace). Build the mass round the room, and keep its faces off the room's walls: coplanar faces z-fight (they flickered badly on Ollie's phone) and cover any niche cut into the wall (v38).
- A room shell of single planes (walls, vault) must not cast the sun's shadow: each plane shadows itself into hatched acne that crawls on phones. Give the shell's material `cast: false` (Santorini's `stPlasShell`, `stCaveFloor`) and let the closed outer walls and roof cast (v38).
- **A mesh hidden from the start compiles when it first shows** (warmUp didn't catch Lyngen's aurora, so it compiled at dusk: a 1–18 s stall). Keep such meshes visible for the first few frames after loading (`LY.warm`), then hide them.
- A custom capture that hides scene objects must leave lights alone (`o.isLight`): a hidden light changes the light count and recompiles every lit shader.
- **In the headset `camera.position` is about 3 cm behind the eyes** (three makes one camera that holds both eyes' views). Fine for sound and culling; never use it to work out where something real is. World to real floor: `xlBase` (14_xr_lock), which inverts the reference-space offset (`XR.W`, `XR.yaw`).
- `LOC.planImage` must set `PLAN.img` itself; returning the canvas isn't enough (the phone's little map throws when you stand up).
- **Check custom geometry for inside-out faces before showing Ollie.** Santorini's walls (`stRoundWallG`) were wound inwards from v37 to v39: from the terrace you saw through the near side to the inside of the far side, so they looked like half a wall in cardboard, and no amount of thickening helped. The quick test: render with `PRE` hiding every `ShaderMaterial` mesh, `Points` and `Sprite` (clouds, sea and sky use custom vertex shaders and turn into giant planes at the origin), then `scene.overrideMaterial` = a DoubleSide shader that paints `gl_FrontFacing` green and back faces red. Red on anything single-sided is a bug; red on double-sided cards, glass or canvas is fine. (The raycaster also sees the cloud quads at the origin.)
- Exposure rises to about 2.2 at night, so interior point lights that look right at dusk blow out by night. Santorini's cave light is 0.5, its bedside lamps 0.22.
- Plain materials (no custom shader code) can share one `patchStd` key: three still separates programs by map, normal map and side. Santorini's `sttex`/`stplain` keys cut its SwiftShader compile from 18 s to 12 s (it had 212 programs, the most of any place).
- Shared engine edits affect every place. After touching 01–18, 37 or `00_ui.html`, boot another place (`python3 tools/qa_all.py paraty`).
- Canvas textures drop RGB where alpha is 0, so build alpha textures as `DataTexture`. Clouds use premultiplied alpha.
- The sun's direction comes from lat, lon, day of year and `bearing`. Capri rotates the scene with `SEA_BEARING` so the sun sets just right of the stacks.
- `sunsetHour` now searches 12.5–22.5 h (it used to start at 17, which broke winter places).
- Transparent materials write depth by default. Window glass must have `depthWrite: false`, or particles behind it (snow) vanish.
- **Never fetch a texture inside a per-pixel `if`** (e.g. `if (hk > 0.01) texture2D(...)`): mip derivatives are undefined at the branch edge and mobile GPUs (Quest, Android) sparkle there. Fetch unconditionally and `mix`; uniform branches (`if (uPy > 0.5)`) are fine.
- Alpha-tested leaves shimmer (phone and headset). Use `patchStd(m, {a2c: true})`: it swaps the map for `alphaMipTex(tex, threshold)` (03: a DataTexture with a CPU-built mip chain, colour averaged by alpha and pushed into empty texels, alpha rescaled per level so coverage above the threshold stays constant), sharpens alpha to a one-pixel ramp and turns on alpha-to-coverage; the original threshold is kept in `userData.at0` for shadow depth materials. Don't boost alpha by mip level in the shader instead (v32 did): cut-outs with big empty margins turn into solid blocks far away.
- AI-made cut-outs on a white backdrop keep white in the gaps between branches and a white fringe; far away the mips average it into pale blocks. Re-key them (white, low-saturation pixels → transparent, un-mix the backdrop colour, shave one pixel), as done for Paraty's `forest` and `palms` in v33.
- **Camera-facing cards on the same spot z-fight** (they turn into the same plane) and flicker horribly on phones even when SwiftShader renders look fine. v33's hill palms stood exactly on forest cards. Paraty's cards keep 2.4 m apart (`pyCardFree`/`pyCardTake`) and are drawn far to near.
- **Depth is 24-bit only if you ask for stencil too**: in three r128 a depth-only renderbuffer is `DEPTH_COMPONENT16` (13 m steps at 300 m with near 0.1). The renderer uses `stencil: true`, and the bloom, phone-VR and Porto Cervo reflection targets use `stencilBuffer: true`; do the same for any new render target that draws the scene.
- The sun's shadow window (`shadowFollow`, 15) is snapped to whole texels in the light's own frame; snapping in world x/z made shadow edges crawl whenever the head turned.
- GLSL `smoothstep(a, b, x)` with `a >= b` is undefined (SwiftShader returns 0). Write `1.0 - smoothstep(b, a, x)`.
- With `sceneEnv`, the room capture lights every material, outdoors too. Give outdoor materials `envMapIntensity` ≈ 0.05.
- Point lights pass through walls: keep interior light ranges short of the windows, or the garden turns orange.
- `LOC.quiet` turns off the engine's clinks; silence the murmur in `soundUpdate`.
- **Sharp mirrors:** a metal, roughness ~0 material reading the filtered room capture renders black in SwiftShader renders (rough 0.5 is fine). Use `kitMirror` (Exeter has two, each with its own material so it merges into its own mesh, `static:roMirrorD`/`static:roMirrorB`, and each refreshed only while you're on its side of the bathroom wall).
- `test.py checks` finds routes with A* from `SPOTS[0].p`. If that's a seat inside its chair's collider, every spot can come out unreachable. Put a standing spot first and `sitAt` the seat by id in `start` (Exeter does this). A seat on a bed needs the bed's collider kept off the seat (tourClip).

## Testing (swiftshader is slow: about 1–3 min per boot, so batch views into one call)
- `python3 tools/rv2.py PLACE PREFIX '{"name": VIEW, ...}'` writes `/tmp/PREFIX<name>.jpg`.
  - VIEW keys:
    - `spot`, `seat`, or `pos` + `look`;
    - `hour`, or `rel` (minutes from sunset);
    - `weather`.
  - Env: `W`, `H` (default 412×860 phone portrait; use 960×720 to compare with references) and `PRE` (JS run before the render).
- `tools/look.sh PREFIX` renders Capri at night, sunset, day and twilight as one sheet. Set `VIEW=table` for the seated view. Adapt it for a new place.
- `PLACE=x python3 test.py checks` runs the layout checks: colliders, nav and tour clips.
- Menu by hand (v131): `python3 tools/xrhands.py [place] [to] [OUT]` goes through the hand lesson and the headset menu with a fake fingertip and pinch.
- `python3 tools/xrperf.py p1,p2` (headset frame cost: draw calls per eye, stereo submit time, shadow pass, env refresh, new shaders at the first capture) and `python3 tools/xrsession.py p1,p2` (a fake headset session, afternoon to night: lists every shader compiled mid-session and the slowest frames). `A=old.html B=new.html python3 tools/abview.py p1,p2` renders the same views from two builds side by side.
- `python3 tools/qa_all.py p1,p2` boots places and reports errors. Set `MOTION=1` to add `__qa.motion()` (tour and sunset timing). `__qa.audio()` hangs headless, so skip it.
- Sky (v56): `python3 tools/skyrig.py PREFIX '{"name": {"el": 30, "az": 180, "cloud": 0.45, "look": [yaw, pitch], "fov": 60, "phys": 1}}' [noise]` draws the engine's sky alone (`tools/skyharness.html` loads `dist/app.js`, which waits at the picker) in seconds, no place boot; `"perf": 1` times a full-screen sky frame instead, `DIST=folder` runs another build's app.js (A/B), `noise` saves the cloud texture's channels. `python3 tools/skyshot.py PLACE PREFIX '{...}'` renders sky close-ups in a real place at headset density (fov 36 at 960×720 is about the Quest 3S's 20 px/degree; keys as rv2 plus `fov`, `tilt`, `seat0`). SwiftShader samples textures slowly: the v56 sky costs ~3× the old one there, which says nothing about a GPU (see Sky).
- Picker (v56): `python3 tools/pickertest.py PREFIX [place]` (v70: its tile-poke step now goes to page 1 of All first; with 13 places the current place's page can hold it alone) screenshots the first-run picker, the Places sheet (all / one collection / scrolled to the end) and every collection and page of the headset panel's Places tab, and reports any place the panel can't reach and any tile outside the panel.
- Pre-flight (v69): `python3 tools/preflight.py PLACE` lists candidate inside-out faces, floating/sunk parts, things in doorways or through walls, cut-out fringes and tiling (see "Graphics lab").
- Flicker (v58): `python3 tools/zfight.py PLACE [SEP_M] [x,y,z,r]` lists faces that can z-fight (see "Flicker hunting"); env `ZN` = how many groups to print.
- Even movement (v136): `python3 tools/steady.py PLACE sky|water [SPOT]` (XR=1 as the headset) finds clouds and reflections that stand still and jump, or pulse; see `sky.md`.
- Shimmer (v76): `python3 tools/shimmer.py PLACE PREFIX '{"name": {"spot", "hour", "yaw", "tilt", "pre": "window.__soft = 1.9"}}'` finds what crawls at headset density (960x720, fov 36): 4 head poses 0.3 px apart, each against a 4x supersampled twin of the same pose (gaussian-filtered); the spread of the error is aliasing that crawls, and an ID pass names the meshes under it (prints % of pixels and each mesh's share; writes `_img`, `_map`, `_range` PNGs). Put a spot view before any pos/look view in one call (a spot after a pos view kept the old aim). About 2.5 min per view.
- Offline app (v58): `python3 tools/offlinetest.py [place]` serves `dist/` on localhost, waits for the worker to cache everything, goes offline and boots the place and another one from the cache.
- Other tools:
  - `tools/mob.py` and `tools/mob2.py`: phone touch emulation;
  - `tools/ui.py`: UI;
  - `tools/xrmath.js` and `tools/xrsim4.js`: XR teleport maths.

## Textures
- **Light lines at tile edges** (v66): Ollie's AI sheets bleed the gutter into the cells, and a tile cut 3 px in kept a 1-2 px light line along its edges that tiles into a visible grid (the Paris suite's carpet looked like tiles). Give each sheet `"inset": 10` in the spec. `tools/tex/heal_edges.py FILE [keys]` lists (no keys) or heals tiles with such lines by blending across the wrap seam; copied tiles from Paris, the riad, the library, the country house and Exeter carry lines in their own data files, so their places show seams too.
- Ollie makes texture sheets: AI-generated grids of tiles, one sheet per batch. In the **first reply** of a new place, give him the full list of textures needed so he can make the sheets in one go.
- `tools/tex/phlib.py` with `run_cp.py` / `run_cp2.py` is the pipeline: crop, make seamless, grade and encode WebP base64 into `src/NN_*_tex_data.js`. It's an example to adapt per place.
- `tools/tex/sheet.py` is the general tool: a JSON spec drives it (see its header). Since v51: per-sheet `boxes` for irregular sheets (one rectangle per tile; Ollie's third library sheet was 1536×1024 with uneven cells), mode `rawonly` (keep the crop for another script), raw `trim` (cut a painting's white margin), cutout `crop`, band `rekey` (white trapped between grass blades or plumes), and spec `copy` / `extra` (tiles copied from another place's data file, or pre-made WebP files such as an atlas) so a re-run keeps them. `split_dr.py`, `run_dr.py` and `fix_dr.py` are the country-house originals it grew from: they split 3×3 sheets by their gutters, cut objects off a white backdrop, and give bare trees a darkness matte so the snow on the twigs survives. Sheets are about 1254 px with tiles of about 410 px.

## Open items
- **The café crowd is back** (27 Dec 2026, branch `cafe-crowd-sound`; it was cut off by a comment in 11 that swallowed its connection) in Paraty, Paris, the Orient Express, Capri, Bangkok, Farme and Porto Cervo. `LOC.murmurK` (beside `murmurPos`) sets each place's level; `python3 tools/snd/murmur.py [places]` measures the crowd alone, the rest and both. At the start seat it sits about 8 dB under the rest in Bangkok and 14-22 under elsewhere. The bus starts at 0, so places with no crowd get no blip. The dressing room takes the bus over for its own crowd (`disconnect()` first). **Nobody has listened yet.**
- 26 Nov 2026: the live app had a build published at 20:58 that was never pushed (its engine page is ~21 KB bigger than v48's, and 7 place files differ). v49 (Paris) was pushed but held back from publishing so it wouldn't revert that build. Whoever made it: push, rebase onto v49, then publish.
- Frame rate on the Quest: measured since v75 by the lab log (`smooth` in the Places db; read it with db_list before asking Ollie for anything). The first logs (14 Dec 2026) led to v79: see "Headset speed (v79)". WebXR works inside the claude.ai viewer on Ollie's Quest (v28 feedback was from there).
- Next round Ollie wants: overall detail/quality (later, once v28 is stable); Porto Cervo is the oldest build and the least finished.
- Each place now loads on its own (v23). The page is about 1.15 MB, and place files are 0.4–2 MB. An artifact page is capped at 16 MB but a file at 20 MB, so there is room for dozens of places.
- In the single-file build, Paris's `lifeUpdate` overrode the engine's for every place, so Paraty's birds never moved. With the split, Paraty gets its own back.

