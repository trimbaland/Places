## Shadows (v59)
- The sun's shadow window (`shadowFollow`, 15) is centred on the viewer, 1.25 × `LOC.shadowR` each way, and never follows the head's direction. It used to sit 0.45 R ahead of the look direction, so every head turn swung its edge across the scene: shadows near the edge came and went, and the sun patch and beams in Santorini's cave (sunlit with no shadows outside the window) swept about. Ollie: "the shadows follow me". Shadows also fade out over the window's outer tenth (`shadowmap_pars_fragment` patched at the top of 03), so the edge is never a line. Orbit mode keeps its target-centred window.
- Camera-facing cards that turn with `cameraPosition` are fine: in the shadow pass `cameraPosition` is the light's.

