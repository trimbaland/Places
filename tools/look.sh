#!/bin/bash
# usage: tools/look.sh PREFIX  (VIEW=table for the seated view) -> Capri at night/sunset/day/twilight, tiled into /tmp/PREFIX_sheet.jpg
ROOT="$(cd "$(dirname "$0")/.." && pwd)"; cd "$ROOT"
tools/build.sh | tail -1
P=$1; V=${VIEW:-wide}
if [ "$V" = wide ]; then POS='"pos":[-0.6,1.5,0.2],"look":[-0.4,1.2,-30]'; else POS='"spot":"cp-table"'; fi
W=960 H=720 timeout 1200 python3 tools/rv2.py capri ${P}_ "{\"night\":{$POS,\"rel\":${NREL:-75}},\"sunset\":{$POS,\"rel\":${SREL:--5}},\"day\":{$POS,\"hour\":15},\"twi\":{$POS,\"rel\":${TREL:-22}}}" 2>&1 | grep -v "^shot"
python3 -c "
from PIL import Image
ims=[Image.open('/tmp/${P}_'+n+'.jpg') for n in ['night','sunset','day','twi']]
w,h=ims[0].size; s=Image.new('RGB',(w*2,h*2))
for k,i in enumerate(ims): s.paste(i,((k%2)*w,(k//2)*h))
s.save('/tmp/${P}_sheet.jpg',quality=86)"
