# The people you hear but never meet (ElevenLabs v4): cafe chatter, beach vendors, a gondolier, laughter, cheers. No voice in the app is made by oscillators any more, except the sung ones.
#   python3 tools/snd/crowd.py [RAW]     RAW (default /mnt/project-files/voices/raw): the men's takes (see voices.py) and crowd/{rio,venice,paula,kate}.mp3
# Writes src/36_crowd_voice_data.js: CROWD_VOX = { id: { s: seconds, d: mp3 } }. 'babble' and 'men' are loops: real words from the takes, cut apart and shuffled so no sentence is left.
import base64, json, os, subprocess, sys
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); RAW = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/voices/raw'
SR = 24000; R = np.random.default_rng(7); PAD = 0.25   # PAD: the loops carry this much of themselves again at the end, so the player can loop inside the file and never hear the mp3's own gap
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
def fade(x, a=0.012, b=0.03): x = x.copy(); n, m = min(len(x) // 2, int(a * SR)), min(len(x) // 2, int(b * SR)); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x
def rate(x, k): return np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x).astype(np.float32)
def rms(x): b = np.sqrt(np.convolve(x * x, np.ones(480) / 480, 'same')); return np.sqrt(np.mean(b[b > b.max() * 0.15] ** 2))
def mp3(x, kb, sr=SR): return base64.b64encode(subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-ar', str(sr), '-c:a', 'libmp3lame', '-b:a', f'{kb}k', '-write_xing', '0', '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', '-'], input=(np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes(), capture_output=True, check=True).stdout).decode()
A = {k: load(f'{RAW}/crowd/{k}.mp3') for k in ('rio', 'venice', 'paula', 'kate')}
# ---------- single calls: [take, from, to] ----------
CUT = {'mate': ('rio', 0, 2.15), 'globo': ('rio', 2.35, 4.35), 'gol': ('rio', 4.6, 5.8), 'haR': ('rio', 5.85, 6.95), 'psiu': ('rio', 7.15, 7.6), 'oe1': ('venice', 0, 0.88), 'oe2': ('venice', 1.18, 2.4),
       'wooV': ('venice', 2.64, 3.55), 'heyV': ('venice', 3.68, 4.4), 'oohV': ('venice', 4.6, 5.7), 'haP': ('paula', 3.55, 5.65), 'wooP': ('paula', 5.72, 6.7), 'heyP': ('paula', 6.85, 7.5), 'oohP': ('paula', 7.7, 8.7),
       'haK': ('kate', 4.25, 6.25), 'wooK': ('kate', 7.12, 8.04), 'heyK': ('kate', 8.78, 9.4)}
OUT = {}
for k, (t, a, b) in CUT.items():
    x = fade(A[t][int(a * SR):int(b * SR)]); x = np.tanh(x * 0.16 / rms(x)); OUT[k] = {'s': round(len(x) / SR, 2), 'd': mp3(x, 32)}
# ---------- the loops ----------
def words(t, W): return [fade(A[t][int(max(0, a - 0.02) * SR):int((b + 0.04) * SR)]) for a, b in W]
def takes(man):   # a man's words, without his whispers and stage directions
    J = json.load(open(f'{RAW}/{man}.json')); a = load(f'{RAW}/{man}.mp3'); W, i, o = J['words'], 0, []
    for par in (p for p in J['prompt'].split('\n\n') if p.strip()):
        n, tag = len(par.split()), False; seg = W[i:i + n]; i += n
        for w in seg:
            if w['text'].startswith('['): tag = True
            if not tag and 'whisper' not in par and w['end'] - w['start'] > 0.1: o.append(fade(a[int(max(0, w['start'] - 0.02) * SR):int((w['end'] + 0.04) * SR)]))
            if w['text'].endswith(']'): tag = False
    return o
def loop(dur, people):   # people: [words, pitch, level, share of the time spent talking]
    N = int(dur * SR); y = np.zeros(N, np.float32)
    for W, k, v, talk in people:
        W = [rate(w, k) for w in W]; W = [w / max(rms(w), 1e-4) for w in W]; at, last = R.random() * 2, -1; end = at + dur
        while at < end - 0.6:
            n = int(R.integers(4, 10)); t0 = at
            for j in range(n):
                q = int(R.integers(len(W))); q = (q + 1) % len(W) if q == last else q; last = q; x = W[q] * v * (1.1 - 0.35 * j / n)
                if at + len(x) / SR > end - 0.1: at = end; break
                y[(int(at * SR) + np.arange(len(x))) % N] += x; at += len(x) / SR - 0.035 + (0.12 if R.random() < 0.15 else 0)
            at += (at - t0) * (1 - talk) / talk * (0.5 + R.random())
    y *= 0.12 / np.sqrt(np.mean(y * y)); y = np.tanh(y * 0.9) / 0.9; return np.concatenate([y, y[:int(PAD * SR)]])
P, K = words('paula', json.load(open(f'{RAW}/crowd/paula.json'))['talk']), words('kate', json.load(open(f'{RAW}/crowd/kate.json'))['talk'])
M = {m: takes(m) for m in ('kwame', 'duarte', 'caio', 'dre', 'marcus', 'mateo')}
for k, x in {'babble': loop(24, [(P, 1, 1, 0.6), (K, 0.96, 0.9, 0.55), (P, 0.9, 0.6, 0.5), (M['duarte'], 1, 1, 0.6), (M['caio'], 1.04, 0.9, 0.5), (M['kwame'], 1.08, 0.7, 0.5)]),
             'men': loop(12, [(M['dre'] + M['marcus'], 0.97, 1, 0.7), (M['mateo'], 0.95, 0.8, 0.35)])}.items(): OUT[k] = {'s': round(len(x) / SR - PAD, 3), 'd': mp3(x, 32, 16000)}
js = '// ===================== 36 THE PEOPLE YOU HEAR BUT NEVER MEET (made by tools/snd/crowd.py from ElevenLabs takes; s seconds, d mp3) =====================\nconst CROWD_VOX = {\n' + ',\n'.join(f'{k}: {json.dumps(v)}' for k, v in OUT.items()) + '\n};\n'
open(f'{ROOT}/src/36_crowd_voice_data.js', 'w').write(js); print(len(js) // 1024, 'KB', {k: v['s'] for k, v in OUT.items()})
