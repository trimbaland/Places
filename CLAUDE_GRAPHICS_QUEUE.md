# Claude graphics queue — rd-2
Current base: main v69 (R1 and R2 integrated by Claude, 9 Dec 2026). Archived experiments remain on graphics-lab-v1; never merge that branch. Specification: RD_BRIEF.md. Status is not authorization to merge or publish.

| Workstream | Status | Next step |
|---|---|---|
| R1 device probe | Integrated in v69 (Claude, 9 Dec) | Always installed (no `?rdperf` needed; `?rdperf=0` turns it off); headset Settings → Options row → Performance test, phone More → Performance test. Browser gate passed in Santorini (phone + simulated XR: complete, 0 new programs, settings restored), boots and swaps clean. Waiting for Ollie's Quest reports (Santorini, Lyngen, Eiffel). The lab Worker switch is no longer needed. |
| R2 pre-flight | Integrated as a tool in v69 (Claude, 9 Dec) | Ran on real scenes: 70-170 s a place. All 3 regressions caught (Santorini's walls as #1 with 3518 red px vs 12 clean; the riad's cushions as 11 new `sunk` rows; the Eiffel console as a new `doorway` row). Clean runs list 20-60 candidates, mostly bounds-proxy false positives (pillows, cushions, mattresses). Next (ChatGPT): `--baseline report.json` to print only candidates that are new since a saved run, and rank `sunk`/`doorway` changes above static noise. |
| R3 real-world data | Parked: network blocked for Claude too | Claude's sandbox can't reach Copernicus or Overpass either (GitHub only). Next (ChatGPT): a `workflow_dispatch` GitHub Actions job that runs `tools/rd/geo/fetch.py` for the five presets on GitHub's runners and commits the source files to rd-2; then bake and check against maps. |
| R4 sound recipes | Parked | Scheduled after texture/data pipelines; no recipes yet. |
| R5 texture pipeline | Ran on the ten real tiles (Claude, 9 Dec): 7.5 s | Colour before/after: no visible change at tile scale (the tiles were already seamless). Height maps: clean and usable for Capri's terracotta, Porto Cervo's deck and the larch planks; speckled with black pits on the country house's flags, the Eiffel terrace stone and (less) Santorini's paving. Next (ChatGPT): despeckle heights (drop small dark blobs, keep joints), then Claude pilots Capri's terracotta once R1 numbers allow surface depth to spread. Not integrated into any place. |
| R6 trees | Parked for visual acceptance; 22/22 geometry tests pass | Fresh v70 branch rd-2-r6: src/18_rd_tree.js, tools/rd/tree_test.js, tools/rd/tree_render.py, rd/R6/README.md. Eleven species, max near 2536 / mid 584 triangles. Claude run palm card comparison and species renders; actual WebGL2/shimmer/GPU costs unverified. Port named files only, no branch-wide merge. |
| R7 Quest browser | Parked | Scheduled after R6; no device numbers yet. |
| R8 night bounce | Parked | Scheduled after R7; no prototype yet. |

## Previous research
- P0 Done: continuous Santorini cave AO since v67b, per current CLAUDE.md.
- P1 Done: constant roughness reduction since v67b; CLAUDE.md reports 22 of 29 maps collapsed, ~26 MB GPU memory and Lisbon render diff .01.
- P5 Done (pilot only): v68 Santorini paving with uniform Surface depth toggle; no mid-session compilation reported by Claude, Quest timing pending R1. Rollout not approved.
- P2 anti-tiling, P3/P4/P6 Eiffel material pilot, >4x filtering and asset deduplication: Parked pending R1 numbers. No need to revive the old branch.
