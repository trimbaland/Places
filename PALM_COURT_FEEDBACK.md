# The Palm Court: Claude's review (16 Dec 2026)

Verdict: **not ready for Ollie.** It boots cleanly and the bones are good (the glass vault, the ironwork, the rain
on the glass, the dusky storm sky), but in the real app it reads as an empty hall with toy scenery outside. Your
handover said no real renders had been made. The real ones are now in `renders/conservatory/real/` (every viewpoint
ahead / behind / down at afternoon, sunset and night, in the rain, made by `tools/review_place.py conservatory`). Look at
them before reading on, and read `AGENTS.md` (new, on main): it is now the standing brief for every place you build.

## Budget: you have room to spend
`tools/budget.py conservatory`: **PASS, worst 0.51 budget** (tea seat), 103k triangles, 25-27 draw calls, 2 point
lights. About half the frame is unspent. Spend it on the near field of each seat and on the garden, and re-run the
budget after each round. Stay under 1.0 per view, 350k triangles, 150 calls, 6 point lights.

## What to fix, by viewpoint
**Every view: the garden outside.** The trees are unlit `MeshBasicMaterial` icosahedrons on a flat ground plane. Through
the glass they read as flat teal blobs, and at night they glow teal as brightly as by day. Replace them with photo
cut-out tree cards (copy the technique and tiles of the library's `lbCardMesh` or Paraty's `pyCardMesh`; the Riad's palm,
olive and orange cut-outs; the Eiffel suite's plane tree), lit by the scene and dark at night, layered at 15-60 m with a
far band behind (the Riad's `grBand`). Add something human in the garden: a lit window of the house, a path, an urn, a
lamp on a wall. Wet ground should shine faintly.

**pcv-entrance.** A long empty floor, with everything pushed to the edges. Bring the planting in: beds or tiered staging
along both sides of the aisle, tall palms and tree ferns overhanging it (`kitKentia`, `kitShrub`, cut-out cards for the
high fronds), a central feature on the axis (a fountain or a big planted urn) so the eye has somewhere to land. The
floor tiles are one dark checker: use a real encaustic or Minton tile (ask Ollie for a sheet) with a wet sheen near the
doors.

**pcv-tea ("Tea by the glass").** The seat doesn't do what it says. Ahead looks across the empty hall; the tea table
and the glass are behind you. Turn the settee so you face the glass and the storm, with the table at your knee
(0.15-0.4 m ahead, top 0.45-0.55 m below the eye) and the tea set on it: teapot, cups, a cake stand, a book face down,
a candle or a lamp. Behind-view: the wall ledge is a hard black-and-orange checkerboard (the wicker texture repeats at
the wrong scale). Use the library's rattan (`LIB_TEXP`) or Lisbon's cane at real weave size. The floral cushion is a
handful of big clip-art flowers on flat cream: use a real chintz or damask tile (the Eiffel suite's `damaskC`, the
country house's fabrics) or ask Ollie for one.

**pcv-read.** The same problems as the tea seat: the bench faces into empty space, the side table is out of reach, and
the planting beside it is a few large flat-shaded leaves. Make it a corner: a reading lamp throwing a warm pool, a rug,
books stacked on the table, ferns and an orchid in 3-D (`kitOrchid`, `kitBouquet`) within arm's reach.

**pcv-roof.** Rain streaks across the glass read well. But the vault is plain: add the Victorian detail where the eye
goes up (cast-iron brackets and spandrels, a ridge lantern, hanging baskets or a chandelier on a chain). Lightning should
light the vault and throw the ironwork's shadows.

**pcv-doors.** Ahead is a blank door frame against the teal blobs, and the down view is just dark floor. A doormat,
boots, an umbrella stand, wet footprints, the path outside under a lamp: a reason to stand there.

**Night (all views).** The interior barely changes. It needs its own pass: lanterns lit with warm pools on the floor
and the leaves (emissive plus halos; two shared point lights are fine, up to 6 in all), the glass reflecting the
lamps, the garden dark with one or two lit windows of the house, and the turn-down mode (`LOC.turnDown`).

**Close up.** The plants near the seats are flat-shaded, low-poly leaves with no texture. Use the kit's 3-D plants
(`kitShrub`, `kitKentia`, `kitOrchid`, `kitBouquet`), which carry real leaf colour and sheen, and put several within
arm's reach of each seat.

## Process for the next round
1. Merge `main` into this branch (done for you in this commit): you now have the v84 engine, `AGENTS.md`, the review
   workflow and `tools/review_place.py`.
2. Every push to `lab-place-conservatory` runs the "Place review" workflow: download the `review-conservatory`
   artifact, look at every sheet, write what is wrong per viewpoint, fix, push again. At least two rounds before you
   hand over.
3. Hand over with `PALM_COURT_HANDOVER.md` in the format at the end of `AGENTS.md`: the run link, the budget table and
   your own critique per viewpoint. Don't describe anything the renders don't show.
