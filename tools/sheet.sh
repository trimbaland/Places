#!/bin/bash
# Render a set of views of one place into a single sheet (one boot for all of them).
# usage: PLACE=country tools/sheet.sh PREFIX '{"seat":{"seat":"main","hour":15.5},"win":{"spot":"dr-window","rel":30}}' [cols]
#   -> /tmp/PREFIX<name>.jpg for each view and /tmp/PREFIXsheet.jpg. Env: W, H (default 640x480; 412x860 = phone), PRE (JS run before each render).
cd "$(dirname "$0")/.." && tools/build.sh | tail -1
W=${W:-640} H=${H:-480} timeout 1500 python3 tools/rv2.py "${PLACE:?set PLACE}" "$1" "$2" 2>&1 | grep -v "^shot"
python3 - "$1" "$2" "${3:-2}" <<'PY'
import sys, json
from PIL import Image
pre, views, cols = sys.argv[1], json.loads(sys.argv[2]), int(sys.argv[3])
ims = [Image.open(f'/tmp/{pre}{n}.jpg') for n in views]; w, h = ims[0].size; rows = (len(ims) + cols - 1) // cols
s = Image.new('RGB', (w * cols, h * rows))
for k, i in enumerate(ims): s.paste(i, ((k % cols) * w, (k // cols) * h))
s.save(f'/tmp/{pre}sheet.jpg', quality=84); print('sheet', f'/tmp/{pre}sheet.jpg', s.size)
PY
