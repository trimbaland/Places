# Claude graphics queue — rd-2
Current base: main af833ac for R7 (branch rd-2-r7); R6 separate v70 branch; rd-2 holds prior R&D and raw acquisition cache. Port named files only, never merge stale branches or raw source cache.

| Workstream | Status | Next step |
|---|---|---|
| R1 device probe | Integrated in v69 (Claude, 9 Dec) | Always installed (no `?rdperf` needed; `?rdperf=0` turns it off); headset Settings → Options row → Performance test, phone More → Performance test. Browser gate passed in Santorini (phone + simulated XR: complete, 0 new programs, settings restored), boots and swaps clean. Waiting for Ollie's Quest reports (Santorini, Lyngen, Eiffel). The lab Worker switch is no longer needed. |
| R2 pre-flight | Integrated v69; baseline follow-up implemented, acceptance pending | Claude caught all 3 historical regressions in 70–170 s/place. `--baseline report.json` now reports new/worsened only, ranks sunk/doorway above noise, saves allIssues; synthetic diff tests passed. Next (Claude): repeat three clean/regression pairs with saved baseline, check warning count and crops. See rd/R2/README.md. |
| R3 real-world data | 3/5 previously acquired; retry failed | Paris, Capri, Lyngen complete manifests; Santorini/Porto Cervo DEM acquired, OSM failed 502/504. Run 48203450544 attempt 2 completed failure; inspect logs/manifests before another retry. Next: check manifests and bake; resolve Capri bearing/datum; independent map checks. Keep raw source cache off production main. |
| R4 sound recipes | Needs Ollie; 32 variants + five room IRs and occlusion | Numeric tests passed; room/occlusion audition added. Next: real playback, device CPU and >=4/5 ratings; Claude owns placement. See rd/R4/README.md. |
| R5 texture pipeline | Despeckle implemented; real rerun pending | Claude processed 10 tiles in 7.5 s; Capri terracotta, Porto Cervo deck and larch usable. New periodic component cleanup removes compact masonry pits, retains elongated joints; 256/512/1024 synthetic tests passed. Next (Claude): rerun ten tiles, inspect flags/Eiffel/Santorini; keep per-tile opt-out if detail lost. Capri pilot waits for R1. See rd/R5/README.md. |
| R6 trees | Parked for visual acceptance; 22/22 geometry tests pass | Fresh v70 branch rd-2-r6: src/18_rd_tree.js, tools/rd/tree_test.js, tools/rd/tree_render.py, rd/R6/README.md. Eleven species, max near 2536 / mid 584 triangles. Claude run palm card comparison and species renders; actual WebGL2/shimmer/GPU costs unverified. Port named files only, no branch-wide merge. |
| R7 Quest browser | Needs Ollie; 0/2 device tests | Fresh main branch rd-2-r7: rd/R7/multiview.html and quad-panel.html, README, tools/rd/r7_smoke.js. Fallback smoke passed. Claude host privately over HTTPS; Ollie run two tests and copy reports; no live deployment or engine changes. |
| R8 night bounce | Parked | Scheduled after R7; no prototype yet. |

## Previous research
- P0 Done: continuous Santorini cave AO since v67b, per current CLAUDE.md.
- P1 Done: constant roughness reduction since v67b; CLAUDE.md reports 22 of 29 maps collapsed, ~26 MB GPU memory and Lisbon render diff .01.
- P5 Done (pilot only): v68 Santorini paving with uniform Surface depth toggle; no mid-session compilation reported by Claude, Quest timing pending R1. Rollout not approved.
- P2 anti-tiling, P3/P4/P6 Eiffel material pilot, >4x filtering and asset deduplication: Parked pending R1 numbers. No need to revive the old branch.
