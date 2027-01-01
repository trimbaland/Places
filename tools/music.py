# Recorded music: turns the recordings named in music/tracks.json into music/<id>.js for 18_score.js.   usage: python3 tools/music.py [id ...] (default: every track without a file)
# tracks.json: id -> { t: title, by, lic, url: where it lives, src: the recording (a direct link, or a file path), and optionally from / to: seconds to keep, max: longest length (default 180), even: true for a piece that swells a lot (its quiet opening is brought up, slowly, so it works as background) }.
# A track is cut to its music (silence off both ends), levelled to -20 LUFS with its peaks under -1.5 dB, and faded if it is cut short. It is then stored as 20 s Opus pieces that overlap by LAP seconds.
# Only put in recordings whose licence allows changes and sharing (CC BY, CC BY-SA, CC0, public domain): never NC-ND, never "download only".
import json, os, re, subprocess, sys, tempfile, base64, hashlib, urllib.request, concurrent.futures as cf
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); STEP, LAP, RATE = 20.0, 0.25, os.environ.get('RATE', '64k'); CACHE = os.environ.get('MUSIC_CACHE', '/tmp/places-music'); os.makedirs(CACHE, exist_ok=True)
T = json.load(open(ROOT + '/music/tracks.json')); run = lambda *a: subprocess.run(['ffmpeg', '-hide_banner', '-nostdin', '-y', *a], capture_output=True, text=True)
def fetch(s, ref=None):   # ref: the page the recording is linked from (ccMixter serves its files only to visitors from there)
    if os.path.exists(s): return s
    f = f"{CACHE}/{hashlib.sha1(s.encode()).hexdigest()[:16]}"
    if not os.path.exists(f):
        d = urllib.request.urlopen(urllib.request.Request(s, headers={'User-Agent': 'Mozilla/5.0 PlacesMusic/1.0', **({'Referer': ref} if ref else {})}), timeout=90).read(); assert len(d) > 200000, (s, 'too small to be music'); open(f + '.part', 'wb').write(d); os.rename(f + '.part', f)
    return f
def one(i):
    x = T[i]; f = fetch(x['src'], 'https://' + x['url'] if 'ccmixter.org/' in x['src'] else None); mx = x.get('max', 180)
    with tempfile.TemporaryDirectory() as d:
        w = d + '/a.wav'; r = run('-i', f, '-vn', '-af', f"atrim={x.get('from', 0)}:{x.get('to', 99999)},asetpts=PTS-STARTPTS,silenceremove=start_periods=1:start_threshold=-52dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-58dB:start_silence=0.3,areverse{',dynaudnorm=f=2000:g=21:p=0.95:r=0.07:m=5' if x.get('even') else ''}", '-ac', '2', '-ar', '48000', '-c:a', 'pcm_f32le', w); assert os.path.exists(w), r.stderr[-400:]
        n = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', w], capture_output=True, text=True).stdout); cut = n > mx + 8; L = mx if cut else n
        e = run('-t', str(L), '-i', w, '-af', 'ebur128=peak=true:framelog=quiet', '-f', 'null', '-').stderr; I, P = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', e)[-1]), float(re.findall(r'Peak:\s+(-?[\d.]+) dBFS', e)[-1]); g = min(-20 - I, -1.5 - P)
        fx = f'volume={g:.2f}dB,afade=t=in:d=0.02' + (f',afade=t=out:st={L - 9:.2f}:d=9' if cut else f',afade=t=out:st={L - 0.4:.2f}:d=0.4'); m = d + '/m.wav'; run('-t', str(L), '-i', w, '-af', fx, '-c:a', 'pcm_f32le', m)
        c, a = [], 0.0
        while a < L - 1:
            last = a + STEP >= L - 1; o = f'{d}/p.ogg'; r = run('-ss', f'{a:.6f}', *([] if last else ['-t', f'{STEP + LAP:.6f}']), '-i', m, '-c:a', 'libopus', '-b:a', RATE, '-vbr', 'on', '-application', 'audio', '-map_metadata', '-1', o); assert r.returncode == 0, r.stderr[-300:]
            c.append(base64.b64encode(open(o, 'rb').read()).decode()); a += STEP
            if last: break
    s = f"musicIn({json.dumps(i)}, " + json.dumps({'s': round(L, 2), 'step': STEP, 'lap': LAP, 'c': c}, separators=(',', ':')) + ');\n'; open(f'{ROOT}/music/{i}.js', 'w').write(s); return f'{i:30s} {n:5.0f}s -> {L:4.0f}s  {I:6.1f} LUFS {g:+5.1f} dB  {len(s) / 1e6:.1f} MB'
if __name__ == '__main__':
    L = sys.argv[1:] or [i for i in T if not os.path.exists(f'{ROOT}/music/{i}.js')]
    with cf.ThreadPoolExecutor(4) as ex:
        for i, j in [(i, ex.submit(one, i)) for i in L]:
            try: print(j.result(), flush=True)
            except Exception as e: print('FAILED', i, repr(e)[:300], flush=True)
