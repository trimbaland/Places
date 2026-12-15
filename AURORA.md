# SS Aurora · Places

Aurora is a fictional liner heading east from New York on 17 September 1936. Start on the teak boat deck facing the sunset. Turn to see the Meridian Room. The brass sunburst behind the bar echoes the sun framed in the open doors.

## For Claude

This lab branch includes main through v79 at `b6ddef1`. [Compare the location with that base](https://github.com/trimbaland/Places/compare/b6ddef14225a5edb5c6e3432fe2707e363a2eee6...lab-place-aurora). No publication or merge to main has been made.

1. Take `src/116_au_design.js`, `src/117_au_crossing.js`, `src/118_au_salon.js`, `src/119_au_life.js` and `thumbs/aurora.webp`. Keep the four module numbers in step with the manifest if another place takes the same range.
2. Apply the two additions in `build.py` for the sea collection and modules 116–119, the Aurora-only CSS at the end of the style block in `src/00_ui.html`, and the Aurora views in `tools/thumbs.py`. Preserve other places' entries. The tests, branch workflow and handover can stay in the lab.
3. Run `bash tools/build.sh`. Open `dist/bar-da-praia.html#aurora` and check the sea collection in the picker. The standard build supplies the location bundle and picker thumbnail. There is no new CDN, asset host, global render hook or audio download.
4. Use the normal multi-file Places build for integration. The stand-alone export is for phone and desktop review. It replaces the destination menu with eight picture buttons and hides VR entry. The full Places build keeps the native picker and hand controls.

## What to try

- In Walk, drag to turn and tap the floor to move. Tap the card on a table, switch the lights or enable sound and strike the brass bell beside the windows. The engine rumble continues indoors while the sea softens.
- Sit in the deckchair or the velvet chair. The 10- and 20-minute sunset sequences run through the afterglow to the first stars. The initial sunset stays still until you start a sequence or change the time.
- The horizon and deck are fixed. Only the ocean surface and distant ship move across the seascape. The water uses a single plane with three filtered samples, a broken reflection and a twin wake. No planar reflection pass. The local sky shader shares the engine's sun, clouds, moon and stars.
- Opening views are `au-deck`, `au-chair`, `au-wake`, `au-ship`, `au-bar`, `au-club`, `au-doors` and `au-port`. Use `?qa#aurora` for the engine harness. Example view call is `__qa.view({spot:'au-doors',rel:-16})`.

## Visual review after Claude’s feedback

The initial handover proved loading, navigation, the sunset sequence, and simulated XR arrival. I handed it over without a visual critique of the renders and with uneven coverage across viewpoints, times of day and seated angles. The [Places review checklist](PLACES_REVIEW.md) records the checks to apply on the next pass and for future locations.

| Area | Outstanding work |
| --- | --- |
| Boat deck | Judge the funnels, cowls, davits and lifeboats from each standing and seated angle. Give the superstructure, companionway, lines, life rings and deck lights enough prominence to establish the ship all around the viewer. Review the view over the rail and down the deck. |
| Rail and wake | Replace the glossy red read with varnished teak grain and worn edges. Make the wake read as white churn directly below the stern and as foam trails spreading out over hundreds of metres. |
| Night | Make the deck legible with lamp pools, portholes and saloon spill onto the planks. Correct the dark moon disc and give the moon a readable glitter path. Review the saloon’s existing dimming as part of a complete turn-down sequence. |
| Details and richness | Enrich brass, timber, saloon scale and sky while keeping the 1936 setting believable. Add a folded newspaper dated 17 September, a steward’s tray, cigarette case, menu, draped blanket, luggage label or daily-run board where they naturally belong. Inspect the bar flowers at arm’s length. |
| Deckchair | The dark teal strip at the bottom of the seat render needs inspection from the true eye height. Identify the object, adjust its geometry or placement, and recapture both seats before delivery. |
| Sound | Keep and review the existing engine, water, bell and distant whistle. Tie the whistle exchange to the passing liner, add wind in the rigging and water hiss below the deck, and place the steward’s bell and faint after-dark band in the saloon’s acoustics. Keep gulls for near-land scenes. |

These are pending design and visual checks for a future Aurora revision.

## Evidence

[Sea trials on v79](https://github.com/trimbaland/Places/actions/runs/49482022870) use Chromium and SwiftShader. Sixteen renders cover the eight viewpoints, portrait layout, daylight, sunset, night and a High comparison. The 15 Standard samples in that run returned 12–32 draws and 62,553–118,227 triangles per mono view. These are scene counts. The phone layout and headset runs use emulation. Physical Quest 3S and Galaxy S24 frame times, tracking latency and comfort remain unverified.

The [phone preview run](https://github.com/trimbaland/Places/actions/runs/49482927087) repeated the build and renders, then used a 412 × 860 touch viewport with networking disabled and no QA flag. All eight picture buttons landed at their matching anchors. A simulated tap on **From the bar** also checked the camera position. The optional plan, night setting, seat and three lighting groups passed.

| Native check | Result |
| --- | --- |
| Routes and seating | No blocked, unreachable or clipped routes. Both time sequences reached dusk. Deckchair eye height 1.20 m and standing return passed. |
| Layered sound and bell | No clipped or non-finite samples in the 3-second capture. Audio level checks only. |
| Surface spacing | The 2 mm scan dropped from 218 pairs in the earlier pass to one tiny flower-petal pair in the v79 run and zero on the repeat. The flower geometry varies between builds. |
| Simulated XR | 26 frames, zero new shader programs after warm-up. |
| [Simulated change of place](https://github.com/trimbaland/Places/actions/runs/49484755301) | Passed at 160 × 160 per eye. Riad → Aurora kept the same XR session. The loading veil cleared, both eye buffers contained visible pixels, and no page or console errors were reported. |

[Machine-readable results](rd/aurora/trials.json) include the per-view counts, checks, capture levels and file hash. Aurora’s native location code is identical in both runs. The phone export has its own **Views** menu and an optional deck plan under **More**. The native UI keeps the existing Places navigation.


## Reproduce from the branch

```sh
bash tools/build.sh
python3 -m pip install playwright==1.57.0 pillow
python3 -m playwright install chromium --only-shell
python3 tools/aurora/trials.py views
python3 tools/aurora/trials.py checks
python3 tools/aurora/boarding.py
```

The view trial writes the portable build, thumbnail and rendered views into `trial/`. Keep the output local. The checks trial tests the full build and then opens the same portable file with the network offline. The WebXR run uses the v79 fake headset, simulated frames and a simulated database. Treat the artificial frame cadence as test input. The original 960 × 540 run of `tools/fakexr.py riad aurora` hit its 18-minute runner limit without returning a result. The shorter check only tests switching, both eye buffers, and the loading veil. It does not cover resolution stepping or the extended logging exercise.
