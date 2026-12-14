# Quest 3S · Riad to New York

**14 December 2026 · Diagnostic tools ready. Keep the timing trial off the live app.** The reported delay began while looking around the Riad and continued after moving to New York in the Claude-hosted version. No device frame log was available in this checkout. The actual deployed build, cause and hardware performance are unconfirmed.

## Check the existing visit first

Use `db_list` on the Places artifact identified in CLAUDE.md, collection `smooth`. Look for 14 December in the UK afternoon, around 14:50 UTC. Find `riad` and then `newyork` under the same session ID. Include earlier visits to each place with the same device, browser and refresh rate. Inspect `perf` only if a performance test already exists. No repeat headset session is needed to inspect these records.

For an offline comparison, pipe an array of documents or `{id,data}` wrappers to `python3 tools/rd/quest_visits.py --day 2026-12-14`. Keep raw exports private. Read median and low (p10) fps, late-frame percentages, worst interval, requested edge reduction, draw calls and triangles. Compare each place with itself. A simultaneous fall across both favours investigating common code, runtime or device load. An isolated NYC fall increases the priority of the city workload. Neither pattern establishes a cause.

A saved time can be minutes after arrival. V78 only saves after 20 completed one-second windows per place, with a working database connection. At a switch, its first new window can include loading. Its final old-place save may read the new place’s clock and settings. Short visits can be absent. There is no battery level, Battery Saver status, temperature, physical tracking latency or build ID in this record.

## What the tests established

[Baseline run](https://github.com/trimbaland/Places/actions/runs/49315167584) · [Raw measurements](route.json) · [Controller traces](timing.json) · [Trial run](https://github.com/trimbaland/Places/actions/runs/49411312517)

| Forward view at first seat, both eyes | Draw calls | Triangles |
| --- | ---: | ---: |
| Riad v77 | 192 | 428,620 |
| Riad v78 | 192 | 428,652 |
| New York v77 after Riad | 154 | 1,949,952 |
| New York v78 after Riad | 156 | 2,096,880 |
| New York v78 direct | 154 | 2,096,812 |

- The Riad adds 32 triangles, under 0.01%. New York adds 7.53%. The v78 city work could aggravate frame pressure in New York. It cannot explain the onset in the Riad by itself. V78 also adds a shared cloud colour calculation. No new camera code in that release.
- Across 13 turn and night frames, direct and switched New York differed by at most four draws and 496 triangles. The first entry frame differed by 54 calls and 64,332 triangles, with different incoming camera positions. After the turn series the switched run retained 11 more geometry objects and five more textures. One switch cannot establish a leak.
- Across all 115 baseline samples, no new program IDs appeared and no WebGL error was reported. On each tested turn the app camera rotation matched the injected orientation to the recorded precision. This cannot measure the time until an image reaches a display.
- Chromium SwiftShader ran Three r128 on a simulated stereo layer at 160 × 160 per eye, with fixed 72 Hz timestamps, standard quality, first seats, muted sound and no tracked hands. Each sequence has 3 entry frames, 8 turns, 7 room-capture frames and 5 night views. The test uses the default seat, pre-sunset time and night as controls. The original visit’s seat and lighting are unknown. Counts cover the final eye pass. No Quest CPU/GPU ms, tracking, network, thermal or comfort readings were inferred from software time.

## Two clocks can drive the same scene

`xrStart` awaits the session and then calls `renderer.setAnimationLoop(xrLoop)`. The vendored Three r128 implementation stops its page loop on session start. Calling the renderer’s setter afterwards also starts the page loop again. The page callback passes only a timestamp. V78 still advances `step`, replaces `XR.frame` and updates its timing history without a fresh head pose. When the browser suspends page callbacks this path is dormant.

The controlled replay interleaved 72 valid session callbacks with 72 page callbacks. V78 advanced the scene 144 times. The trial ran all 72 session updates and discarded all 72 page callbacks plus a separate stale-session case. These are synthetic counts. [WebXR rendering opportunities](https://www.w3.org/TR/webxr/) depend on the browser and device. The desktop simulation cannot say whether the Quest Browser delivered both during the incident. The [v75–v78 comparison](https://github.com/trimbaland/Places/compare/0b460eadc5c1a2f88c03fc3fcf562159030956ee...ef4f1291511f74dcbadc9948f166932491ed5b61) shows no change to the headset loop, the place switcher or the Riad modules.

**Review the guard first.** It returns before all scene and timing work for a missing frame or one from another session. No valid headset updates are dropped. For a later instrumented QA session, compare `window.__rdQuest.ignoredPage` at entry and exit. A zero delta rules out duplicate page work in that session. No additional telemetry leaves the app.

## Optional fix for review

The existing edge-quality controller waits for a sustained moving-average slowdown. Feeding v78 20 seconds at 72 Hz with every eighth interval doubled gives 64 fps and 12.5% late intervals. The original level stayed at 0.25. The candidate requested 0.50 after 1.00 s. At a steady 72 Hz, with an isolated hitch and with one double interval in 24, it left the original behaviour intact. The input sequence fixes the fps. Only the response is measured.

**Integrated browser trial.** In [both jobs](trial.json) we held back synthetic XR frames and waited for three consecutive real window animation ticks. The original advanced the scene three times without a fresh headset frame. The trial advanced it zero times. Across the full route, 47 session ticks produced 46 scene updates plus one loading frame in both versions. Original v78 also ran eight page-driven scene updates (five before leaving the Riad). The trial ran zero. Most page ticks during a swap only draw the loading card. Total window tick counts varied between runs. Do not convert this into a device fps gain.

The first timing trial found a non-empty record immediately after switching. [The instrumented rerun](https://github.com/trimbaland/Places/actions/runs/49410476562) showed a fresh 16 ms interval, no prior visit and a page timestamp, which exposed the second clock. The final trial rejected page ticks before changing any timing state, restored a null timing record and zero last timestamp at arrival, and queued the terrace seat. In both scenes, the integrated 1-in-8 cadence replay reached 0.50 at 1.181 s, including the partially filled first window. Both jobs found zero new program IDs during all 46 measured scene frames per job. Output timings and scene clock states need not coincide across runs. Compare within-run counts for the camera workload.

For a private build, copy [quest_pacing.js](../../tools/rd/quest_pacing.js) to `src/18_rd_quest_pacing.js` and add the single marked hook `if (window.__tryQuestPacing) rdQuestInstall(); // R1 trial` after `labInstall()` and before `swSnapshot()` in `src/15_main_staged_loading_loop.js`. Set the flag before boot only for the trial. Rebuild normally. Omit the flag and reload for the original behaviour. The test runner injects into a temporary page only.

- No new render passes, geometry, textures or shader variants. Constant-size counters and a few comparisons per frame. Two consecutive half-second windows with at least two late intervals and at least 7% late are required for the extra response. A late interval is over 1.5 times the target period. The 0.5 cap, sharpest-edges preference, original recovery and explicit performance-test controls remain in effect. It may soften the periphery and cannot fix a tracking, CPU or compositor stall.
- Each place starts with fresh counters. The previous visit uses the original logger and threshold before the old scene is released. A switch queues the arrival pose for an active frame. A strict unit stub rejected an expired pose read in the old path. The baseline browser simulation did not reproduce that error. Treat this as a precaution for arrival only.
- Run `node tools/rd/quest_pacing_test.js` and `python3 tools/rd/quest_visits_test.py` from the root. For the slower integration run, install Playwright 1.57 and Chromium, then run `bash tools/build.sh` and `python3 tools/rd/quest_trial.py --trial`. Repeat with `--baseline` to inspect page callbacks. Use `python3 tools/rd/quest_route.py riad` or substitute `newyork` for baseline. The test branch is based on v78 `ef4f129`. No merge, publish or production source changes.
