"""Deterministic R3 tests: no network and no actual place data."""
import json,tempfile,math
from pathlib import Path
import numpy as np
import rasterio as rio
from rasterio.transform import from_origin
from pyproj import Transformer,Geod
from bake import frame,bake,features,BUDGET

def test(out):
    lat,lon,bearing=48.8637,2.2934,173
    crs,project,inv=frame(lat,lon,bearing);back=Transformer.from_crs(crs,'EPSG:4326',always_xy=True)
    g=Geod(ellps='WGS84');a,b,_=g.fwd(lon,lat,bearing,1000);x,z=project(a,b)
    assert abs(x)<.001 and abs(z+1000)<.001,(x,z)
    a,b,_=g.fwd(lon,lat,bearing+90,1000);x,z=project(a,b);assert abs(x-1000)<.001 and abs(z)<.001
    out.mkdir(parents=True,exist_ok=True)
    N=241;pix=10;tr=from_origin(-1205,1205,pix,pix);y,x=np.mgrid[0:N,0:N];e=(x+.5)*pix-1205;n=1205-(y+.5)*pix
    height=(50+.012*e+.016*n+10*np.exp(-((e+250)**2+(n-300)**2)/50000)).astype('float32')
    dem=out/'fixture.tif'
    with rio.open(dem,'w',driver='GTiff',height=N,width=N,count=1,dtype='float32',crs=crs,transform=tr) as ds:ds.write(height,1)
    def ll(x,z):
        e,n=inv(x,z);lo,la=back.transform(e,n);return {'lon':lo,'lat':la}
    def way(i,t,pts):return {'type':'way','id':i,'tags':t,'geometry':[ll(*p) for p in pts]}
    osm={'elements':[way(1,{'building':'yes','height':'12 m','roof:shape':'gabled'},[(-80,-150),(-30,-150),(-30,-100),(-80,-100),(-80,-150)]),way(2,{'highway':'residential','width':'5'},[(-800,0),(800,0)]),way(3,{'building':'yes','building:levels':'3'},[(80,-150),(140,-150),(140,-100),(80,-100),(80,-150)]),{'type':'node','id':4,'tags':{'natural':'tree'},**ll(100,50)},way(5,{'building':'yes'},[(900,900),(930,900),(930,930),(900,930),(900,900)])]}
    (out/'osm.json').write_text(json.dumps(osm));stats=bake(lat,lon,bearing,900,50,1.6,[dem],osm,out/'result',osm_radius=500,step=10,dem_attribution='SYNTHETIC TEST ONLY')
    d=json.loads((out/'result/geo_data.js').read_text().split(' = ',1)[1].rstrip(';\n'));assert len(d['features'])==4 and stats['bytes']<=BUDGET and stats['quantizationMaxM']<=.0051
    assert any(f[2][:2]==[9.0,'levels*3'] for f in d['features'] if f[0]=='b')
    assert abs(stats['originElevationM']-float(height[120,120]))<.05
    try:bake(lat,lon,bearing,2000,50,1.6,[dem],osm,out/'bad',osm_radius=500,step=10,dem_attribution='SYNTHETIC TEST ONLY');raise AssertionError('missing coverage accepted')
    except ValueError as e:assert 'coverage missing' in str(e)
    print('PASS',json.dumps(stats))
if __name__=='__main__':
    import sys
    test(Path(sys.argv[1]) if len(sys.argv)>1 else Path(tempfile.mkdtemp()))
