## Room lock (`14_xr_lock.js`): a place that stands on the real room
- For a place that gives `LOC.lock` (only the dressing room so far): both index fingertips held on the real desk's two front corners for 2 s pin the room to the real one. Its width, height, position and turn all come from that touch; the floor is the real floor. From then on nothing moves the viewer (no pinch-teleport, no glide), a fingertip within 2 cm of a tap box is a tap, and choosing a viewpoint or another place unlocks. A Quest recentre, or the headset off for 4 s, raises the lights and asks again.
- Panel tab "My room" (`xlLayout`, `xlDraw`, `xlPress`): line up, measure the rest (a list of single touches from `LOC.lock.steps()`, told by a floating line of text, skipped by a pinch), nudge 1 cm / 1 degree, outlines, unlock, forget. It opens by itself in such a place.
- Test: `python3 tools/xrlock.py [place] [PREFIX]` (15 s): a make-believe office, turned and a few cm bigger than the guess, in the fake headset. All 17 measurements must come back within 1 mm.
- Not tried on a real Quest yet: fingertip accuracy on real corners, and whether hand tracking sees both hands at the desk's ends at once.

