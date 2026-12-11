# R1 — Device performance probe
**Claude v75: live since v69; reports now save themselves to Places' db (`perf/`), and headset visits log frame rate per place (`smooth/`, `src/18_lab_log.js`).**
**Status: Needs Ollie (lab Worker branch switch); browser/device gate outstanding.** Source and lifecycle tests committed, not production-ready. Base main 389a194 (latest when work began); no place edits.

## Install and API
- Copy src/18_rd_perf.js into the engine; build.py picks up 18_*.js automatically.
- One marked opt-in hook in src/15_main_staged_loading_loop.js, immediately before swSnapshot(): `if (typeof rdPerfInstall === 'function') rdPerfInstall();`. No UI files edited; wraps existing settings layout/press/draw and inserts phone More buttons only with ?rdperf=1.
- `rdPerfInstall()`, `window.__rdPerf.start()`, `cancel()`, `getReport()`, `showReport()`. `PERF_FEATURES.push({id,label,available,off,on})` for safe extra features; off may return a closure restoring exact previous state. Only register previously compiled uniform/skip-pass toggles. Never toggle light visibility.
- Fixed script: 5s warmup, 5s baseline, each available feature disabled individually, 5s per stage; restores previous setting before next. POM uniform; beams skip mesh/points; land reflection skips seaReflStep and zeros existing uLandK; shadow map render bypass preserves shader/light count and cached map; foveation 0/.25/.5 only on supported headset baseLayer. Bloom **skipped**: not active in XR; phone direct-output alternate shader variant not verified. Max 12 steps, ~66s plus up to 1s query drain (not measured elapsed). No WebGL2 timer extension => frame metrics only. Does not freeze head pose; phone mode and adaptive resolution are held. Cancels on substantial movement, new program ID, panel interaction, place swap, XR end, context loss or phone tab hide. Report <=25 lines; clipboard fallback on exit XR.

## Cost and evidence
No extra scene meshes, triangles, render passes, textures or shader code introduced by design; reuses existing panel canvas (extra report upload when dirty). Actual device/SwiftShader overhead, incremental programs, texture MB and load time **unmeasured**. Reports per-stage p50/p95 frame callback intervals, >15ms%, sampled GPU ms (every fourth measured frame; disjoint discarded), total calls/triangles across all render passes/both eyes, new program IDs, texture count and sum of boot stage times. GPU time not compositor time, and calls not per-eye. Device label, place, view coordinates, time, render size, quality and baseline foveation included. No screenshot evidence yet: local Chromium /usr/bin/chromium with requested SwiftShader flags returned null for WebGL2, private checkout not available locally. Screenshot harness writes actual phone and headset-density captures; no fabricated evidence. Mock tests passed in V8 (before final motion-guard change; rerun Node on checkout). 
## Test / acceptance
```sh
node tools/rd/perf_test.js
bash tools/build.sh
python3 tools/rd/perf_browser.py santorini
python3 tools/rd/perf_browser.py lyngen
python3 tools/rd/perf_browser.py eiffel
python3 tools/rd/perf_browser.py capri
python3 tools/xrsession.py santorini,lyngen,eiffel,capri
```
Node fixture is fast; full place boots are separate integration checks, may exceed 3min in total. Browser test is a short smoke run with simulated XR flag, no real session or foveation. Check zero new programs, settings restored, nonempty meaningful samples, UI hand interaction and report copy. Need real Quest runs at 72Hz and S24 portrait; baseline same view/time. Do not call R1 complete or integrate into main before acceptance. Risks: wrapper capture during swSnapshot/restore needs verification; GPU query availability varies; async reflection cadence can bias short steps; frame counts are total pass counts; report may need XR layout/clipboard correction. No synthetic timings used as device evidence.
## Ollie
Set only places-graphics-lab Worker's production branch to rd-2 in Cloudflare Settings > Builds, then deploy; preserve build/deploy configuration if still valid. Confirm deployed branch. Open https://places-graphics-lab.ojtrimble.workers.dev/?rdperf=1#santorini then More > Performance test (phone) or enter VR > Settings > Performance test > Run test. Remain still, copy report. Repeat Lyngen and Eiffel after integration smoke test is green. Do not change production worker.
