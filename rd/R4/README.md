# R4 — Sound recipes, batches 1–2
**Claude v75: not integrated; in Places Lab for Ollie's ears (A/B against today's kit sounds, loudness-matched). Module parked at rd/R4/. Fixed: room IRs at 24 kHz threw in every ConvolverNode.**
**Result: 13 families, 32 variants; Needs Ollie listening ratings and real Web Audio check.** No place hooks, production integration or deployment.

## API / integration
Copy src/18_rd_sound.js to engine. rdSoundPCM(kind,opts) generates deterministic 24 kHz mono float PCM; rdSoundPlay(ctx,out,kind,opts) plays it. Family wrappers rdBell, rdSurf, rdRain, rdFire, rdFootsteps, rdCar, rdMoped, rdJet, rdBird, rdInsect, rdWind, rdCrowd, rdTableware. Supply existing unlocked context/panner; opts {variant,seed,gain,when,duration,frequency,pcm}. Returns {source,gain,duration,stop()}. onended disconnects and removes from SND.live. Pre-generate in load/idle, pass pcm to playback. Never synthesize on an XR frame. No recorded samples, network or shader changes.

## Audition
Open rd/R4/audition-offline.html (raw download to Chrome). Source tools/rd/audition.html; regenerate with python3 tools/rd/build_audition.py --out rd/R4/audition-offline.html. One sound at a time, alternate seed, 1–5 rating, export text. Existing batch-1 local storage key preserved. No public deployment. Listen at comfortable volume.

## Evidence and costs
node tools/rd/sound_test.js passed all 32 variants in V8: seed reproducibility, different seed changes output, finite samples, peak <=.721, zero endpoints, nonzero RMS, mock start/stop/disconnect. Default samples total 21,312,000 bytes if all cached; individual 384–960 KB, 2 playback nodes, potential copy overhead, zero per-frame generation or GPU changes by design. Total first-generation time 8161 ms on JS host, not Quest audio CPU. Real browser unlock, subjective realism, actual CPU/memory and spatial mix unverified. Do not cache everything indiscriminately. Scripts in standalone HTML parse. No screenshots relevant.

## Batch 2 additions
Moped slow/fast, jet overhead; common swift, herring gull, blackbird, robin, rook, tawny owl, Tengmalm's owl; Mediterranean common cicada and field cricket; pine/palm wind; nonspeech distant crowd; glasses/cutlery. Calls are stylized species-inspired contours, NOT verified acoustic replicas. Frequencies are provisional; human review required. Use season/region appropriately, e.g. swifts in summer, blackbird/robin in temperate gardens, Tengmalm's owl in northern forest, cicadas in Mediterranean summer. Avoid generic herring gull in Mediterranean locations without checking local species. Car/moped/jet Doppler built into mono signal; actual spatial movement belongs to existing panners.

References for call structure (no samples used): RSPB https://web-cdn.rspb.org.uk/birds-and-wildlife/identifying-birds/bird-song-identifier ; https://web-cdn.rspb.org.uk/birds-and-wildlife/identifying-birds/swift-swallow-or-martin-a-handy-id-guide ; Cornell https://www.allaboutbirds.org/guide/Boreal_Owl/sounds (8–20 progressively louder hoots); https://pmc.ncbi.nlm.nih.gov/articles/PMC7567745/ (Cicada orni repeated echemes); https://www.frontiersin.org/journals/ecology-and-evolution/articles/10.3389/fevo.2021.647786/full (Mediterranean field cricket ~5 kHz). Other call parameters are artistic guesses, not measured against recordings.

## Remaining
Actual device playback, CPU and >=4/5 ratings. Compare existing kit sounds before swapping. Claude owns sound placement and mix. No unapproved integration.

## Batch 3: acoustics
`src/18_rd_acoustics.js`: rdRoomBus(ctx,out,name,{wet,seed,occlusion}) returns input, occlusion(mode), dispose(). One shared bus per acoustic zone, six nodes including stereo convolver; dispose on place teardown. Five synthetic first-order image-source + decaying noise IRs, fixed illustrative dimensions and RT targets .32/1.25/.72/.48/1.05 s, not measured. 84–263 KB PCM per room, potential AudioBuffer copy and convolution overhead; no GPU cost. Occlusion clear/closedSash/openDoor uses smoothed lowpass and gain; artistic approximations. `node tools/rd/acoustics_test.js` passed deterministic energy and mock teardown in V8. Audition now includes room/occlusion controls and ratings; real playback and convolution CPU pending. No integration.
