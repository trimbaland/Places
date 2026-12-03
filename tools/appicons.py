# The installable app's icons (v58): an arched opening in a whitewashed wall onto a sunset over the sea.
# Writes app/icon-192.png, app/icon-512.png and app/icon-maskable-512.png (the art keeps inside the maskable safe circle).
# Run once (needs Pillow); build.py only copies the files, so the static host's build needs no Pillow.
import os, math
from PIL import Image, ImageDraw, ImageFilter
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); OUT = os.path.join(ROOT, 'app'); os.makedirs(OUT, exist_ok=True)
S = 1024
def lerp(a, b, t): return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))
def ramp(stops, t):
    for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
        if t <= t1: return lerp(c0, c1, (t - t0) / max(t1 - t0, 1e-6))
    return stops[-1][1]
img = Image.new('RGB', (S, S))
px = img.load()
# the wall: warm whitewash, a touch darker towards the bottom
for y in range(S):
    c = ramp([(0, (244, 236, 224)), (1, (226, 212, 194))], y / S)
    for x in range(S): px[x, y] = c
# the opening: a round-headed arch, centred, inside the maskable safe zone
aw, ax0, top, bot = 0.44 * S, 0.28 * S, 0.2 * S, 0.8 * S
r = aw / 2; cx = ax0 + r; spring = top + r; hz = 0.6 * S
def inside(x, y): return ax0 <= x <= ax0 + aw and ((y >= spring and y <= bot) or (y < spring and (x - cx) ** 2 + (y - spring) ** 2 <= r * r))
sky = [(0, (22, 34, 78)), (0.45, (96, 70, 132)), (0.78, (226, 120, 104)), (1, (250, 178, 104))]
sea = [(0, (58, 70, 110)), (1, (16, 40, 60))]
for y in range(int(top) - 2, int(bot) + 2):
    for x in range(int(ax0) - 2, int(ax0 + aw) + 2):
        if not inside(x, y): continue
        if y < hz: c = ramp(sky, (y - top) / (hz - top))
        else:
            t = (y - hz) / (bot - hz); c = ramp(sea, t)
            # the sun's path on the water
            k = max(0.0, 1 - abs(x - cx) / (r * (0.18 + 0.5 * t))) * (0.5 + 0.5 * math.sin(y * 0.55)) * (1 - t) ** 1.5
            c = lerp(c, (255, 196, 120), min(1.0, k * 0.9))
        px[x, y] = c
d = ImageDraw.Draw(img)
# the sun, half set
sr = 0.07 * S; d.pieslice([cx - sr, hz - sr, cx + sr, hz + sr], 180, 360, fill=(255, 214, 140))
# the reveal's shade down the left jamb and under the arch head, and a sill
sh = Image.new('L', (S, S), 0); sd = ImageDraw.Draw(sh)
sd.rectangle([ax0, spring, ax0 + 0.045 * S, bot], fill=90)
sh = sh.filter(ImageFilter.GaussianBlur(18)); mask = Image.new('L', (S, S), 0); mp = mask.load()
for y in range(S):
    for x in range(int(ax0) - 2, int(ax0 + aw) + 2):
        if inside(x, y): mp[x, y] = 255
from PIL import ImageChops
img = Image.composite(Image.new('RGB', (S, S), (10, 14, 30)), img, ImageChops.multiply(sh, mask).point(lambda v: int(v * 0.55)))
d = ImageDraw.Draw(img); d.rectangle([ax0 - 0.04 * S, bot, ax0 + aw + 0.04 * S, bot + 0.035 * S], fill=(206, 190, 170))
for n, sz in (('icon-512.png', 512), ('icon-192.png', 192), ('icon-maskable-512.png', 512)):
    img.resize((sz, sz), Image.LANCZOS).save(os.path.join(OUT, n), optimize=True)
print('wrote', OUT)
