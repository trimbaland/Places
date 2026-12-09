#!/usr/bin/env python3
"""Generate a self-contained audition HTML for phone/offline use."""
from pathlib import Path
import argparse
ROOT=Path(__file__).resolve().parents[2]
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);a=p.parse_args()
html=(ROOT/'tools/rd/audition.html').read_text()
js=(ROOT/'src/18_rd_sound.js').read_text()
a.out.parent.mkdir(parents=True,exist_ok=True)
ac=(ROOT/'src/18_rd_acoustics.js').read_text()
html=html.replace('<script src="../../src/18_rd_acoustics.js"></script>','<script>\n'+ac.replace('</script','<\\/script')+'\n</script>')
a.out.write_text(html.replace('<script src="../../src/18_rd_sound.js"></script>','<script>\n'+js.replace('</script','<\\/script')+'\n</script>'))
print(a.out)
