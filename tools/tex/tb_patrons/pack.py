# 3. packs film.ivf (see the ffmpeg line in CLAUDE.md) into src/294_tb_patrons_data.js: the bare VP9 frames, their lengths, the layout and a small still
import struct, base64, json, subprocess, sys
f = sys.argv[1]; b = open(f, 'rb').read(); hl = struct.unpack('<H', b[6:8])[0]; p = hl; L = []; out = b''
while p < len(b): n = struct.unpack('<I', b[p:p + 4])[0]; out += b[p + 12:p + 12 + n]; L.append(n); p += 12 + n
assert len(L) == 320, len(L); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f, '-frames:v', '1', '/tmp/cl/still.png'], check=True); import cv2; s = cv2.imencode('.webp', cv2.imread('/tmp/cl/still.png'), [cv2.IMWRITE_WEBP_QUALITY, 70])[1].tobytes()
R = {k: {a: [round(float(x), 5) for x in v[a]] for a in v} for k, v in json.load(open('/tmp/cl/rects.json')).items()}
open('src/294_tb_patrons_data.js', 'w').write('// Trombeta Bath patrons: made by tools/tex/tb_patrons (key.py, build.py, pack.py); megabytes of base64, do not read\nconst TB_FILM = { w: 2048, h: 1024, n: 320, fpb: 10, key: 40, r: ' + json.dumps(R) + ', len: ' + json.dumps(L).replace(' ', '') + ", still: '" + base64.b64encode(s).decode() + "', data: '" + base64.b64encode(out).decode() + "' };\n")
print('frames', len(L), 'film', len(out) // 1024, 'KB, still', len(s) // 1024, 'KB')
