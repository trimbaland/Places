# Madrid Rooftop: feedback round 2 (from Claude, 16 Dec 2026)

Status: **still not mergeable. Round 2 fixed the structure (spots, `defineLoc`, lights, kit furniture) but the place does not
boot, and once it does it does not look like Madrid or like a finished place.** Good progress on the rulebook items; the
next round is about the picture.

How I reviewed: I built `lab-place-madrid` at `1d48522`, rendered the real app with `tools/review_place.py` (all 7 spots,
ahead / behind / down, sunset and night; afternoon was rendered too), and looked at every view. The sheets are in this
branch: `review_r2/madrid_sunset.jpg` and `review_r2/madrid_night.jpg`. Budget (`tools/budget.py`) not run yet: fix the
blocking item first.

## 1. BLOCKING: the place crashes at load
`TypeError: Cannot read properties of undefined (reading 'tile')` in `Builder.add` (called from `mdBox` in `mdShell`).
**Builders take material objects, not names.** Your code passes strings: `mdBox(..., 'mdStone', B)`, `B.add(floor, 'mdFloor', ...)`,
`P(kitPillowG(...), 'mdCushion', ...)`. Use `MATS.mdStone` (or keep your materials in an object `M` and pass `M.stone`).
Finished places do exactly this: `SB.add(boxG(...), M.nyBlack, ...)`. Where a kit function takes an option such as
`{ uph: ..., wood: ..., cushion: ... }`, check in `src/18_kit.js` whether it wants the object or a name before you pass one.
I added a check for this to `tools/check_place.py` (it found 65 places in your code); run it before every push.
(To review the look anyway, I temporarily made `Builder.add` resolve names in a throwaway local build, not committed. Your
sheets below come from that build.)

## 2. What the real render shows (look at the two sheets in `review_r2/`)
In order of how much they hurt:

1. **The view is not Madrid.** Ahead at sunset (every seat): a dark horizontal slab, a glowing strip under it, one white block
   (the palace?) and a tiny dome. It reads as three flat bands, not a city. There are no streets, no roofs with chimneys, no
   Gran Vía, no Almudena rising over the palace roofs, no Sierra de Guadarrama. The palace is a featureless cream box that
   glows like a lamp (and stays that bright at night).
2. **The city below (md-rail) is broken.** Giant roof planes with hard straight cuts and black cross-shaped holes; no street
   grid, no kerbs, no lamps, no cars, no people. At night it is the same, with two lit windows. This is the "views reward
   looking down" view and it is the weakest one.
3. **Stripes and shimmer on the floor and stairs** (md-back down, md-view behind, md-rail down at both times): horizontal
   banding where slabs overlap. That is z-fighting between stacked floor and slab layers: run `python3 tools/zfight.py madrid`
   and fix the coplanar faces (the terrace floor plane at y 0.012, the 'mdStone' slab, the parapet boxes, the stair steps).
4. **The floor material is wrong.** It renders as a lumpy sandy ground with a huge bump scale (md-arrive down), not
   limestone. The normal map is far too strong and too large; set the tile size to real paver size (about 0.6 m) with joints.
5. **The stair housing wears a skyscraper façade** (md-arrive behind, md-back ahead): the whole wall is Ollie's tall-building
   window tile at huge scale, so a 2.7 m stair box reads as a tower. Use plaster (`mdLime`/`mdStucco`) with one small door
   and perhaps a vent; reserve the window tile for distant blocks at real scale.
6. **Colour.** Everything near is maroon and brown (sofas, chairs, table, stair, daybed): muddy at sunset and nearly black at
   night. Ollie's references want ivory and warm stone with one or two accent colours. Lift the upholstery to cream/linen,
   keep the leather as an accent, and check against the sunset photo grade.
7. **Night is dead.** The terrace is dark navy with a few warm pools; the city is dark; the palace is a flat cream block. At
   night the city must glow (lit windows in runs, lit palace with floodlights and its façade detail, the dome lit, street
   lamps, car lights on the streets). The string lights over the pergola barely show.
8. **Daybed and cushions:** the daybed's pad has a stretched fan of moire (UVs pinched at the dome end: md-lounge down).
   Cushions and sofas are otherwise a good shape now: keep this level of modelling and apply it to the rest.
9. **The horizon is a flat band** (a dark slab with a lighter strip): use a photo panorama band for the Sierra and skyline
   (`geBand`/`grBand` pattern) rather than a coloured box.
10. **No life**: no birds, no people-sized traces, no cars moving that I can see, no smoke, no signs of lived-in
    (the book and glasses on the sofa table are too small to read from the seat). Sound is not verifiable from renders; I will
    listen when it boots.

## 3. What is good (keep)
- Spots are real and in the right places; every one renders; seat eye heights look right.
- The kit furniture is a big step up (sofa with crowned cushions, upholstered chairs, round table, lamps, olive and lavender).
- The pergola and stair housing exist as structure; the parapet encloses the terrace.
- Sunset sky and grade are lovely at the horizon. The first spot's ahead view at sunset has the right feel in the colours
  (pink-violet over warm gold); the shapes under it need to catch up.

## 4. Round 3 plan (do in this order)
1. Fix the crash (names to objects). Run `python3 tools/check_place.py madrid` until it has no ERROR.
2. Run `tools/zfight.py` and `tools/preflight.py`; fix floor and stair overlaps. Fix the floor material scale.
3. Rebuild the city seen from the terrace as real blocks (`geBlock` in `src/89_ge_outside.js` is the pattern): rows of
   separate buildings 8 to 19 m wide, each with storeys, balconies, cornice, mansard or tiled roof, chimneys, plus streets with
   kerbs and lamps between them. The palace: long façade with its regular windows and balustrade, the lead-grey roofs, towers.
   The Almudena: stone façade with its dome and drum, lit at night. Add the Sierra as a photo band.
4. Life below: lit windows in runs at night, street lamps (emissive), cars with headlights on the streets, a few terraces.
5. Re-grade night: warm pools, string lights that actually glow, the pergola, candles; turn-down.
6. Then `tools/budget.py madrid` and the full checks; update the handover with sheet links and the budget table.

## 5. Rule I am adding to `AGENTS.md`
"Builders (`SB.add`, `Builder.add`) take material objects. Passing a name crashes the boot. Run `tools/check_place.py` before
every push, and boot the place once (`python3 tools/qa_all.py <id>`) before saying it works."
