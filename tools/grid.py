import sys
from PIL import Image
out = sys.argv[1]; ims = [Image.open(p) for p in sys.argv[2:]]
w, h = ims[0].size; q = Image.new('RGB', (w * len(ims) + 8 * (len(ims) - 1), h), 'white')
for i, im in enumerate(ims): q.paste(im.resize((w, h)), (i * (w + 8), 0))
q.save(out, quality=86)
