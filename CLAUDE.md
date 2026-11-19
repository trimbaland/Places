# Places: explorable VR locations

A single-file Three.js (r128) web app containing a growing set of explorable places: Paraty, Paris (Saint-Germain), the Orient Express, Bangkok (Silom Soi 4), Capri, an English country house (1925), a private yacht in Porto Cervo, the Lisbon flat and a cave suite in Santorini. You can view them on a phone, in phone-VR or in a WebXR headset. The owner is Ollie. He adds a new place regularly, one chat per place.

## Working with Ollie
- He views on an **Android phone (portrait)** and a **Quest 3S with hand tracking only** (he has no controllers, so never assume them).
- He likes candid, short updates. He wants changes checked in renders before you say they're done, and issues fixed, not deferred.
- **Keep usage low.** Work in one chat per place, send him batched feedback rounds, and render a standard set of views rather than many single shots. Never `Read` the `*_tex_data.js` / `*_photo_data.js` files: they are megabytes of base64. Use `grep` for keys instead.
- **Live app:** https://claude.ai/artifact/5V6dhR1MdvZWYfJGmwBcRi (slug `2450d9fa-6075-4a28-8012-8611274ff035`). It is a multi-file artifact: `index.html` plus `places/<id>.<hash>.js`. Republish with `publish_files`, `mode: "replace"`: `index.html` = `dist/bar-da-praia.html`, and every `dist/places/*.js` as `places/<same name>`. Copy the page to `/mnt/user-data/outputs/places_vNN_<what>.html` first. Run `list_files` before publishing. The latest is v43 (Santorini: the parapets' stitched-looking lines and the scratched-looking cliffs). Before that v42 (headset smoothness: no shader compiles mid-session, 72 Hz, stable environment maps, Lisbon's street merged, mirror spread over frames, a Smoothness readout on the panel's Settings tab). Before that v41 (the country house's right-hand balustrade pier by the steps, which was missing), v40 (Santorini bug pass: its walls were inside out, the window's mullion stood in the doorway, contact shadows at wall feet; v39 joined its parapet and side wall; v38 fixed its flicker, doors, parapet thickness and chairs; v37 added Santorini, v36 was the country house's winter garden, v35 Audiobook: ElevenReader link and place-sound levels, Lisbon sound fixed). **Fetch and rebase onto `origin/main` before building to publish**: other chats push engine changes, and publishing a stale build silently reverts them in the live app (v36 did this once, then fixed it).
- When a place is finished, commit and push, and add anything a future chat needs to this file.

## Build and layout
- `tools/build.sh` runs `build.py`, then `node --check` on every bundle. Module names must match `NN_name.js` or the build skips them.
  - The page (`dist/bar-da-praia.html`) holds the engine, the kit, the shared texture library and a manifest of places (name, blurb and spot ids for the picker).
  - Each place's modules go into `dist/places/<id>.<hash>.js`. `boot()` loads only the picked place's file. Switching place reloads the page, except inside the headset (see Headset VR).
  - build.py turns each place file's top-level `const`/`let` into `var` (so a place file can run twice in one page), lists them in `PLACE_VARS`, and lists the engine's own globals in `__ENG` (with `__engGet`/`__engSetLets`). It refuses a top-level place name that clashes with a browser global (`tools/winprops.json`). `DRAFTS` (Bangkok, Porto Cervo) are hidden from the picker unless "Show draft places" is on.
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
  - 04 build helpers: `SB` (static batcher), `mtx`, `cylG`, `colRect` colliders.
  - 10 time/sun/weather: each frame it resets the place grade, then calls `LOC.envPost`.
  - 11 sound.
  - 12 nav grid and collision.
  - 13 modes, tour, walking, UI sheets: `goSpot`, `sitAt`, `switchPlace`.
  - 14 phone VR, `14_xr_headset_vr.js` (WebXR hands, seat heights, foveation) and `14_xr_panel.js` (the in-headset control panel).
  - 15 staged loading, main loop, `window.__qa`; `15_xr_switch.js`: `placeSwap(id)`, changing place without a reload.
  - 18 photo textures: `phLoad`, `phTile`. `phLoad` falls back to `LIB_TEXP` for any key a place's data lacks.
  - 18 kit (`18_kit.js`): building blocks taken from the country house: walls with world-aligned UVs, bead rectangles, picture frames, table lamps, round tables, armchairs, live fire, cup steam, falling snow, an overcast sky dome and a cube-mapped mirror. The header lists every function.
  - 36: shared texture data: `EX_TEXP` (the extra sheet) and `LIB_TEXP` (mahogany, burr walnut, burgundy velvet, brass, leather, snow, bark, meadow, marble, linen and rattan). They are in the page, so every place can use them.
  - `planeUV`, `planeM`, `boxF` and `aUV` are now in 04 build helpers.
  - 37 physical sky (Rayleigh, Mie and ozone, with a JS twin).
  - 03 also has `GLSL_UPRIGHT` (`uprightBB`: world-space, vertical-axis billboards for clouds; never offset in view space, it rolls with the head in VR) and `GLSL_SPECAA` (`specVar`, `powAA`: specular anti-aliasing for water). `patchStd` takes `afterProject` (code after `project_vertex`).
- Place files:
  - Paraty: 19, 34, 35, 59 (59: `PY_TEXP2`, Ollie's surroundings sheet; the Paraty builders live in engine modules 06–09).
  - Paris: 20, 32, 33.
  - Orient Express: 21, 30, 31.
  - Bangkok: 22–29.
  - Capri: 38–43:
    - 38: terrace, piers, plants, materials;
    - 39: rocks, sea, boats, headland;
    - 40: `defineLoc`, look keyframes, env, UI, sound;
    - 41 and 43: texture data;
    - 42: clouds, village, sails.
  - Country house (`country`, prefix `dr`): 44–49 and 60:
    - 44: texture loading (own sheets plus tiles borrowed from OE, Paris, Capri, Paraty and the extra sheet), canvas textures, materials, wall/frame helpers;
    - 45: texture data;
    - 46: walls, windows, curtains, doors, ceiling, the chimneypiece and firebox, chandelier, sconces;
    - 47: furniture, tea table, clocks, pictures, and Christmas (`XB` builder → `DR.xg`; classic-only pieces in `CB` → `DR.cg`);
    - 48: the winter garden (v36, see Country house notes), tree cards, the far park band and village, falling snow, rooks and the robin;
    - 49: flames, sparks, steam, mirror cube reflection, sky dome, look/outdoor keyframes, sound, gramophone tunes, `defineLoc`;
    - 60: `DR_TEXP2`, Ollie's garden sheet: tiles `flags`, `gravel`, `snowF`, `limeS`, `ice` (loaded into `DRT4`) and cut-outs `village`, `statue`, `deer`, `frost` (`DR.img`).
  - Porto Cervo (`portocervo`, prefix `pc`): 50–54:
    - 50: texture loading, materials, the shared hull builder (`pcHullGeo`, `pcProfG`, `pcPlanG`), our yacht, the table, the pontoon;
    - 51: the basin and channel (`pcWaterSD`, `pcLand`), water, neighbouring yachts (`pcMotorYacht`, `pcSloop`), terrain, quays, village, trees, beacons, clouds, village materials;
    - 52: look keyframes, `envPost`, the water's own mirror capture, glints, motion, ropes, tender, sound, spots, `defineLoc`;
    - 53 and 54: texture data (54 also carries tiles copied from Capri, and `varnish`, one plank cut from the deck tile);
    - 55: the waterfront (`pcHouse`: walls with real openings via `pcWallG`, windows with shutters and balconies, hipped roofs via `pcHipRoof`), villas, the church, lamp posts.
  - Santorini (`santorini`, prefix `st`): 61–65:
    - 61: texture data (`ST_TEXP`: Ollie's two sheets plus tiles copied from Capri, Porto Cervo and Lisbon; `tools/tex/st_spec.json` is the sheet spec);
    - 62: texture loading (`stTexLoad`), materials (cave AO, lumpy wash, pool lining with caustics, the pool's water shader), geometry helpers (`stArch`, `stRevealG`, `stBarrelG`, `stRoundWall`), the cave shell, the façade and roof, the terrace, the pool;
    - 63: foliage cards (`stCards`/`stCard`/`stCardsMesh`, sway + a2c), the cave's furniture, lanterns (`stLantern`), chairs, loungers, parasol, breakfast, plants and the bougainvillea;
    - 64: the caldera (`stGeo`, `stH`, the polar-grid terrain, rock shader, skyline table), neighbours (`stHouse`, `stChapel`), scree and scrub, villages, the sea, boats, clouds;
    - 65: `ST_LOOK`, `stEnvPost`, sound, spots, `defineLoc`.
  - Lisbon flat (`lisbon`, prefix `ls`): 56–58: 56 texture data (`LS_TEXP`, Ollie's 3×3 sheet: pine, grey linen, zellige, charcoal tile, limestone, marble, cane, sisal, olive waffle); 57 materials, shell, windows, balcony, rooms, furniture, people; 58 street and facades, light through the day, spots, `defineLoc`.
- **New place recipe (keep it cheap):**
  1. First reply: the texture list (sheets of nine) and nothing else. Check `LIB_TEXP` / `EX_TEXP` first, and reuse those tiles instead of asking for them again.
  2. Sheets in: write a spec and run `tools/tex/sheet.py` (modes: seamless, raw, strip, cutout, tree, round, band, skyline). Check the printed gutters and one preview, then go straight on.
  3. Code: files 50+, add them to `PLACES` in `build.py`, and end with `defineLoc`.
     - Indoors: copy the shape of the country house (46 room, 47 furniture, 48 outside, 49 life) and use the kit.
     - Outdoors: copy Capri (38–42).
     - Don't re-read engine modules: the lists in this file and the kit's header are enough.
  4. Check with `PLACE=x tools/sheet.sh PREFIX '{...views}'`, with 4–6 views per batch. Aim for 4–5 batches in all. Read the gotchas below before the first render: most of them cost a whole round once.
  5. Publish (see Live app), commit and push, and add a short notes section here.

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

## Headset VR (v28)
- Seats: in XR every seat (a spot with `seat: true` and `y`, or a `LOC.seats()` pose) puts the eyes at that seat's `y` whatever the viewer's real chair, via `XR.lift` (worked out on each jump from the head height, kept for turns and glides). Elsewhere a seated viewer (head < 1.32 m, or posture "Sitting") is lifted to `XR_STAND` (1.61 m). Settings on the panel: posture, ±2 cm nudge (`XR.hAdj`, remembered), Recentre.
- **Seat eye heights: seat cushion top + 0.78 m for a firm chair, + 0.72–0.75 for a soft sofa/armchair you sink into** (Ollie is 1.73 m). `tools/seatprobe.py places` measures every seat (eye above floor, seat, table, and where the table edge is). The table top should be ~0.45–0.55 below the eye and its edge 0.15–0.4 m ahead. v28 raised every place by 5–15 cm (they were all ~0.66 above the seat) and fixed the Lisbon desk eye (it sat behind the chair), Lisbon chair/sofa heights, and the Paris courtyard bench (it faced its own backrest).
- Place switches on the panel (v32): a place can give `xrOptions()` → `[{id, label, on}]`, `xrOption(id)` and `xrOptionsLabel`; they show as a row under Weather on the Time & weather tab. `xrWeather` overrides the weather buttons. The country house uses them for Classic/Christmas and Clear/Cloudy/Snowing.
- The panel (`14_xr_panel.js`): canvas texture on a 0.56 × 0.37 m plane, 0.46 m ahead and 0.29 m below the eye, tilted to face you, `depthTest: false`. Fingertip poke (index tip crossing the plane, re-armed at 3 cm) or pinch-ray. Tabs: Places, Time & weather, Viewpoints (spots plus the place's other seats), Settings. Hide → a small round button lower left; a watch button on the back of the left wrist toggles it too. Redraws only on change. `tools/xrpanel.py PLACE SEAT PREFIX` draws the tabs, renders it in place, and pokes it with a fake fingertip.
- Rendering: framebuffer scale 1.0 (was 0.85) and dynamic foveation (`xrFoveate`: starts 0.25, steps up when frames run long, down after 6 s of headroom; it was fixed at 1, which made the periphery and water blocky).
- In-VR place switching (`placeSwap`): `swSnapshot()` at boot (before the first place file runs) records every engine global (two levels of plain objects/arrays/maps), the engine's functions (a place may redefine one) and SHU values; `swTeardown()` stops sounds (`sndStopAll`; the AudioContext is kept), removes and disposes everything in the scene but the lights, sky and XR rig, frees render targets held in the old place's vars, nulls those vars, and restores the snapshot. Then the place file runs again and its stages run as in `boot()` (minus the renderer and the 2D UI). When the session ends after a switch the page reloads into the new place (the 2D menus still describe the old one). Test: `python3 tools/swaptest.py first 'p2,p3' PREFIX` (renders each place after an in-page switch; compare with a fresh `rv2.py` render).
  - A new place must not keep state outside the scene, its own vars, `LOCS` and the engine globals (e.g. no `setInterval`, no listeners that matter in VR), or a switch will leak it.
  - **Never await `requestAnimationFrame` in loading code**: the Quest pauses the page's own rAF while a headset session runs, so v28's switches stalled for minutes or never finished (every `phLoad` tile awaited one). `yieldFrame()` (01) now uses a timeout while `XR.on`; use it, or `swYield`.
  - Shaders compile in batches of ~6 materials with a yield between (`swCompile`, via `compileOnly`; before v42 the batches did nothing, because r128's `renderer.compile` visits every object, hidden or not), then the room capture's variants the same way, so the loading card keeps moving. Measured switch times (desktop SwiftShader, which compiles shaders very slowly): Paraty 2.4 s, Capri 3.6 s, Lisbon 4.6 s, Orient 9 s, Paris 13 s, Country 16 s; on the Quest the photo-texture unpacking and geometry stages are the JS cost, and its browser caches compiled shaders.
- Sound in VR (v29): browsers only start audio inside a tap. `sndUnlock()` runs synchronously in the Start VR click and in every pinch (`xrSelect`); it parks the context in `SND.spare` until `sndInit()` builds the graph (code everywhere treats `SND.ctx` as "sound is set up", so never set it early). The choice is remembered (`places-sound`, `sndWanted()`); VR turns sound on unless it was switched off. The panel header has a Sound button (shows "Pinch for sound" if the browser still holds the context back). `tools/sndtest.py` check: unlock → toggle → `__qa.swap` keeps it on.
- Frame stalls show in the headset as black edges when you turn your head (the compositor has no newer frame). Ollie reported them often in Nov 2026; v30 and v42 removed the known ones:
  - `warmUp()` (15_xr_switch, also run at the end of boot's compile stage): compiles everything (hidden objects too) and the room capture's variants (`sceneEnvCompile`), uploads every texture (`renderer.initTexture`) and draws the scene once off-screen with culling off and hidden objects shown, so their shadow-depth shaders compile too.
  - **No shader may compile mid-session.** v42 found three ways it did, each a freeze of one to several seconds in the headset: (1) the room capture used other shader variants in VR (linear cube) than at load (`pmrem.fromScene`, RGBE), so the first capture in VR compiled 10–63 shaders (country: 63); now one path (`sceneEnvStep`) everywhere. (2) Point lights were hidden by day (`L.visible = on > 0.01`): r128 keys programs by the number of lights, so lights coming on at dusk recompiled every lit material; now lights stay visible and go to intensity 0. (3) The hand-joint balls compiled when a hand first showed up; the rig compiles in `xrBuildRig`. `tools/xrsession.py` runs a fake session from afternoon to night and lists anything that compiles.
  - Room captures (`sceneEnv` places: Paris, Bangkok, OE, country, Lisbon) run one cube face per frame in XR (`SCENV.job` → `sceneEnvStep()` in `renderFrame`), then the PMREM on a frame of its own. In XR a capture needs a coarse change of light (`sceneEnvKey(true)`: the sun ~3°, cloud, lights, rain) and ≥15 s since the last. The capture camera moves up to `sceneEnvY` (the scene used to be moved down, re-placing every object twice per face; `uYOff` stays 0 now).
  - Environment maps render into one long-lived target per kind (`PMR`, `pmremKeep`, `envSet`): r128 compares envMap by identity, so a new texture per refresh made every lit material re-pick its program, plus two 768×1024 allocations each time (Santorini: ~3 ms desktop, ~10 ms on the Quest, every 4 s). The sky-only `updateEnvMap` waits ≥6 s in XR; the physical-sky texture ≥0.4 s.
  - The country house's mirror (`kitMirror`) renders one face per frame in XR (it was six in one frame every 12 s).
  - The sun's shadow map redraws every other frame in XR (`XR.fc`); restored in `xrEnd`.
  - Foveation is capped at 0.75; the panel's canvas texture has no mipmaps.
  - **72 Hz** (v42, `xrFrameRate`): the Quest 3/3S browser runs WebXR at 90 Hz unless asked; Places asks for 72 (13.9 ms a frame instead of 11.1).
  - **Draw calls**: r128 draws each mesh once per eye (no multiview). Lisbon's street was ~1000 separate meshes, 1282 draw calls a frame (14 ms of desktop JS just to submit them); `mergeStatic(group)` (04) now bakes it into one mesh per material (79 per eye). Build scenery through `SB` or `mergeStatic`; keep a place under ~200 calls per eye (`tools/xrperf.py` prints them).
  - The panel's Settings tab shows "Smoothness": fps, the share of late frames (each one a black edge if you turn) and the edge-detail (foveation) level. Ask Ollie for it when he reports judder.
- Sky and water (v30): the physical-sky texture is 512×256 and sampled with a cubic B-spline (`physTex`), and the sky, both seas and the swash dither their output (`GLSL_DITHER`, `ditherOut`); `stdMat` sets `dithering`. Paraty's shallows have a fine sqrt-encoded depth map (`WATER.depthN`, 640×320 over x ±130, z −130..0), and the swash mesh is 0.25 m with an fwidth-anti-aliased edge.
- Steam (v30): every cup uses `GLSL_STEAM` (`steamA(uv, t)`, 03): a column that is always there, never thresholded into gaps.
- Porto Cervo's water mirror now renders per eye in XR (`PC.reflRTs[eye]`); one mirror for both eyes put the reflections at the wrong depth for the right eye.
- Orient Express seat (v29) faces about 30° towards the window (`look: [2.4, 1.08, -2.25]`), not the booth partition. Entering VR now faces the seat's own direction, not wherever the flat view was dragged.
- Capri sea (v29): `cpSwell` adds four travelling deep-water waves (43, 24, 12.5, 6.8 m, speed from the wavelength) towards the cliff, faded by pixel footprint, and the normal-map layers drift ~2.5× faster.
- Orient Express: tile refills are generators run in a 2.5 ms budget per frame (`T.job`); the near trees, far impostors and ballast have screen-space motion blur (`OE_MB`, `oeMBMat`: alpha-to-coverage); the train runs at 13 m/s (was 15), near trees start 8.5 m from the track on the window side, and the carriage rocks half as much in a headset.

## Testing (swiftshader is slow: about 1–3 min per boot, so batch views into one call)
- `python3 tools/rv2.py PLACE PREFIX '{"name": VIEW, ...}'` writes `/tmp/PREFIX<name>.jpg`.
  - VIEW keys:
    - `spot`, `seat`, or `pos` + `look`;
    - `hour`, or `rel` (minutes from sunset);
    - `weather`.
  - Env: `W`, `H` (default 412×860 phone portrait; use 960×720 to compare with references) and `PRE` (JS run before the render).
- `tools/look.sh PREFIX` renders Capri at night, sunset, day and twilight as one sheet. Set `VIEW=table` for the seated view. Adapt it for a new place.
- `PLACE=x python3 test.py checks` runs the layout checks: colliders, nav and tour clips.
- `python3 tools/xrperf.py p1,p2` (headset frame cost: draw calls per eye, stereo submit time, shadow pass, env refresh, new shaders at the first capture) and `python3 tools/xrsession.py p1,p2` (a fake headset session, afternoon to night: lists every shader compiled mid-session and the slowest frames). `A=old.html B=new.html python3 tools/abview.py p1,p2` renders the same views from two builds side by side.
- `python3 tools/qa_all.py p1,p2` boots places and reports errors. Set `MOTION=1` to add `__qa.motion()` (tour and sunset timing). `__qa.audio()` hangs headless, so skip it.
- Other tools:
  - `tools/mob.py` and `tools/mob2.py`: phone touch emulation;
  - `tools/ui.py`: UI;
  - `tools/xrmath.js` and `tools/xrsim4.js`: XR teleport maths.

## Textures
- Ollie makes texture sheets: AI-generated grids of tiles, one sheet per batch. In the **first reply** of a new place, give him the full list of textures needed so he can make the sheets in one go.
- `tools/tex/phlib.py` with `run_cp.py` / `run_cp2.py` is the pipeline: crop, make seamless, grade and encode WebP base64 into `src/NN_*_tex_data.js`. It's an example to adapt per place.
- `tools/tex/sheet.py` is the general tool: a JSON spec drives it (see its header). `split_dr.py`, `run_dr.py` and `fix_dr.py` are the country-house originals it grew from: they split 3×3 sheets by their gutters, cut objects off a white backdrop, and give bare trees a darkness matte so the snow on the twigs survives. Sheets are about 1254 px with tiles of about 410 px.

## Country house notes
- Christmas: `drSetXmas(on)`. It's on by default from 1 Dec to 6 Jan, remembers the choice, and `#country-xmas` / `#country-classic` force it. There's a Decorations chip in the Time sheet; in VR, tap the doors. Spot 4 (`dr-corner`) switches between the tree and the desk. In the headset: Time & weather tab → Decorations (Classic / Christmas).
- Taps: the fire flares and throws sparks, the window toggles snow, the gramophone plays (Silent Night and Deck the Halls at Christmas, otherwise Greensleeves).
- Time runs from 15:30 and holds at 17:36. Outdoor colour comes from `DR_OUT` keyframes; the room grade from `DR_LOOK`.
- Render with `PRE='drSetXmas(true,true)'` for Christmas views.
- Winter garden (v36), seen from the west windows: York-flag terrace at `DR_G` (-0.35) with wind-scoured snow, footprints and a drift along the balustrade; a 0.72 m drop to the lower lawn (`DR_L`), with steps on the axis (z 0.75). (A 1.2 m drop hid the parterre behind the balustrade rail.) The parterre has lumpy yew (`drLumpBox`, `drLumpSph`, `drLumpCone`), a frozen basin with a statue card at `DR_BAS`, gravel walks (`drPathG`), a domed temple on a mound at `DR_TMP` (118 m), deer cards beyond x -50 (any nearer and the far hedge cuts their legs off), and the village band at `DR_VPHI` (the gap right of the temple; far tree cards keep out of that sector). The ground is one polar mesh (`drTerrainG`, height `drH`/`drGY`).
- Garden materials: `drTriMat` (world triplanar + snow on upward faces + soot) for limestone `drLimeS`, lead `drLead`, yew `drYew2`/`drYew3` (the obelisks hold snow on steeper sides); `drGroundMat` for snow, terrace, gravel and ice. They share `DR.gu`, set in `drEnvPost`: `uGlow` (warm snow at low clear sun), `uShAmt`/`uShDir`/`uTrees` (long tree shadows towards the house, from the 14 `NEAR` trees). The terrace's flag normal map fades under snow (`normalFrag`).
- Balustrade piers (v41): every 4 m from each run's start plus always one at its end; balusters keep 0.33 m clear of every pier. The old loop stopped short of the end, so the pier under the right-hand urn by the steps (z -0.2) was missing.
- Window: moulded glazing bars (`drBarG`) in `drSash` off-white gloss paint. Frost (`drFrostG`) is on the lower sash only, because on the upper panes it read as white trees against the sky. The glass reflects more as the garden darkens. Lamplight pools (`DR.spill`) stop short of the drift. Night outdoor ambient was lifted slightly in v36 so the garden reads in the headset.
- Shader compile for the house on SwiftShader went from 16 s to about 39 s with the garden materials (swaptest); unmeasured on the Quest, whose browser caches programs.

## Porto Cervo notes
- World: water at y = 0, aft deck 1.35, swim platform 0.40, pontoon 0.52. The yacht's bow points +Z; you sit facing -Z across the basin to the village (~140 m). The sun sets behind your right shoulder over a channel to the open sea (`SEA_BEARING = sunset az - 125`, set in `pcTexLoad`). Keep the sunset side low (sloops only to starboard), or the deck loses the golden light.
- The yacht and the six nearest neighbours are in their own groups (`PC.yG`, `PC.boats`) and rock slightly; the camera does not follow, so the motion stays comfortable in VR. The mooring lines are live tubes rebuilt each frame (`pcRopeUpdate`).
- Water reflections (v25): a true planar mirror. `pcReflect` (51) runs from the water mesh's `onBeforeRender`: it renders the scene from the camera mirrored in y = 0, with an oblique clip at the surface, into `PC.reflRTs[eye]` (half-float where supported, tone mapping off). It runs once per frame, and once per eye in a headset (v28; `PC.frame`). `PC.reflHide` keeps the table props out. The water shader samples it with ripple distortion and a small vertical blur, plus a few lamp glints (`PC.gList`). Don't switch on `sceneEnv` here.
- The waterfront (v25) is eleven hand-placed houses in `buildPcVillage` (55). There are lit and unlit window glass materials (`pcWinOn`/`pcWinOff`), the shopfronts in each arcade are crops of the `arcade` tile, and the shutters are crops of the `upper` tile. Ollie asked for a handful of well-made buildings rather than dozens of blocks; keep it that way.
- The aft deck (v25) has an L-banquette (you sit in its return at x -0.6, facing the stern) and a two-seat sofa opposite, round a 1.5 × 0.84 slatted teak table on a slim bronze pedestal. Cushions are `pcCush2` (crowned, navy piping). Contact shadows come from `pcShadowAt`. The overhang ends at z ≈ 7.3 so the seat sees sky. The salon behind the bronze-framed doors is furnished. The port neighbour is a navy motor yacht moored bow-out (`flip`), so its bow sweeps into the seated view.
- Time runs from 17:30 and holds at 22:00.

## Paraty notes (v31)
- `PY_TEXP2` (59) is Ollie's 3×3 surroundings sheet: `cliff`, `shoreRock`, `canopy`, `roofT` are tiles (`TEX.pyCliff/pyShore/pyCanopy/pyRoof`); `forest`, `palms` (cut-outs), `church` (cut-out), `house1` (single-storey, blue door, 512×288) and `house2` (two-storey ochre with balcony, 448×456) are kept as images in `PH_IMG` and made into textures with `pyImgTex(key, clamp)` (35). Everything checks `typeof PYT !== 'undefined' && PYT && PYT.ok`, so the old look comes back if the data is missing (and a swap that nulls `PYT` is safe).
- Terrain (09): with the photos, steep ground is triplanar granite (`pyTri`), barnacled rock below y ≈ 3, and the rainforest canopy texture covers the hills from y 2.5–11 up and climbs any slope gentler than ~50°. `buildShoreRocks` puts ~400 boulders along the rocky coast (not on the beach in front of the bar).
- Forest (07): the hill forest is photo cards (`pyCardMesh`: upright, turn about their own axis, a random window of the cut-out per instance, noise-eaten sides and a domed lumpy top so they read as crowns, `alphaMipTex` mips, alpha-to-coverage, normal pointing up). The beach trees with trunks keep the old sphere canopies. Hill palms are palm cards.
- Waterfront (08): `pyFarHouseSpots()` (memoised, its own RNG) lays two terraced rows along both shores plus the church near (150, −110); the forest keeps clear of them. `pyBuildWaterfront` makes each house a box with the photo front, a stone plinth for the fall in front, and a hipped roof in Ollie's tiles (`hipRoof(..., ye relative to o.y, pitch, mat)`). The church is the cut-out with a nave and tower box behind. After dark, additive quads over one window per house fade in with `MATS.window.emissiveIntensity`.

## Paris notes (v30)
- Ollie asked for one street: the café street (terrace, table, bookshop, boulangerie, corner) and the curving street with the Eiffel Tower (~560 m away) above the rooftops. The Seine quai, the far bank and its park, the passage and the courtyard were cut (`pCourt` returns false; the old quai road is a short street closed at x = −38.4 by low two-storey shops so the tower still shows above them). The moving cyclists (and their bells) were removed; parked bicycles stay. No cyclist unless Ollie sends a photo for a cut-out.

## Lisbon flat notes
- Liberdade Hotel apartment, Av. Duque de Loulé 79, 4B (~80 m², 4th floor). Plan coordinates (px along the façade, py back wall to façade); world x = px, z = -py, floor y = 0, street 14.2 m below. Windows face -Z and `bearing` is 319 (north-west). Sun and the street-width/storey assumptions (20 m, pink block 8 storeys, yellow 5) are in `LSW`.
- Ported from Ollie's standalone model (https://claude.ai/artifact/G7kzR2gHEut3gTXAGQ8JbV, 'Liberdade flat – late-February light'): the standalone has the sun map, daylight map and 'day in the life' tour; they are not in Places. About 17 m² of the flat is unmodelled (no floor plan).
- The balcony and window openings are NOT walkable (`lsWalkable` only has the rooms and generous doorway rects: nav cells are 0.25 m, so the 0.15 m partitions must be cut wider than they look, or rooms disconnect). No people/mannequins (Ollie removed them). The outside is built in `lsOutside`: a shared 3.2 m bay / 3.4 m storey grid (ground floor 4.0 m of shopfronts), balcony slabs and rails instanced, cornices, bare plane trees, parked cars, varied blocks out to ±330 m.
- Spots: ls-work (desk, seat), ls-window, ls-kitchen, ls-sofa (seat), ls-bed, ls-bath. Time starts at 09:30 on 23 Feb (doy 54).

## Audiobook (v35)
- Ollie listens to ElevenReader audiobooks while in a place. A page can't show another site inside VR, and the artifact frame refuses iframes of other sites anyway (ElevenReader also has no API for a user's library), so the book plays in **its own Quest Browser tab in the same window**; the browser keeps that tab's audio going while Places is in VR. Places uses only Web Audio (no media elements), which doesn't take audio focus, so it never pauses the book: keep it that way.
- `DUCK_LV`, `sndDuck(k)`, `sndLevel()` (11): Full / Softer / Quiet / Faint (100/50/25/10 %) scale the master gain; remembered as `places-duck`. Anything that sets `SND.master` for "on" must use `sndLevel()`, not 0.9.
- UI: More sheet → Audiobook (an `<a target=_blank>` to `BOOK_URL`; `window.open` fails in the artifact frame) and level chips (`uiDuck`); the headset VR card has an Open ElevenReader link (`#vrBook`, shown with `body.xrok`) and a step; the panel has an Audiobook tab (levels, how to pause from the Quest menu, Exit VR). `tools/booktest.py PREFIX` checks all of it.
- Not verified on the device yet: that the book keeps playing once the WebXR session starts, and that the Quest menu's media controls drive it.
- The sound engine now copes with a place that has no `murmurPos` (no crowd) or `clinkSpots` (no clinks). Lisbon had neither, so its sound threw in `sndInit` and was silent from v1 to v34.

## Open items
- Frame rate on the Quest is unmeasured on the device (dynamic foveation and OE's quality guard adapt to it). Since v42 the panel's Settings tab shows it (Smoothness): ask Ollie for those numbers per place if black edges persist. WebXR works inside the claude.ai viewer on Ollie's Quest (v28 feedback was from there).
- Next round Ollie wants: overall detail/quality (later, once v28 is stable); Bangkok and Porto Cervo are drafts he isn't happy with.
- Each place now loads on its own (v23). The page is about 1.15 MB, and place files are 0.4–2 MB. An artifact page is capped at 16 MB but a file at 20 MB, so there is room for dozens of places.
- In the single-file build, Paris's `lifeUpdate` overrode the engine's for every place, so Paraty's birds never moved. With the split, Paraty gets its own back.

## Santorini notes (v37)
- A cave suite in Imerovigli, from Ollie's brief: just the cave (x ±2.44, z 0.35..4.35 inside, vault to 3.0 m, bed in an alcove in the back wall) and the terrace (x -4..4, z -5..0, floor y = 0) with an infinity pool (x 1.75..4, z -5..-1.75; only the front edge is an infinity edge, the right side meets a low wall). The sea is at y = -300. -Z looks along bearing 282 (WNW); `stGeo(kmN, kmE)` maps real offsets from Imerovigli to the scene.
- The view: Nea and Palea Kameni to the left (4–6 km), Therasia across the middle (6–7.5 km), Oia on the right (5.4 km). The 27 June sun sets between Therasia's north tip and Oia, about 18° right of forward. Firostefani and Fira are behind the left shoulder.
- Ground: `stH(x, z)`: Thera's inner cliff from the coast polygon (`ST_THERA_KM`) with the profile `ST_PROF` scaled by rim height (`ST_RIM`); the distance inland is warped by noise into headlands and coves beyond 60 m; `ST.dShift` puts y = 0 at the suite (shore 300 m out). Therasia uses the same profile; the Kamenis are noisy domes. Round the suite the ground is held below the terrace. The mesh is one polar grid centred on the suite (300 angles, rings from 1.2 m growing 3.2%), so detail on screen is even at every distance. `ST.hz` is the skyline table for the sun.
- Rock shader: Ollie's strata on the cliffs (two scales, stretched 3:1 along the layers since v43, so the tile's own diagonal smears lie down into the layering; up-facing ground gets a plain top-down projection), his volcanic rock within ~70 m, his lava on the Kamenis, dry soil only on gentle ground (normal.y > 0.9). Relief and colour noise are triplanar (v43; the old sheared 2D noise drew diagonal flutes and vertical stripes down the cliffs). The cliffs' straight gullies down the fall line are real geometry (`stH` warps the distance inland by (x, z) noise).
- Whitewash (v43): Ollie saw "stitched" lines along the parapets: the wash tile's long brush strokes, as relief, repeated every 1.9 m along the crest. Now its relief is k 0.2 (was 0.55), its albedo mix 0.3, and `ST_LUMPY` (simplex, 0.05, fading out by 22 m) gives the hand-plastered undulation.
- The village bands, scree and scrub use `Math.random()`, so they differ on every load (compare renders by their fixed parts). Loose rocks and scrub cards (`buildStScree`) break up the slope below the terrace.
- Neighbours: ~25 hand-placed cave houses (`stHouse`: barrel or flat roof, door decal, shuttered windows that light up at night, terraces with pools, loungers or tables) and a blue-domed chapel (`stChapel`) about 45° left and 20 m down. The bell sound comes from it. Further out, white boxes fill the village bands (`buildStVillages`: Imerovigli/Firostefani, Fira, Oia, Manolas on Therasia, the south rim); their window points light at dusk. Ollie's `thera` and `village` skyline tiles are in the data but unused: 3D terrain and boxes catch the real sunset light.
- The doors (v38) are arched glass leaves that follow the doorway (straight hinge side to the springing, quarter-circle head to the crown), opened outwards and folded flat against the façade; the cave's vault is too low beside the door for them to fold inside. Parapets and terrace walls are 0.42 thick with a flattened rounded top (`stRoundWallG`, top radius ≤ 0.13). Walls have a slight batter and a gentle hand-plastered wobble (none at the ends, so the caps fit), and `stContactAO` lays a soft dark gradient on the paving along their feet and the façade's (v40). Walls that meet are one path: `stRoundWallG` mitres its joins (widens the section by 1/cos of half the turn). Two walls that each stopped at the other's centre line left the outer corner missing, a U-notch between two rounded ends that read as paper-thin slabs on Ollie's phone (v39).
- Viewpoints: st-table (seat, eye 1.29, the breakfast table against the parapet at (-2.75, -4.32)), st-pool (behind the pool), st-lounger (seat, eye 1.06; the loungers are turned 24° to look over the pool's edge towards the sunset), st-cave (inside, looking back out through the door). The front parapet is 0.82 by the table and 0.64 by the loungers, low enough to see the sea from the seats.
- Time starts at 18:00 on 27 June (doy 178) at 0.0055 h/s and holds after 23:00. Lanterns light from el 4.5 (lightsEl 2); the pool's glow comes up after sunset (`ST.poolU.uPoolN`); the cave light (group 0, "Cave lights"), bedside lamps (group 3) and the lit recess (`ST.glowU`).
- Sound: cicadas, the breeze, the pool's overflow, distant gulls, a motor yacht far below, a chapel bell every few minutes. An outdoor bus (`STS.bus`) is low-passed and quieter inside the cave. The engine's murmur is silenced in `stSoundUpdate`.

