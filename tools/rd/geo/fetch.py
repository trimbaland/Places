#!/usr/bin/env python3
"""Acquisition only. Run on a network-enabled machine; never at Places runtime."""
import argparse,json,math,time
from pathlib import Path
from pyproj import Geod
import requests

S3='https://copernicus-dem-30m.s3.amazonaws.com'
OVERPASS='https://overpass-api.de/api/interpreter'
def bounds(lat,lon,r):
    g=Geod(ellps='WGS84');p=[g.fwd(lon,lat,b,r)[:2] for b in range(360)]
    xs,ys=zip(*p)
    if max(xs)-min(xs)>180:raise ValueError('antimeridian not supported')
    return min(ys),min(xs),max(ys),max(xs)
def tile_name(lat,lon):
    return f'Copernicus_DSM_COG_10_{"N" if lat>=0 else "S"}{abs(lat):02d}_00_{"E" if lon>=0 else "W"}{abs(lon):03d}_00_DEM'
def query(b):
    q=','.join(f'{v:.7f}' for v in b)
    filters=['["building"]','["highway"]','["natural"~"^(water|coastline|wood)$"]','["waterway"]','["landuse"~"^(reservoir|forest|grass|recreation_ground|village_green)$"]','["leisure"="park"]']
    return '[out:json][timeout:120];('+''.join(f'{k}{f}({q});' for k in ('way','relation') for f in filters)+f'node["natural"="tree"]({q}););out geom;'
def acquire(lat,lon,radius,osm_radius,out):
    out.mkdir(parents=True,exist_ok=True);s=requests.Session();s.headers['User-Agent']='Places-RD-geo-offline/1.0'
    b=bounds(lat,lon,radius+100);tiles=[];missing=[]
    for y in range(math.floor(b[0]),math.floor(b[2])+1):
        for x in range(math.floor(b[1]),math.floor(b[3])+1):
            n=tile_name(y,x);p=out/(n+'.tif');url=f'{S3}/{n}/{n}.tif'
            if not p.exists():
                with s.get(url,stream=True,timeout=(20,120)) as res:
                    if res.status_code in (403,404):missing.append(n);continue
                    res.raise_for_status();tmp=p.with_suffix('.part')
                    try:
                        with tmp.open('wb') as f:
                            for chunk in res.iter_content(1<<20):f.write(chunk)
                        tmp.replace(p)
                    finally:tmp.unlink(missing_ok=True)
            tiles.append(str(p))
    q=query(bounds(lat,lon,osm_radius));(out/'overpass.ql').write_text(q)
    osm=out/'osm.json'
    if not osm.exists():
        for attempt in range(3):
            try:
                res=s.post(OVERPASS,data={'data':q},timeout=(20,150));res.raise_for_status();d=res.json()
                if d.get('remark') or 'elements' not in d:raise RuntimeError('Overpass incomplete: '+str(d.get('remark')))
                tmp=osm.with_suffix('.part');tmp.write_text(json.dumps(d,separators=(',',':')));tmp.replace(osm);break
            except (requests.RequestException,ValueError,RuntimeError) as e:
                if attempt==2:raise
                print('Overpass retry',attempt+1,str(e),flush=True);time.sleep(30*(attempt+1))
    report={'lat':lat,'lon':lon,'radius':radius,'osmRadius':osm_radius,'demFiles':tiles,'missingTiles':missing,'osmFile':str(osm),'acquiredUTC':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'warning':'Missing tile is not automatically sea. Verify coverage and provide documented ocean zeros or better DEM before bake.'}
    (out/'acquisition.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
    if missing:raise SystemExit('Missing DEM tiles: resolve before baking (do not invent terrain)')
def main():
    p=argparse.ArgumentParser();p.add_argument('--lat',type=float,required=True);p.add_argument('--lon',type=float,required=True);p.add_argument('--radius',type=float,required=True);p.add_argument('--osm-radius',type=float,default=1500);p.add_argument('--out',type=Path,required=True);a=p.parse_args();acquire(a.lat,a.lon,a.radius,a.osm_radius,a.out)
if __name__=='__main__':main()
