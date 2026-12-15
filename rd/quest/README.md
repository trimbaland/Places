# Quest 3S · Riad to New York

**15 December 2026 · The headset logs confirm a sustained slowdown.** The [v79 notes on main](https://github.com/trimbaland/Places/blob/b6ddef14225a5edb5c6e3432fe2707e363a2eee6/CLAUDE.md#headset-speed-v79) report these measurements from the Quest 3S session in the Claude viewer on 14 December. These figures come from the project's summary. The raw records stay private.

| Place | Median fps | Target fps | Worst frame |
| --- | ---: | ---: | ---: |
| Riad | 25 | 72 | 113 ms |
| New York | 16.5 | 72 | 277 ms |

99–100% of frames were late. The drop was already present in the Riad. Profiling points to main-thread WebGL overhead there and high GPU geometry cost in New York. The records cannot establish the effect of battery level, heat, or the precise change that preceded the slowdown.

**Use v79 as the next baseline. Keep the v78 pacing trial parked.** Main now renders each eye in turn, caches uniform arrays, adapts eye resolution and culls city cells. Its desktop call counts fell from 4,918 to 2,594 in the Riad and 4,670 to 2,942 in New York. Those reductions do not predict a headset frame rate. The extra page ticks below remain a hypothesis. Do not layer this branch's old timing or foveation hooks on top of v79.

### Compare saved visits without repeating an uncomfortable session

If present, check the existing `smooth` documents from the Places artifact against previous visits with the same browser, device and refresh rate. Use `ver` to distinguish releases when available. Inspect the p50 and p90 CPU and GPU times, resolution floor and events over 100 ms to distinguish sustained slowness from loading or room capture. Missing GPU timings mean the browser did not provide a sample. The reader also accepts `--place aurora` for a single destination.

- Run `python3 tools/rd/quest_visits.py --day 2026-12-14 < smooth.json` on a private JSON list of documents or `{id,data}` wrappers. Keep exports out of Git. Compare median and p10 fps, mean and p90 late-frame share, worst interval, reported edge level, calls and triangles. Look for a shared slowdown versus one confined to NYC.
- Each saved place needs at least 20 completed sampling windows and working database access. A missing record does not imply a smooth visit. Its timestamp is the save time. Loading can spill into the next measurement and the outgoing record can pick up the next place’s clock or settings. The older records omit the build ID. No version here measures battery, temperature or pose latency.

### Earlier v77 and v78 lab findings

| First seat facing forward, both eyes | v77 triangles | v78 triangles | v78 calls |
| --- | ---: | ---: | ---: |
| Riad | 428,620 | 428,652 | 192 |
| NYC after Riad | 1,949,952 | 2,096,880 | 156 |
| NYC direct | — | 2,096,812 | 154 |

NYC added 7.53% geometry. The Riad changed by less than 0.01%. Across 13 matched turns and night views, direct and switched NYC differed by at most four calls and 496 triangles after entry. No new shader IDs or WebGL errors in 115 baseline samples. See [method and limitations](METHOD.md).

**A reproducible risk in the shared loop.** In a three-tick Chromium control with no new simulated headset poses, v78 advanced the scene three times. The trial advanced it zero times. In the full run each version processed all 46 headset scene updates. The original also made eight extra page-driven updates and the trial made zero. The Quest may suspend the page clock entirely. These numbers demonstrate the code path, without establishing that it ran on the device. See the [paired run data](trial.json).

### Reproduce the archived trial on v78 only

[quest_pacing.js](../../tools/rd/quest_pacing.js) adds a check for an active headset frame. It also separates visit counters, queues a new seat for a valid pose and supplements the edge-quality controller. On a synthetic 72 Hz trace with every eighth interval doubled, the existing controller held 0.25 for 20 seconds. The trial requested 0.50 after 1 second. This changes peripheral detail. The trace fixes the fps, so the test measures the response only.

For private QA copy the file to `src/18_rd_quest_pacing.js`. After `labInstall()` and before `swSnapshot()` in `src/15_main_staged_loading_loop.js`, add `if (window.__tryQuestPacing) rdQuestInstall(); // R1 trial`. Set the flag before boot only for the test. Omit it and reload to revert. No production file was edited here. No extra GPU resources, render passes or network reporting.

Run `node tools/rd/quest_pacing_test.js` and `python3 tools/rd/quest_visits_test.py` for the quick checks. The [browser comparison](https://github.com/trimbaland/Places/actions/runs/49411312517) uses a temporary page.
