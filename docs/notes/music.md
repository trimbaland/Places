# Music: real recordings in every place (30 Dec 2026)

Ollie: "the music in all locations is terrible we need to find a much better solution where we have high quality ambient music suited to each scene". The old tunes were notes scheduled on oscillators. They are now recordings, two or three per place, played by `src/18_score.js`.

- **Files:** `music/tracks.json` (id → title, artist, licence, site, `src`; `max` seconds; `bpm` and `beat` = time of beat 0, only where lights or a scene follow the beat). `music/places.json` (which tracks each place plays). `music/<id>.js` (the audio, made by `python3 tools/music.py [id ...]`: cut to the music, levelled to -20 LUFS, faded at 3 min, 64 kb/s Opus in 20 s pieces).
- **Adding or swapping a track:** add it to `tracks.json`, name it in `places.json`, run `tools/music.py`, build. build.py ships only tracks that a place names. **A new place needs a line in `places.json`** or it has no music.
- **places.json keys:** `list`; `late` (used instead once the sun is 7° down); other lists by name, which `SCORE_AS` in `18_score.js` asks for (`xmas`, `gramo`, `piano`, `band`, `radio`, `solo`, `slow`, `mass`, `quiet`); `k` level; `gap` [min, max] seconds of quiet between tracks (default 12-35); `from` start this many seconds in; `play` pieces that only `scoreAt()` plays.
- **Where it comes from:** plain stereo outside the room's echo, unless `SCORE_AS` hands it to the place's own speaker (Trombeta's hall, the gym's boombox, Beverly's band and radio, the gramophone and piano, the choir in Prague, the show under the dressing room's floor, Crimson's piano).
- **`scoreAt(id, { at: [x, y, z, ref, lowpass] | out, k, tap })`** plays one recording once, over the rest: New York's piano, Venice's serenade, the piano at a Paris window, the mystery place's organ, Prague's tree lights, the country house's carol party. `scoreAtStop(id)` ends it.
- **Old tunes** start with `if (scoreHas()) return`. They only play with `window.__noScore = 1`. Still synthesised on purpose: Zermatt's music box, Crimson's one-phrase tap, bells and stingers.
- **Beat:** Trombeta's lights follow "EDM Detection Mode" (128 bpm exactly, `TB_RSECT` = its measured bars; the red button jumps the track to bar 68). The gym's walk and drop follow 122 bpm tracks (`kgBeat`): only give Keystone 122 bpm tracks with `beat` measured.
- **Controls:** More sheet → Music (Off / Low / Medium / High, Next piece, what is playing, who made it); headset panel → Audiobook tab. Saved as `places-music`.
- **Test:** `node tools/snd/score.js p1,p2 [SECONDS]` measures the place alone against the place with music and keeps both as wav. Aim for the music 2-6 LU over the place's own sound at Medium, and never above about -24 LUFS (clubs aside).
- **Web Audio only.** An `<audio>` element would take audio focus and pause Ollie's audiobook. Two or three pieces are decoded at a time.
- **Offline app:** tracks are not fetched in advance (about 180 MB); each is kept once it has been played.
- **Licences:** everything is CC BY 4.0, from incompetech.com (Kevin MacLeod) and scottbuckley.com.au. The credit list in the More sheet is what the licence asks for; keep it. Never use NC, ND or "personal use" tracks.
- **Sources that did not work (30 Dec 2026):** FreePD has closed, Free Music Archive needs a sign-in to download, Wikimedia Commons refuses automated downloads. ElevenLabs music is about 820 credits a minute.
- **Not listened to by whoever built it**: tracks were chosen from their descriptions, instruments and tempo, and measured. Ollie's ear decides; swap freely.
