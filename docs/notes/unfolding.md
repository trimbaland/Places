# Places that unfold while you sit (29 Dec 2026, `18_unfold.js`)
Ollie (29 Dec 2026): be ambitious while he is away from the Quest. A place gently changes for about 15 minutes round somebody who just sits there. **Nobody has seen it on a phone or a Quest, or listened to it**: it was checked in renders, played through headless, and its sounds were measured.

- **The clock is the story.** Each beat is tied to an hour of the place's evening; the place's own rate (`rate`, hours a second) carries you through. Sitting down starts it again. Time sheet on the phone: "Sit and watch" (Let it unfold / Hold the time, What happens next). Headset panel, time row: the same two.
- **What happens next** runs the clock on (a few seconds of time-lapse) to just before the next beat. Picking an hour lands in the right part of the story; picking a weather keeps it (`UNF.wxOff`: weather beats are skipped).
- **To give another place a story:** a module after its `defineLoc`, ending `LOCS.<id>.unfold = () => unfoldBuild({ rate, end, intro, light, beats })`. The header of `18_unfold.js` lists what a beat can have. Copy 352 (Santorini, the shortest). Build every mesh at load and hide it with `.visible` (`warmUp` compiles hidden ones); no new lights.
- `unseen`: the beat waits until you look away (the rose, the cat). `keep(on)`: what stays afterwards. `long: true`: a ship that must not be cut short by a skip. `light(u)` and `C.light()` run after `LOC.envPost`. `UNF.mains` (1..0) turns down everything the engine calls electric light.
- **Helpers:** `unfStagger(mesh, lateHour)` (windows on one by one, off one by one), `unfFlock`, `unfMeteors`, `unfHalos`, `unfPiano`, `unfBrass`, `unfApplause`, `unfTune`, `unfInto`. `unfAt(key, make)`: one panner for all the notes of a tune, since a head-model panner per note is dear.

## The stories
- **Venice (350)**, about 14 min from an hour before sunset: a six-oared crew; pigeons up off the Salute's domes at the bells; **the serenade**: three gondolas lashed together under paper lanterns, an accordion and a tenor who stop in front of the balcony, 16 bars four times over, clapping (our own barcarolle in C, so nothing to license); a red rose on your table that you didn't see arrive; mist; somebody whistling the same song home. The ferry waits at its bank and the other gondolas give way.
- **Paris (351)**, about 16 min from 18:15: a lost red balloon past the tower; a shower, and a street that stays wet; windows lighting one by one; Satie's first Gymnopédie (1888) practised at an open window, wrong once and started again; the chocolate shop's iron shutter; the café's cat on the chair beside you.
- **Santorini (352)**, about 17 min from 18:00: a lamp-hung schooner round the headland across the setting sun; clapping and ships' horns as it goes down; the villages lighting house by house; a liner leaving with three blasts; shooting stars.
- **Zermatt (353)**, about 23 min from 14:30: choughs off the roof; an alphorn with the mountain answering; torches down the piste; snow; a power cut that leaves the fire and the candles; a clear sky and a falling star; a brass quartet in the village with Stille Nacht (1818).
- Zermatt's torchlight descent used to run behind the shoulder to the west, where nobody in the chalet could see it. It now comes down the slope right of the Matterhorn.

## Tools
- `python3 tools/unfold.py PLACE PREFIX '{"a": {"beat": "serenade", "u": 120, "spot": "vn-balcony"}}'` renders any second of any beat (`list` instead of the JSON lists them).
- `python3 tools/unfoldrun.py PLACE live` plays the whole evening without drawing (about 2 min): when each beat came, boats through each other. `solo` measures each beat's sound alone, `sound` with the place round it and writes `/tmp/unf_<place>.wav`.
- `BEATS=1 python3 tools/xrsession.py PLACE`: every beat in a pretend headset session, listing shaders compiled late (none).

## For Ollie, when he is back on the Quest
1. Venice, the balcony: sit from the start, or press What happens next three times for the serenade. Can you hear the words of the tune over the water, or is it too loud?
2. Santorini, the table: is the schooner big enough as it crosses the sun?
3. Zermatt, the sofa: the power cut in the snow. Dark enough, or frightening?
4. Paris, the corner table: does the piano sound like somebody practising? Look away and find the cat.
5. Everywhere: does the light change too fast?
