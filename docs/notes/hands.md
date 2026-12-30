# Things for your hands (29-30 Dec 2026)

You can pick things up, sip, clink, bite, read, turn pages, stroke the dog, play the piano and swing a window, with tracked hands on the Quest and with a finger on the phone. Tested with simulated hands and touches only; **nobody has tried it on a real Quest yet.**

## Where it is
- `18_hands.js`: the shared system (its header lists every kind of thing and its keys). `18_hands_places.js`: `HAND_PLACES`, the things of each place. `14_xr_hands.js`: the sculpted hand that replaces the balls on the joints (panel Settings > More, "Your hands"). `341_country_hands.js`: Biscuit, the piano keys and the visitors' book.
- Hooks: `handsBuild()` after the halos at load and in the in-headset place change; `handsTick(dt)` in the main loop; `handsDown/Move/Up`, `handsTapAway` in 13; `handsSelStart/End`, `handsTook` in the headset's select events. `window.__noHands` turns it off.

## How a thing is lifted
Furniture is merged into big meshes with baked light, so nothing is rebuilt. At load the triangles of the separate parts that lie wholly inside a thing's box are copied into a small hidden mesh (same material, same baked light). Picking it up draws the corners of the original together to one point and shows the copy; putting it back restores them exactly. (It must be the corners, never the index: `18_lean.js` re-orders the index in the headset. The copies are marked DynamicDrawUsage so that it leaves them alone.) So: no cost while nothing is held, no new bake, no shader compiled late.

## Adding things to a place
1. `python3 tools/handsurvey.py PLACE OUTDIR` prints the small parts within reach of each seat, with boxes and pictures.
2. Add a line to `HAND_PLACES`. The box may be generous (the thing is stood on its own foot), but `m: [materials]` is needed when something else lies wholly inside it. A thing inside another's box goes to whichever is listed first.
3. `python3 tools/handtest.py PLACE` (about a minute) tries everything by hand and by touch and checks that the furniture ends up bit for bit as it was. `python3 tools/handshots.py PLACE PREFIX` takes pictures. After moving furniture in one of these places, run handtest again: a box that finds nothing only warns in the console.

## Things worth knowing
- On the phone a held thing is drawn at half size at half the distance (`T.ph`): it looks the same but can't cut into the table.
- A pinch on a page turns it; the whole hand closed round the book picks it up.
- A thing you can hold wins a tap over a bigger box round it (`pickRay`), and over a viewpoint's column in the headset.
- What a thing can stand on comes from a 2.5 cm height map round the things (`hdZones`), plus wherever it stood at first (instanced surfaces are not in the map). Let go over nothing, it drops to the floor and comes home after two seconds.
- Meshes that share one geometry get corners (positions) of their own before anything is lifted out.
- Drunk glasses refill, and eaten food returns, after about 25 seconds back on the table.

## To try on the Quest
1. Country house, fireside chair: reach for the tea, pinch, lift, tilt it at your lips. Is it where your fingers are, and does letting go feel natural?
2. Same table: put a fingertip on the right-hand page and carry it across. Then close your hand round the book to lift it.
3. Stroke Biscuit slowly along the back. He should breathe deeper, lift his head and sigh.
4. Piano stool: play with separate fingers. Are the keys at the height you see them?
5. Venice balcony: a spritz in each hand, clink them gently, then harder.
6. Venice, a side window: take hold of its edge and swing it shut.
7. Anywhere: point at a glass out of reach and pinch; it should come to you.
8. Do the hands look right in size and colour, or are the dots better?

## Cost (30 Dec 2026)
Country house by `budget.py`: PASS, 0.76 at the chair, 0.77 at the piano (344,721 triangles). The two hands are drawn on top of that: 11.8k triangles in 2 calls, so the piano seat with both hands up is about 356k, a little over the 350k cap; the balls they replace were about 7k triangles in 50 calls. `xrsession.py` found nothing compiled late in the country house or Venice.
