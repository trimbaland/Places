# The Crimson Room's guests, cut from pictures Ollie already made: the cafe sheet (art/cafe.js, seated, without their chairs and tables)
# and the liner sheet (art/liner.js, evening dress). -> art/crguests.js. usage: python3 tools/tex/cr_guests.py
# Polygons are in cafe atlas pixels x2; `hip` is what stands over the stool, `foot` the floor line. 410 of them to the metre.
import re, io, json, base64, os, cv2
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'art')
def sheet(n):
    m = re.search(r'base64,([A-Za-z0-9+/=]+)', open(os.path.join(R, n + '.js')).read()); return Image.open(io.BytesIO(base64.b64decode(m[1]))).convert('RGBA')
cafe, liner = sheet('cafe'), sheet('liner'); O = 580
P = {
 'creamL': (765, 560, [(740,50),(870,50),(868,165),(842,195),(850,245),(890,232),(903,215),(926,215),(926,256),(905,260),(872,282),(835,294),(822,300),(822,312),(905,316),(950,430),(952,508),(908,508),(882,538),(882,562),(802,562),(806,395),(716,388),(690,312),(706,250),(735,165),(740,120)]),
 'navyR': (1170, 560, [(1080,50),(1195,50),(1195,150),(1222,210),(1234,290),(1212,372),(1120,392),(1094,402),(1096,562),(1006,562),(1004,540),(975,514),(975,400),(1010,316),(1085,312),(1090,296),(1060,290),(1010,284),(1006,256),(1062,262),(1100,220),(1120,160),(1080,130)]),
 'greyL': (1400, 560, [(1405,5),(1520,5),(1512,130),(1530,195),(1512,200),(1516,232),(1548,240),(1552,262),(1530,272),(1500,274),(1456,278),(1452,296),(1560,308),(1590,370),(1528,470),(1534,538),(1505,548),(1500,562),(1428,562),(1430,395),(1350,394),(1315,370),(1332,220),(1345,140),(1410,95)]),
 'creamR': (1790, 560, [(1680,35),(1795,35),(1795,120),(1826,180),(1840,272),(1842,340),(1822,376),(1750,384),(1735,500),(1712,562),(1662,562),(1626,518),(1598,420),(1640,312),(1730,302),(1735,280),(1690,274),(1622,270),(1618,196),(1652,196),(1652,238),(1680,232),(1690,160),(1680,130)]),
 'rustL': (120, O+556, [(130,O+45),(245,O+45),(242,O+160),(215,O+190),(252,O+250),(272,O+238),(304,O+238),(304,O+290),(252,O+292),(208,O+296),(206,O+310),(292,O+330),(290,O+385),(240,O+478),(264,O+530),(238,O+545),(238,O+560),(135,O+560),(140,O+392),(66,O+368),(46,O+300),(60,O+215),(95,O+145),(132,O+120)]),
 'navyL2': (520, O+556, [(408,O+50),(512,O+50),(510,O+125),(570,O+165),(592,O+260),(582,O+300),(560,O+378),(505,O+392),(482,O+402),(490,O+560),(394,O+560),(374,O+524),(400,O+480),(355,O+390),(355,O+335),(440,O+318),(440,O+298),(395,O+293),(340,O+292),(340,O+238),(372,O+238),(392,O+252),(440,O+175),(412,O+150)]),
 'silverL': (780, O+556, [(762,O+2),(890,O+2),(880,O+112),(930,O+116),(930,O+150),(905,O+165),(890,O+190),(876,O+215),(915,O+228),(945,O+226),(968,O+234),(966,O+250),(918,O+252),(864,O+258),(860,O+300),(945,O+314),(970,O+455),(925,O+462),(932,O+528),(908,O+558),(845,O+558),(850,O+375),(826,O+400),(725,O+374),(698,O+315),(716,O+205),(745,O+130),(765,O+95)]),
 'rustR': (1790, O+525, [(1712,O+80),(1815,O+80),(1812,O+150),(1850,O+190),(1858,O+232),(1826,O+245),(1812,O+300),(1808,O+372),(1740,O+372),(1712,O+385),(1706,O+440),(1775,O+480),(1768,O+522),(1695,O+522),(1670,O+370),(1680,O+315),(1752,O+304),(1752,O+290),(1690,O+278),(1684,O+242),(1700,O+245),(1738,O+190),(1715,O+150)]) }
out, big = [], cafe.resize((cafe.width * 2, cafe.height * 2), Image.LANCZOS)
def spill(a):   # green left on the edges by the keyed backdrop
    g = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2])); a[..., 1] = g; return a
for n, (hip, foot, pts) in P.items():
    m = Image.new('L', big.size, 0); ImageDraw.Draw(m).polygon(pts, fill=255); m = m.filter(ImageFilter.GaussianBlur(1.2)); a = np.asarray(big).astype(float); a[..., 3] *= np.asarray(m) / 255.
    xs = [p[0] for p in pts]; ys = [p[1] for p in pts]; b = (min(xs) - 4, max(0, min(ys) - 2), max(xs) + 4, min(big.height, foot)); im = Image.fromarray(spill(a)[b[1]:b[3], b[0]:b[2]].round().astype(np.uint8), 'RGBA')
    out.append((n, im, (b[3] - b[1]) / (335. if n == 'rustR' else 410.), (hip - b[0]) / (b[2] - b[0])))
for n, src, h in (('fur', 'fur', 1.74), ('couple', 'couple', 1.84), ('dinner', 'dinner', 1.84)):
    d = json.loads(re.search(r'"r": (\{.*?\})', open(os.path.join(R, 'liner.js')).read())[1])[src]; W, H = liner.size; im = liner.crop((round(d[0] * W), round((1 - d[3]) * H), round(d[2] * W), round((1 - d[1]) * H))); bb = im.getchannel('A').point(lambda v: 255 if v > 60 else 0).getbbox(); out.append((n, im.crop(bb), h, 0.5))
# pack in shelves, 6 px apart; colour pushed into the empty texels so mips do not darken the edges
W = 1024; x = y = 6; row = 0; pos = {}
for n, im, h, c in sorted(out, key=lambda o: -o[1].height):
    if x + im.width + 6 > W: x, y, row = 6, y + row + 6, 0
    pos[n] = (x, y); x += im.width + 6; row = max(row, im.height)
H = (y + row + 6 + 63) // 64 * 64; A = Image.new('RGBA', (W, H)); r = {}
for n, im, h, c in out: px, py = pos[n]; A.paste(im, (px, py)); r[n] = [px / W, 1 - (py + im.height) / H, (px + im.width) / W, 1 - py / H, round(im.width / im.height, 4), round(h, 3), round(c, 3)]
a = np.asarray(A).astype(float); al = a[..., 3:] / 255; col = a[..., :3] * al; w = al.copy(); acc, wa = col.copy(), w.copy()
for s in (2, 5, 12): 
    f = lambda q: cv2.blur(q, (2 * s + 1, 2 * s + 1)).reshape(q.shape)
    c2, w2 = f(col), f(w); k = (wa < 0.02); acc = np.where(k, c2, acc); wa = np.where(k, w2, wa)
rgb = np.where(al > 0.02, a[..., :3], acc / np.maximum(wa, 1e-3)); A = Image.fromarray(np.dstack([rgb, a[..., 3]]).clip(0, 255).astype(np.uint8), 'RGBA'); b = io.BytesIO(); A.save(b, 'WEBP', quality=84, method=6, exact=True)
open(os.path.join(R, 'crguests.js'), 'w').write("// made by tools/tex/cr_guests.py from Ollie's cafe and liner sheets\nartSheet(" + json.dumps({'id': 'crguests', 'r': r})[:-1] + ', "img": "data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode() + '"});\n')
bg = Image.new('RGBA', A.size, (110, 70, 70, 255)); bg.alpha_composite(A); bg.convert('RGB').save('/tmp/crguests.png'); print(A.size, len(b.getvalue()) // 1024, 'KB')
