#!/usr/bin/env python3
"""R3 network acquisition orchestration. No baking or production changes."""
import json, subprocess, sys, time
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3]
def main():
    presets=json.loads((ROOT/'rd/R3/presets.json').read_text())
    out=ROOT/'rd/R3/source';out.mkdir(parents=True,exist_ok=True)
    results=[]
    for p in presets:
        dest=out/p['id']
        cmd=[sys.executable,str(ROOT/'tools/rd/geo/fetch.py'),'--lat',str(p['lat']),'--lon',str(p['lon']),'--radius',str(p['radius']),'--osm-radius',str(p['osmRadius']),'--out',str(dest.relative_to(ROOT))]
        try:
            run=subprocess.run(cmd,cwd=ROOT,timeout=1200,check=False)
            status='complete' if run.returncode==0 else 'incomplete'
        except subprocess.TimeoutExpired:status='timeout'
        files=[f for f in dest.glob('*') if f.is_file() and f.suffix!='.part']
        results.append({'id':p['id'],'status':status,'files':len(files),'bytes':sum(f.stat().st_size for f in files)})
        (out/'batch.json').write_text(json.dumps(results,indent=2)+'\n')
        if p is not presets[-1]:time.sleep(15)
    print(json.dumps(results,indent=2))
    return 0 if all(x['status']=='complete' for x in results) else 1
if __name__=='__main__':sys.exit(main())
