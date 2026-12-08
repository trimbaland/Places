# Claude graphics queue — rd-2
Current base: main 389a194. Archived experiments remain on graphics-lab-v1; never merge that branch. Specification: RD_BRIEF.md. Status is not authorization to merge or publish.

| Workstream | Status | Next step |
|---|---|---|
| R1 device probe | Needs Ollie | Switch lab Worker to rd-2 (<2 min); browser gate then device reports. See rd/R1/README.md. |
| R2 pre-flight | Parked | CLI + 8 synthetic candidate checks passed; 0/3 real regression scenes run (WebGL2 unavailable here). Claude run rd/R2/README.md acceptance commands; no Ollie test. |
| R3 real-world data | Parked | Offline baker/sampler passed synthetic tests (125.5 KB, 5 mm quantization); 0/5 real datasets acquired, network blocked. Use rd/R3/README.md. |
| R4 sound recipes | Parked | Scheduled after texture/data pipelines; no recipes yet. |
| R5 texture pipeline | Parked | Offline processor + adapter passed synthetic tests (1.88s); 10/10 keys verified, 0/10 actual processed here. Claude run ten-tile spec and visual gate in rd/R5/README.md. |
| R6 trees | Parked | Scheduled after R4; no prototype yet. |
| R7 Quest browser | Parked | Scheduled after R6; no device numbers yet. |
| R8 night bounce | Parked | Scheduled after R7; no prototype yet. |

## Previous research
- P0 Done: continuous Santorini cave AO since v67b, per current CLAUDE.md.
- P1 Done: constant roughness reduction since v67b; CLAUDE.md reports 22 of 29 maps collapsed, ~26 MB GPU memory and Lisbon render diff .01.
- P5 Done (pilot only): v68 Santorini paving with uniform Surface depth toggle; no mid-session compilation reported by Claude, Quest timing pending R1. Rollout not approved.
- P2 anti-tiling, P3/P4/P6 Eiffel material pilot, >4x filtering and asset deduplication: Parked pending R1 numbers. No need to revive the old branch.
