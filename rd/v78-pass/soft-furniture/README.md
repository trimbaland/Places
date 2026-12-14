# Cushions · Exeter and the Eiffel suite

**Ready for visual review. Keep the existing assets in the app.** At Exeter the top corners look softer, though the welt is conspicuous against the headboard. In Paris the sofa cushions gain a rounded edge but still look evenly inflated. Inspect the gaps between the back cushions and the seat edges before porting anything.

## Comparison

The first attempt installed its hooks before the place scripts loaded. The repaired runner loads the selected place first and wraps only its available functions. In the first working [comparison](https://github.com/trimbaland/Places/actions/runs/49306515885) the Exeter pillows changed in all four views and the Eiffel sofa was out of frame in all four. The model changed by 2,800 triangles but there were zero changed pixels. Do not use those Eiffel pictures for judging the sofa.

The [new run](https://github.com/trimbaland/Places/actions/runs/49310340336) aims the Eiffel camera at the sofa. Both rooms now show a change in all four views. Across eight comparisons the original frames restore exactly, draw counts stay fixed and no programs compile during timing. The percentages below count pixels with a change above three levels in any colour channel.

| Room | Pieces | Extra triangles | Duplicate batch bytes in QA | Pixels changed |
| --- | ---: | ---: | ---: | ---: |
| [Exeter](../evidence/soft-furniture-facing/soft-furniture-exeter/manifest.json) | 4 | 704 | 126,016 | 1.33–2.81% |
| [Eiffel](../evidence/soft-furniture-facing/soft-furniture-eiffel/manifest.json) | 7 | 2,800 | 596,792 | 7.18–15.50% |

Inspect the daytime [Exeter original](../evidence/soft-furniture-facing/soft-furniture-exeter/day-960x720-original.webp) and [trial](../evidence/soft-furniture-facing/soft-furniture-exeter/day-960x720-soft.webp), then the [Eiffel original](../evidence/soft-furniture-facing/soft-furniture-eiffel/day-960x720-original.webp) and [trial](../evidence/soft-furniture-facing/soft-furniture-eiffel/day-960x720-soft.webp). Room capture is held fixed. Measure upload memory and frame time on the device before rollout.

## Reproduce

- `node tools/rd/v78_soft_furniture_test.js` checks five sizes, determinism, winding, degenerate triangles, attribute bounds and a 900-triangle cap.
- After `bash tools/build.sh`, use `python3 tools/rd/v78_soft_furniture_ab.py exeter` or substitute `eiffel`. The private QA document selects the original room or a fixed view towards the sofa at sunset −180 and +100 minutes, phone and headset densities. Exeter stand-ins are hidden. Each pair must have visible changes, equal calls, restored mean absolute error at most 0.25/255 and zero new timed programs.
- `rdSoftCushion(THREE,w,h,t,{kind,seed,segments:32,piping:true})` in `tools/rd/v78_soft_furniture.js` returns body and seam geometry, width X, height Y, thickness Z, in metres. Four rings on each side share the perimeter. The 2.5 mm welt is included in 832 triangles per piece and the same material batch.
- `rdSoftHook()` is a QA adapter for `roPillowG` and `geRollSofa`. Call `stopHooks()` after building, use `set(on)` for the comparison, `register(PERF_FEATURES,available)` for the optional probe and `dispose()` outside XR. Original material, transforms and random offsets are preserved. Prewarm both geometry uploads for any device test.

Check side seams, the book, throw contacts and fabric mapping close up. No approval for a production change, no XR measurement, and no claim about full cloth simulation.
