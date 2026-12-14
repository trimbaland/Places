# Quest 3S · Riad to New York

**14 December 2026 · Ready for log review. Hold the patch for device validation.** The delay began in the Riad before the switch. The exact build served by Claude, device performance and cause are unconfirmed. Nothing here has been deployed.

### Check the existing session first

Use `db_list` on the Places artifact in CLAUDE.md, collection `smooth`. Find `riad` followed by `newyork` with the same session ID on 14 December, around 14:50 UTC. Compare with earlier visits at the same refresh rate and browser version. No new headset session is needed for this check.

- Run `python3 tools/rd/quest_visits.py --day 2026-12-14 < smooth.json` on a private JSON list of documents or `{id,data}` wrappers. Keep exports out of Git. Compare median and p10 fps, mean and p90 late-frame share, worst interval, reported edge level, calls and triangles. Look for a shared slowdown versus one confined to NYC.
- Each saved place needs at least 20 completed sampling windows and working database access. A missing record does not imply a smooth visit. Its timestamp is the save time. Loading can spill into the next measurement and the outgoing record can pick up the next place’s clock or settings. The log omits battery, temperature, pose latency and build ID.

### Findings

| First seat facing forward, both eyes | v77 triangles | v78 triangles | v78 calls |
| --- | ---: | ---: | ---: |
| Riad | 428,620 | 428,652 | 192 |
| NYC after Riad | 1,949,952 | 2,096,880 | 156 |
| NYC direct | — | 2,096,812 | 154 |

NYC added 7.53% geometry. The Riad changed by less than 0.01%. Across 13 matched turns and night views, direct and switched NYC differed by at most four calls and 496 triangles after entry. No new shader IDs or WebGL errors in 115 baseline samples. See [method and limitations](METHOD.md).

**A reproducible risk in the shared loop.** In a three-tick Chromium control with no new simulated headset poses, v78 advanced the scene three times. The trial advanced it zero times. In the full run each version processed all 46 headset scene updates. The original also made eight extra page-driven updates and the trial made zero. The Quest may suspend the page clock entirely. These numbers demonstrate the code path, without establishing that it ran on the device. See the [paired run data](trial.json).

### Review the trial

[quest_pacing.js](../../tools/rd/quest_pacing.js) adds a check for an active headset frame. It also separates visit counters, queues a new seat for a valid pose and supplements the edge-quality controller. On a synthetic 72 Hz trace with every eighth interval doubled, the existing controller held 0.25 for 20 seconds. The trial requested 0.50 after 1 second. This changes peripheral detail. The trace fixes the fps, so the test measures the response only.

For private QA copy the file to `src/18_rd_quest_pacing.js`. After `labInstall()` and before `swSnapshot()` in `src/15_main_staged_loading_loop.js`, add `if (window.__tryQuestPacing) rdQuestInstall(); // R1 trial`. Set the flag before boot only for the test. Omit it and reload to revert. No production file was edited here. No extra GPU resources, render passes or network reporting.

Run `node tools/rd/quest_pacing_test.js` and `python3 tools/rd/quest_visits_test.py` for the quick checks. The [browser comparison](https://github.com/trimbaland/Places/actions/runs/49411312517) uses a temporary page.
