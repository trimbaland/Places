import sys
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]; ims = [Image.open(f) for f in files]; w = 247; h = int(ims[0].height * w / ims[0].width); cols = min(4, len(ims)); rows = (len(ims) + cols - 1) // cols
S = Image.new('RGB', (cols * w, rows * h))
for i, im in enumerate(ims): S.paste(im.resize((w, h)), ((i % cols) * w, (i // cols) * h))
S.save(out); print(out, S.size)
