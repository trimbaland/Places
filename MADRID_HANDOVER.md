# Madrid Rooftop — handover for Claude

Place id: `madrid`  
Branch: `lab-place-madrid`  
Modules: 120 (tex data), 121 (terrace), 122 (city), 123 (life/grade)

## Status
Ready for review and merge into main.

## What’s in the branch
- Terrace geometry, seating groups (view, table, corner, lounge), planters, glass rail
- City blocks + street grid + palace/cathedral mass that rewards looking down
- Golden-hour grade curve and two budgeted point lights at the seats
- Full photo texture sheets from Ollie’s three grids, loaded via `MD_TEXP` / `phLoad` / `kitTM`
- Registered in `build.py` (`PLACES` and `GROUP`), marked draft
- Texture-sheet request format documented in `AGENTS.md`

## Texture keys (from Ollie’s sheets)
Near: floor, leather, cushion, table, rug, bronze, foliage, terracotta  
Secondary: railMetal, asphalt, jasmine, olive, etc.  
Façades: ochre, limestone, palace, terracottaRoof, and the other elevation tiles

## Budget notes
Designed to the headset rules: one big see-through (glass rail), ≤6 point lights, cheap far city, detail near the seats. Not yet run through `tools/budget.py` or the review workflow in this chat.

## What to check
- Review sheets from the Place review workflow (every viewpoint ahead/behind/down at afternoon/sunset/night)
- Budget pass
- Any remaining polish (soundscape, turn-down, finer near-field props, cut-out plants if wanted)

Ready for you to review, polish if needed, and merge.
