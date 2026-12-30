# The men's spoken lines (ElevenLabs v4): cuts each voice's take into lines and packs them into a place's voice file.
#   python3 tools/snd/voices.py [RAW]      RAW (default /mnt/project-files/voices/raw) holds <man>.mp3 and <man>.json ({prompt, voice, voice_id, model, words: [{text, start, end}]})
# One take per man, one paragraph per line: cheaper than a take per line, and he sounds like himself all the way through. The word timings say where to cut.
# Lines are numbered as they come: kwame1, kwame2, ... Each is trimmed, levelled to the same loudness (whispers a little lower) and faded, 56 kbit/s mono mp3.
import base64, json, os, re, subprocess, sys, wave
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); RAW = sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/voices/raw'
OUT = {'360_kg_voice_data.js': ('KG_VOX', ['kwame', 'dre', 'jake', 'mateo', 'kai', 'marcus', 'finn', 'arjun', 'tane', 'isaac']), '362_fa_voice_data.js': ('FA_VOX', ['caio']), '364_tb_voice_data.js': ('TB_VOX', ['duarte', 'barman'])}
SR = 44100
for fn, (var, men) in OUT.items():
    D = {}
    for man in men:
        J = json.load(open(f'{RAW}/{man}.json')); raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{RAW}/{man}.mp3', '-ac', '1', '-ar', str(SR), '-f', 's16le', '-'], capture_output=True, check=True).stdout
        a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; W, i, cuts = J['words'], 0, []
        for k, par in enumerate(p for p in J['prompt'].split('\n\n') if p.strip()):
            n, ws, tag = len(par.split()), [], False; seg = W[i:i + n]; i += n; assert ' '.join(w['text'] for w in seg) == ' '.join(par.split()), (man, par)
            for w in seg:
                if w['text'].startswith('['): tag = True
                if not tag: ws.append(w)
                if w['text'].endswith(']'): tag = False
            cuts.append([ws[0]['start'], ws[-1]['end'], re.sub(r'\[[^\]]*\]\s*', '', par).strip().replace('...', '…'), 'whisper' in par])
        assert i == len(W), man
        for k, (s, e, t, wh) in enumerate(cuts):
            s = max(s - 0.09, (cuts[k - 1][1] + 0.02) if k else 0); e = min(e + 0.22, (cuts[k + 1][0] - 0.03) if k + 1 < len(cuts) else len(a) / SR); x = a[int(s * SR):int(e * SR)].copy()
            b = int(0.02 * SR); r = np.sqrt(np.convolve(x * x, np.ones(b) / b, 'same')); on = np.where(r > max(r.max() * 0.03, 1e-4))[0]; x = x[max(0, on[0] - int(0.03 * SR)):min(len(x), on[-1] + int(0.08 * SR))]; r = r[on]
            g = (0.085 if wh else 0.125) / np.sqrt(np.mean(r[r > r.max() * 0.15] ** 2)); x = np.tanh(x * g * 1.05) / 1.05; f = int(0.012 * SR); x[:f] *= np.linspace(0, 1, f); f = int(0.05 * SR); x[-f:] *= np.linspace(1, 0, f)
            m = subprocess.run(['ffmpeg', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-b:a', '56k', '-write_xing', '0', '-map_metadata', '-1', '-id3v2_version', '0', '-f', 'mp3', '-'], input=(np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes(), capture_output=True, check=True).stdout
            D[f'{man}{k + 1}'] = {'t': t, 's': round(len(x) / SR, 2), 'd': base64.b64encode(m).decode()}; print(f'{man}{k + 1:<3} {len(x) / SR:5.2f} s  peak {abs(x).max():.2f}  {t}')
    js = f'// ===================== {fn[:3]} SPOKEN LINES (made by tools/snd/voices.py from ElevenLabs takes; t words, s seconds, d mp3) =====================\nconst {var} = {{\n' + ',\n'.join(f'{k}: {json.dumps(v, ensure_ascii=False)}' for k, v in D.items()) + '\n};\n'
    open(f'{ROOT}/src/{fn}', 'w').write(js); print(fn, len(js) // 1024, 'KB')
