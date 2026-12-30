# How Farme's men are lit: python3 tools/look/fa_light.py OUT.jpg   all eight in a row at six times of day, above them the same men as filmed
import json, os, re, base64, subprocess, sys, cv2, numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); N = ['thiago', 'joao', 'marcelao', 'danilo', 'enzo', 'bento', 'caio', 'rodrigo']; W = 1600; R = []
row = []
for n in N:
    s = open(f'{ROOT}/films/fa-{n}.js').read(); g = lambda k: json.loads(re.search(rf'"{k}":(\[[^\]]*\]|[\d.]+)', s)[1]); im = cv2.imdecode(np.frombuffer(base64.b64decode(re.search(r'"still":"([^"]+)"', s)[1]), np.uint8), 1); w = round(g('uv')[2] * g('w')); h = g('h')
    m = cv2.resize(im[:h // 2, w + 8:w + 8 + w // 2], (w, h)) / 255.; f = im[:, :w] * m + (1 - m) * np.array([150, 175, 195]); k = 400 / h; f = cv2.resize(f, None, fx=k, fy=k); c = np.full((400, W // 8, 3), (150, 175, 195), np.uint8); x = max((f.shape[1] - W // 8) // 2, 0); f = f[:, x:x + W // 8]; o = (W // 8 - f.shape[1]) // 2; c[:, o:o + f.shape[1]] = f; row.append(c)
R.append(np.hstack(row)); H = [15, 17.0, 17.83, 18.35, 18.7, 19.5]
pre = "faMenOut = () => 9; { const o = " + json.dumps(N) + "; FAM.men.forEach(M => { const i = o.indexOf(M.c.n); if (i < 0) { M.x = 60; M.c.lie = 0; M.st = 'off'; M.t = 1e9; M.c.at = 0; return; } M.st = 'here'; M.spot = 'q' + i; M.t = 1e9; M.cool = 1e9; M.gy = 0; M.x = (i - 3.5) * 1.12; M.z = -4.6; }); }"
V = {str(i): {"pos": [0, 1.25, 0], "look": [0, 1.02, -4.6], "hour": h, "t": 1.5, "pre": pre} for i, h in enumerate(H)}
p = subprocess.run([sys.executable, f'{ROOT}/tools/look/fa_men.py', 'fl', json.dumps(V)], env=dict(os.environ, W=str(W), H='520'), capture_output=True, text=True); print(p.stdout[-300:], p.stderr[-500:])
for i, h in enumerate(H): im = cv2.imread(f'/tmp/fl{i}.jpg'); cv2.putText(im, str(h), (8, 24), 0, .7, (255, 255, 255), 2); R.append(im)
cv2.imwrite(sys.argv[1], np.vstack(R))
