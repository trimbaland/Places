# Sound all round you, and each room's echo (v124, `18_echo.js`)
Ollie (29 Dec 2026): be ambitious while he is away from the Quest. **Nobody has listened to any of this yet**: it is measured, not heard.

- **Surround.** Every placed sound goes through `sndPanner(x, y, z, ref)` (11). With surround on, the panner uses the browser's head model (HRTF): above, below and behind can be told apart. Give a sound its true height and it comes from there; nothing else is needed. Before v124 all of them were left/right only. Measured with white noise 5 m away: plain gives the same sound in front, behind, above and below; surround differs by 5-10 dB in the treble between them. The head model takes 5-8 dB off white noise but only about 1 dB off the places' real sounds, so `SR_UP` is a gentle 1.2 behind each panner (1.6 made Capri and Farme 3.5 dB louder).
- **When it is on:** `places-surround` = `auto` (default: headset and phone VR only), `on` (flat page too, for headphones), `off`. Phone: More → Surround sound. Headset: Audiobook tab, "Surround". It changes live (`srSync`).
- A burst of short sounds past eight a second gets the plain panner (hooves, wheels on joints): each head-model panner is a small convolution.
- Panners fold to one channel (`channelCount = 1`). A panner fed a real stereo mix sets `channelCount = 2` after `sndPanner` (Trombeta's speakers, the gym's crowd).
- **Noise is two ears wide.** `SND.noise` and `SND.pink` have two channels: a shared middle and an opposite side part. Unplaced beds (rain, wind) open out round you; placed ones fold back to the middle. Take care with `getChannelData(0)` on them: it is the left ear.
- **Echo.** `ECHO` lists each place's spaces (box, kind), `ECHO_K` the kinds (size, fade time, treble, strength). The whole mix after the place's own muffling is echoed, so new sounds need nothing. **A new place needs a line in `ECHO`** (no line = no echo). The response is synthesised (`echoIR`: box reflections, far slaps, a tail), unit energy, so `wet` is its level against the direct sound. Two slots crossfade between rooms; the idle one is unplugged.
- Places with an echo of their own (Keystone, Versailles, Trombeta's music) get a weak one here on purpose.
- Thunder comes from one side of the sky and `kitJet` crosses it.
- **Tools:** `python3 tools/snd/where.py PLACE [OUT.json]` lists where every sound comes from; `python3 tools/snd/space.py PLACES [seconds]` measures loudness, peak, width and cost, plain / echo / echo + surround, at one spot per space (`WAV=folder` writes clips, `SPOTS=`, `HOUR=`). For before and after by ear: `window.__noEcho = 1`, `window.__surround = false`.

## For Ollie's ears (when he is back on the Quest)
1. Riad, the court: the fountain should ring off the tiles; look up for swifts. Then the salon: drier and softer.
2. Santorini: walk from the terrace into the cave. The room should close round you within a second.
3. Capri, your table: gulls below the parapet, the café behind you. Turn your head: they must stay put.
4. Versailles, the gallery: a long, soft echo, not a mush.
5. Venice balcony and Zermatt balcony: bells come back once or twice from across the water or the mountains.
6. Trombeta and the gym: music still has its punch (surround takes about 4 dB off Trombeta's speakers at the decks).
7. Rain anywhere: round you, not in the middle of your head.
Anything hollow, too echoey or tiring: say which place, or switch Surround off on the Audiobook tab and compare.
**Not done:** a real Quest (sound work was within the noise on a desktop), `fakexr.py` end to end (it ran out of time here; the headset switch and place changes were checked by a script instead).
