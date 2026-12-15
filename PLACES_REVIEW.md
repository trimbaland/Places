# Review checklist for Places locations

## Before building

- Read [What Ollie wants in every place](CLAUDE.md#what-ollie-wants-in-every-place-his-general-feedback-6-dec-2026-read-before-building-or-revisiting-any-place), including **Mistakes that keep coming back**, and [General feedback pass (v67)](CLAUDE.md#general-feedback-pass-v67). Use them as checklists for the design and review. Use the Eiffel suite and Lagoon Villa as references for detail and finish.
- Plan what surrounds the viewer at each stop, what they see when looking down, how the place feels after dark, and what they can discover by lingering. Give each place a few specific signs of use and a soundscape rooted in its setting. Aim for believable proportions, with richer materials, lighting and atmosphere for the headset.

## Before handing over

- [ ] Turn through 360° and look down at every viewpoint. Check what is behind and beside the viewer, below railings and outside windows. Check routes between stops for empty stretches and awkward joins.
- [ ] Render every seat at its actual eye height. Review the full frame, especially its lower edge and nearby chair parts, tables and props. Run `tools/seatprobe.py` with the place ID and inspect the renders for geometry intruding into the view.
- [ ] Inspect materials at arm’s length. Use a narrow rendered view around 36° FOV at roughly 20 pixels per degree as a headset-density check. Look at grain, sheen, edge wear, fabric pile and reflections. Build close-up plants and bouquets with 3D stems, leaves and petals.
- [ ] Give night its own lighting pass. Check whether paths, objects and faces of materials read by local pools of light. Check moon and water highlights where applicable. Test warm turn-down in interiors, including the transition from dusk.
- [ ] Place small details specific to the setting, period and people using it. Check that they reward a closer look and belong where they are.
- [ ] Listen from seats, alongside sound sources and across indoor/outdoor boundaries. Check near and far layers, indoor muffling, occasional events and cues linked to visible objects or actions.
- [ ] Run `tools/zfight.py`, the inside-out check in `tools/preflight.py` and `tools/seatprobe.py`. Inspect candidate issues in the actual views, including cut-out edges, obstructed doorways, trim through walls and repeating floor patterns.
- [ ] Attach a review sheet with every viewpoint in daylight, at sunset and at night, with consistent framing across times. Keep the downward, seat-height and close-up views available as supporting renders.
- [ ] Examine the renders before delivery. Fix obvious visible faults, recapture the affected views, and attach a short self-critique naming remaining weaknesses by viewpoint and time of day. State which checks used browser renders, simulated XR or physical headset measurements.

## First application of the checklist

See [Aurora’s visual review and outstanding work](AURORA.md#visual-review-after-claudes-feedback). The render review is a required step for the next location and when revisiting Aurora.
