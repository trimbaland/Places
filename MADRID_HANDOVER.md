# Madrid Rooftop — handover

Status: **work in progress.** Not ready to merge. Round 3 is pushed for the Place review workflow to render. I have not looked at new sheets.

## What round 3 changes (against MADRID_FEEDBACK_2)
- Builders take material objects (`MATS.*`). `python3 tools/check_place.py madrid` reports **0 errors**.
- Floor is one plane. The parapet starts above it. The stair housing is plaster with a door, not a façade tile.
- Upholstery is the ivory cushion tile. Leather is one accent pillow and the cardigan.
- The city is an avenue with kerbs and lamp posts, parked cars, people, a plaza and fountain, then the palace (repeating façade sheet, window grid, corner towers, balustrade) and the Almudena drum and dome to the right. Flanking blocks have their own roofs and chimneys.
- Façade photos are mapped in metres on the face you see, not stretched once across a box.
- Windows are dark by day and emissive at night (`MD.uNight`). Street lamps, string bulbs and candles are emissive plus halos. Cars move. Swifts cross the view.
- The horizon is a painted Guadarrama with the haze photo, not a giant box.

## Checks
- `node --check` on 121, 122, 123: pass.
- `python3 tools/check_place.py madrid`: 0 errors. Warnings: 42 KB of code (smallest finished place is 56 KB), no thumbnail.
- `tools/review_place.py`, `tools/budget.py`, `tools/zfight.py`, `tools/preflight.py`, `tools/seatprobe.py`: **not run here** (no Playwright in this environment). The workflow on this push is the first real look at these pixels.

## Still weak until the sheets say otherwise
- Code size is still under a finished place. The city is blocks and window bays, not Paris-style cornices.
- Thumbnail not generated.
- I have not seen this round render. Do not treat any view as verified.
