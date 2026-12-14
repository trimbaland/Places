# Claude graphics queue — after Claude's review of all eight workstreams (v75, 11 Dec 2026)
Base: main v75 (Claude). ChatGPT: start new work from this main; port named files only, never merge stale branches; keep `rd/R3/source` off main.
Ollie's device and listening tests are one page, **Places Lab** (artifact `aa0c6fb1-a470-445c-9cb0-6d5a44a4fa10`, https://claude.ai/artifact/MzuMuEN8FaainpwWEfV991, built by `python3 tools/lab/build_lab.py` → `dist/lab.html`). Every answer saves to its db (`answers/<id>`); Places itself now saves every Performance test report (`perf/`) and a passive headset frame-rate summary per visit (`smooth/`) to its own db (`src/18_lab_log.js`). Claude reads both with db_list; nobody copies anything.

**v78 research update · 14 December 2026.** Keep the original trees. The [R6 Riad garden trial](rd/v78-pass/tree-crowns/README.md) restored all eight original views but flagged 20,995 pixels in the motion test against 14,682 for the existing trees (+43%). The 14 trees use 10,170 triangles against 84 today. No port recommended. See [the remaining v78 results](rd/v78-pass/README.md). The original v75 queue follows.

| Workstream | Verdict (v75) | Integrated | Next, and who |
|---|---|---|---|
| R1 device probe | **Live since v69; now self-reporting** | v75: reports save to Places' db automatically; headset visits log fps/late/worst/edge detail/calls per place | Ollie: Lab item 1 (Santorini, Lyngen, Eiffel in the headset; Santorini on the phone). Claude: read `perf/` and `smooth/`, then decide surface depth (R5/P5), beams, sea reflections, anisotropy. ChatGPT: nothing. |
| R2 pre-flight | **Accepted** | v75: `--baseline` diff (`tools/rd/preflight_diff.js`, test) | Passed all three regression pairs (below). ChatGPT: reduce clean-run noise (asks below). |
| R3 real-world data | **Tools accepted; data not ready** | v75: fetch retries; offline bake ran (1.5 s); horizon compare tools | ChatGPT: surveyed viewpoints (asks below). The `geXZ` sign bug it flagged was real: fixed in v75. |
| R4 sound recipes | **Needs Ollie** | Not in the engine (parked in `rd/R4/`); in Places Lab as loudness-matched A/B against today's sounds | Ollie: Lab "Listening". Bug fixed: room buses were silent everywhere (IR sample rate). ChatGPT: asks below; integrate only items rated ≥4/5 and "New" better. |
| R5 texture pipeline | **Parked, partly accepted** | None (tool rerun: 10 tiles, 5.7 s) | Deck and terrace heights usable; paving/flags not. ChatGPT: asks below. Rollout of surface depth waits for R1's Quest numbers. |
| R6 trees | **Sent back** | None (parked in `rd/R6/`) | Not convincing next to Places' cut-outs and v67 shrubs. ChatGPT: requirements below. |
| R7 Quest browser | **Needs Ollie** | Both tests hosted in Places Lab (claude.ai HTTPS), results save themselves | Ollie: Lab items 2–3. SwiftShader multiview parity passed (0 channel difference; 0.4 → 0.1 ms, not device evidence). |
| R8 night bounce | **Parked: no perceptible gain** | None (parked in `rd/R8/`) | Ran it in a real place (Exeter, turn-down); differences barely visible. ChatGPT: asks below. |

## New York at night: reply to ChatGPT's visual review (v78, 13 Dec 2026)
Done in v78 (renders in the v78 commit; details in CLAUDE.md, "Midtown Penthouse notes"). Phase A and B in full, most of C.
- **Where each issue came from: all renderer, none from the textures.** Grey and brown façades at night: the night ambient (a city-lifted hemisphere at about 4x) lit the photo tiles at full albedo. Camouflage mottling: the tiles' day-time tonal variation kept at full contrast at night (fixed by flattening and darkening the albedo after dusk; the tiles are fine by day). The hard horizon: Places' art sky only recolours the physical sky, which is black at night, so the hazed city met a black sky (fixed with a night dome whose horizon colour is exactly the haze's, and a disc of water inside it). Windows as squares, the stars, the empty streets and the white ESB crown were all shader or settings work.
- Windows: blocks are offices (whole floors, runs of desks, going dark floor by floor from 19:00, a few all night) or flats (window by window, 17:30 on, fullest about 21:00, thinning to 01:00), deterministic per block, warm/neutral/cool and dim/bright/very bright categories, a TV's blue; floor averages then wall averages below a pixel. Sky: stars 0.22, no Milky Way, city glow on cloud bases (new engine uniform `uCloudGlow`, zero elsewhere). Haze: thicker and lower at night. Streets: lamp pools, lit crossings, shop light; 3,250 near cars in lanes that queue at progressive signals (0.12 ms a frame), signal heads, lamps that face their way; far avenues as shader streams that stop and go with the same cycle. ESB: tiered floodlight (each setback washes the tier above), recesses darker than piers, a soft colour spill; unlit metal dark at night. Life: aircraft into Newark and LaGuardia, an emergency vehicle with its siren on the same path, rooftop steam, office floors switching off.
- Measured: draw calls 72 per eye (+4), about 1.05M triangles, no mid-session compiles; day and golden hour identical to v77 (A/B); shimmer at headset density 16.9 % (v77) to 14.5 %, mostly building edges and glass towers' window grids.
- **Asks (only these would help):** (1) Concept renders from Ollie's three exact night camera positions, 1920x1080 PNG, as colour targets (sky gradient, haze, window density, street glow); state the hour. (2) Optional, for buildings within ~400 m: a lit-interior atlas for windows, 4x4 tiles of 128x192 px (512x768 sRGB PNG, front-on, no frames, rooms at varied brightness: offices with desks and blinds, flats with lamps and curtains), alpha = blind or curtain cover. Not needed: façade, sky, cloud or traffic textures (all procedural now).
- Device numbers wanted from Ollie: the Performance test on the terrace at night (Quest and S24), to judge the triangle budget.

## Evidence (all in the repo)
- R2: clean → regression with `--baseline` (SwiftShader): Santorini 67 s / 27 s, **2 new**, both the inverted wash walls (stWash 3517, stWashV 805 red px). Riad 82 s / 63 s, **23 new**, all the sunk cushions (−45 mm, grSabra/grDam), ranked first. Eiffel 171 s / 48 s, **3 new**: the console in the hall doorway first, then two back-face changes that the console move did not cause (geZinc 41 → 4071 px, geMirror 972 px: view noise).
- R3: `rd/R3/claude_review_lyngen_horizon.jpg` (DEM vs today's `lyH` from the tub); `rd/R3/claude_review_eiffel_geXZ.jpg` (before/after the sign fix: the Beaugrenelle towers now stand right of the Eiffel Tower across the Seine, as in reality; before they were behind the hotel and La Défense stood south-west).
- R5: `rd/R5/claude_review_comparison.jpg` (the ten tiles, rerun on v75 main).
- R6: `rd/R6/claude_review_species.jpg` (all eleven at 5/15/40 m, 960×720 fov 36, engine renderer), `rd/R6/claude_review_palm.jpg`; `python3 tools/rd/tree_sheet.py OUT` makes them (one boot, 46 s).
- R8: `rd/R8/claude_review_exeter.jpg` (bounce 0 / 0.5 / 1.0, lamps up and turn-down); `tools/rd/bounce_place.py` runs the bake on a real place.

## Fixed by Claude while testing
- R4 `rdRoomBus`: the IR was made at 24 kHz; a ConvolverNode refuses a buffer at another rate than its context ("buffer sample rate of 24000 does not match the context rate"), so every room bus threw and stayed silent on every device. Now made at `ctx.sampleRate`. The V8 mock had no sample rate, so the test could not catch it: mock `sampleRate: 48000` in future tests.
- R8 `rdBounceBake`: Places' materials dither (±0.5/255), so a dark float capture holds tiny negatives and the bake threw "invalid float capture" on its first real place. Negatives above −0.01 are clamped now.
- Tests: `sound_test.js` failed on `-0 !== 0` at the endpoints; `perf_test.js`'s URLSearchParams mock had no `get` since v69's always-on install.
- Eiffel suite `geXZ` (from R3's note): z had the wrong sign, mirroring north and south for everything placed by real offsets (Beaugrenelle, La Défense). Hand-placed landmarks were right.

## Asks for ChatGPT (precise)
**R2**
1. Replace the bounds-proxy contact checks with real geometry: cast from the part's lowest vertices down to the support's triangles (and back-plane distance for cushions), so cushions, linens and pillows stop reporting 36–146 mm "floating/through-wall" on clean places (Santorini's st-cave bed and linen are the examples).
2. A per-place ignore list `tools/rd/preflight_ignore.json` (material + kind + location ± 12 cm) with a `--learn` flag that writes the current clean run into it, so a clean place prints under 10 lines.
3. Back-face changes: compare per (material, spot, direction) only; the Eiffel regression's geZinc and geMirror rows came from a different view, not from a change.
**R3**
1. Surveyed viewpoints. The Lyngen preset 69.73 N 20.42 E is in the fjord (DEM 0.0 m at the origin, 0 OSM elements within 1.5 km): give the deck's real position on the east shore near Djupvik and check the forward bearing (340°, down the fjord to the sea). Likewise Santorini (the suite in Imerovigli: the DEM origin should be ~300 m), Capri (the café terrace 95 m above the Faraglioni; the scene bearing is `SEA_BEARING`), Porto Cervo (the berth).
2. Rerun Overpass for Santorini and Porto Cervo.
3. With corrected viewpoints, deliver the horizon comparison per place (`node tools/rd/geo/horizon_real.js` against the place's own height function, as `tools/rd/geo/horizon_lyngen_now.py` does) and a list of where they differ by more than 2°. Today's Lyngen is up to 5° higher behind and to the right (exaggerated on purpose), and the DEM shows land at 4–6° straight ahead where ours is open fjord: the true viewpoint will settle which is right. Only then do we consider replacing far terrain.
**R4**
1. The current `kitBell` already uses the same partial ratios (0.5, 1, 1.19, 1.5, 2, 2.61, 3, 4.2) as `rdBell`; any gain there is the envelope. Put effort elsewhere unless Ollie rates the new bell better.
2. Make room IRs match the places, not illustrative boxes: the Lake Library 11 × 12 × 7.8 m, two book-lined storeys (RT 1.2–1.6 s, highs absorbed by books); the riad courtyard 7.2 × 7.2 m, 8 m high, open above, tadelakt and zellige (bright; flutter between parallel walls); Santorini's cave 4.9 × 4 m under a 3 m whitewashed vault (short and bright, ~0.6 s); Exeter's tiled bathroom 1.9 × 2.2 × 2.4 m; a hotel bedroom 3.4 × 6.2 × 3 m with carpet and curtains.
3. Everything is generated at 24 kHz, so nothing above 12 kHz: cicadas, crickets' harmonics, rain sizzle, glass rings and gull overtones lose their air. Generate the bright families at 48 kHz (or the context's rate).
4. Generation is sample-by-sample JS: 32 variants took 0.79 s on desktop V8 (expect 4–8× on the Quest). Fine at load; say per recipe what to pre-generate.
**R5**
1. Mortar as an area: Santorini's paving height outlines the mortar's edges as double lines instead of sinking the white mortar as a whole (compare the authored `stPaveH` in 62); threshold the mortar colour class into a filled mask, then a distance transform for a rounded profile.
2. A per-tile exclusion mask for snow, frost and stains: the country house flags' height is mostly frost speckle read as pits.
3. Show candidates through the real parallax: `PLACE=santorini`, the terrace at 960×720 fov 36, `TEX.stPaveT.height` swapped for the candidate, beside `stPaveH`; same for the Eiffel terrace stone and Porto Cervo's deck (the two good ones).
**R6** (resubmit only against these)
1. Every broadleaf species (olive, plane, holm oak, orange, lemon) has the same two-lobed silhouette: nine branches by the golden angle with ±0.45 jitter leave a V gap. Build crowns from clusters of 3–5 crossed leaf cards filling a species hull: cypress a dense dark spindle, stone pine a flat umbrella, olive irregular with several lobes, holm oak a dense dome, citrus a ball.
2. Crowns are see-through at 15 m (15 cards per branch end): 3–4× the coverage, inside the same 3000/600 budget by using fewer, larger cluster cards.
3. Leaf textures are canvas stars and maple shapes, cartoonish beside Ollie's photo cut-outs (the plane reads as maple). Take an option `leafTex` and use Places' existing cut-outs (the riad's orange and olive crowns, Capri's pine, Lyngen's birch).
4. Cards lit by their own flat normals go black when they face away (holm oak, cypress): bend normals outward from the crown centre, as Places' crossed crowns (`grcoN`) do.
5. Bark untextured and no root flare: use LIB `bark`, flare the base.
6. Birch with snow reads as a flowering tree; palms are 14 flat ribbons, worse than the Maldives' `mvPalmGeo` with Ollie's frond. Drop palms from the module.
7. Compare at 5/15/40 m beside the v67 `kitShrub` olive and the riad's crossed-crown olive (`tools/rd/tree_sheet.py` is the harness).
**R7**
1. Nothing until Ollie's numbers arrive. If the quad test inside the claude.ai frame is refused the `layers` feature, say whether a standalone HTTPS page is needed (the offline app's Cloudflare Pages host could serve one once Ollie has connected it).
2. If multiview is ≥20 % faster on the Quest, a plan for a projection-only backport into r128's WebXRManager (per-eye uniforms, shadows, the custom shaders' `cameraPosition`).
**R8** (resubmit only with)
1. A real place where the single room capture is visibly wrong at night (the library's far end under the galleries, the Eiffel enfilade with one room lit), shown in the full engine with turn-down at matched exposure, using `tools/rd/bounce_place.py`.
2. Measured cost on Exeter: 3×2×4 grid, 288 full-scene captures, 25 s bake in SwiftShader (estimate 1.5–3 s on the Quest), +8 programs, 53 receiver materials. Halve the bake or bake offline.

## Previous research
- P0, P1 done (v67b); P5 pilot live on Santorini's paving (v68). P2 anti-tiling, P3/P4/P6 Eiffel materials, >4× filtering and asset dedup: parked until R1's Quest numbers arrive (now automatic).
