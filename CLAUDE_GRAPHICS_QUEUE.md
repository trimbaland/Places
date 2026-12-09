# Claude graphics queue — rd-2
Current base: main v69 (R1 and R2 integrated by Claude, 9 Dec 2026). Archived experiments remain on graphics-lab-v1; never merge that branch. Specification: RD_BRIEF.md. Status is not authorization to merge or publish.

| Workstream | Status | Next step |
|---|---|---|
| R1 device probe | Integrated in v69 (Claude, 9 Dec) | Always installed (no `?rdperf` needed; `?rdperf=0` turns it off); headset Settings → Options row → Performance test, phone More → Performance test. Browser gate passed in Santorini (phone + simulated XR: complete, 0 new programs, settings restored), boots and swaps clean. Waiting for Ollie's Quest reports (Santorini, Lyngen, Eiffel). The lab Worker switch is no longer needed. |
| R2 pre-flight | Integrated v69; baseline follow-up implemented, acceptance pending | Claude caught all 3 historical regressions in 70–170 s/place. `--baseline report.json` now reports new/worsened only, ranks sunk/doorway above noise, saves allIssues; synthetic diff tests passed. Next (Claude): repeat three clean/regression pairs with saved baseline, check warning count and crops. See rd/R2/README.md. |
| R3 real-world data | Acquisition running; 0/5 coverage verified | GitHub Actions run 48203450544 on rd-2 started; fetch five presets and commit sources on rd-2 only. Next: verify batch/acquisition manifests, resolve missing DEM coverage, bearings and datum, bake and compare known landmarks/heights. See rd/R3/README.md. |
| R4 sound recipes | Needs Ollie (batch 1, 15 variants); partial workstream | Six families bell/surf/rain/fire/footsteps/car; deterministic PCM/node tests passed. Open rd/R4/audition-offline.html in Chrome; rate one or two variants per short session, export ratings. Real Web Audio/CPU and listening gate pending; remaining moped/jet, species, wind/crowd/cutlery, room IRs and occlusion not started. See rd/R4/README.md. |
| R5 texture pipeline | Despeckle implemented; real rerun pending | Claude processed 10 tiles in 7.5 s; Capri terracotta, Porto Cervo deck and larch usable. New periodic component cleanup removes compact masonry pits, retains elongated joints; 256/512/1024 synthetic tests passed. Next (Claude): rerun ten tiles, inspect flags/Eiffel/Santorini; keep per-tile opt-out if detail lost. Capri pilot waits for R1. See rd/R5/README.md. |
| R6 trees | Parked | Scheduled after R4; no prototype yet. |
| R7 Quest browser | Parked | Scheduled after R6; no device numbers yet. |
| R8 night bounce | Parked | Scheduled after R7; no prototype yet. |

## Previous research
- P0 Done: continuous Santorini cave AO since v67b, per current CLAUDE.md.
- P1 Done: constant roughness reduction since v67b; CLAUDE.md reports 22 of 29 maps collapsed, ~26 MB GPU memory and Lisbon render diff .01.
- P5 Done (pilot only): v68 Santorini paving with uniform Surface depth toggle; no mid-session compilation reported by Claude, Quest timing pending R1. Rollout not approved.
- P2 anti-tiling, P3/P4/P6 Eiffel material pilot, >4x filtering and asset deduplication: Parked pending R1 numbers. No need to revive the old branch.
