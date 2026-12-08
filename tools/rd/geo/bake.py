#!/usr/bin/env python3
"""R3: offline DEM + Overpass JSON -> bounded, polar, scene-local JS data."""
import argparse, base64, hashlib, json, math, re
from pathlib import Path
import numpy as np
import rasterio as rio
from rasterio.transform import from_origin
from rasterio.warp import reproject, Resampling
from scipy.ndimage import map_coordinates
from pyproj import CRS, Transformer
from shapely.geometry import Polygon, LineString, Point, box
from shapely.ops import polygonize, unary_union
from PIL import Image, ImageDraw

ATTR_DEM='produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved'
ATTR_OSM='© OpenStreetMap contributors (ODbL), https://www.openstreetmap.org/copyright'
BUDGET=300000

def frame(lat,lon,bearing):
    crs=CRS.from_proj4(f'+proj=aeqd +lat_0={lat} +lon_0={lon} +datum=WGS84 +units=m +no_defs')
    t=Transformer.from_crs('EPSG:4326',crs,always_xy=True);b=math.radians(bearing);c,s=math.cos(b),math.sin(b)
    def to_xz(lon,lat):
        e,n=t.transform(lon,lat);return e*c-n*s,-e*s-n*c
    def to_en(x,z):return x*c-z*s,-x*s-z*c
    return crs,to_xz,to_en

def number(v):
    if v is None:return None
    m=re.fullmatch(r'\s*(\d+(?:\.\d+)?)\s*(m|ft|feet)?\s*',str(v))
    return float(m[1])*(.3048 if m[2] in ('ft','feet') else 1) if m else None

def features(doc,project,radius):
    clip=Point(0,0).buffer(radius,quad_segs=32);out=[];skips=0;used=set()
    def path(g):return [project(p['lon'],p['lat']) for p in g]
    def parts(g):
        if g.geom_type in ('MultiPolygon','MultiLineString','GeometryCollection','MultiPoint'):
            for v in g.geoms:yield from parts(v)
        elif not g.is_empty:yield g
    def emit(g,t,id):
        nonlocal skips
        if 'building' in t and t['building']!='no':
            kind='b';h=number(t.get('height'));levels=number(t.get('building:levels'));meta=[h if h is not None else (round(levels*3,2) if levels is not None else None),'tag' if h is not None else 'levels*3' if levels is not None else 'unknown',t.get('roof:shape'),levels]
        elif 'highway' in t:kind='r';meta=[number(t.get('width')),t['highway']]
        elif t.get('natural')=='tree':kind='t';meta=[number(t.get('height'))]
        elif t.get('natural') in ('water','coastline') or 'waterway' in t or t.get('landuse')=='reservoir':kind='w';meta=[t.get('waterway',t.get('natural','reservoir'))]
        elif t.get('leisure')=='park' or t.get('landuse') in ('forest','grass','recreation_ground','village_green') or t.get('natural')=='wood':kind='p';meta=[]
        else:return
        if not g.is_valid:g=g.buffer(0)
        g=g.intersection(clip).simplify(.6 if kind=='b' else 2,preserve_topology=True)
        # Integer decimetres; preserve polygon holes, explicit geom kind.
        def coords(q):return [[round(x*10),round(z*10)] for x,z in q]
        for q in parts(g):
            if q.geom_type=='Polygon':shape=['P',coords(q.exterior.coords),[coords(h.coords) for h in q.interiors]]
            elif q.geom_type=='LineString':shape=['L',coords(q.coords)]
            elif q.geom_type=='Point':shape=['T',[round(q.x*10),round(q.y*10)]]
            else:skips+=1;continue
            if kind=='b' and shape[0]!='P':skips+=1;continue
            out.append((float(q.distance(Point(0,0))),[kind,id,meta,shape]))
    for e in doc['elements']:
        if e['type']!='relation' or e.get('tags',{}).get('type')!='multipolygon':continue
        outer=[];inner=[]
        try:
            for m in e.get('members',[]):
                if m.get('type')!='way' or len(m.get('geometry',[]))<2:continue
                (inner if m.get('role')=='inner' else outer).append(LineString(path(m['geometry'])))
            polys=list(polygonize(unary_union(outer)));holes=list(polygonize(unary_union(inner)))
            if not polys:skips+=1;continue
            g=unary_union(polys).difference(unary_union(holes));emit(g,e.get('tags',{}),'rel'+str(e['id']))
            used.update(m['ref'] for m in e.get('members',[]) if m.get('type')=='way')
        except Exception:skips+=1
    for e in doc['elements']:
        t=e.get('tags',{});id=e['type']+str(e['id'])
        try:
            if e['type']=='node' and t.get('natural')=='tree':emit(Point(project(e['lon'],e['lat'])),t,id)
            elif e['type']=='way' and e['id'] not in used:
                p=path(e.get('geometry',[]));area=len(p)>=4 and p[0]==p[-1] and 'highway' not in t and t.get('natural')!='coastline' and 'waterway' not in t
                if len(p)>1:emit(Polygon(p) if area else LineString(p),t,id)
        except Exception:skips+=1
    return sorted(out,key=lambda x:(x[0],x[1][1])),skips

def bake(lat,lon,bearing,radius,y0,eye,dems,osm,out,name='RD_GEO',osm_radius=1500,angles=360,rings=128,step=30,dem_attribution=ATTR_DEM):
    if not re.fullmatch(r'[A-Za-z_$][\w$]*',name):raise ValueError('invalid JS name')
    if not (0<radius<=100000 and 0<osm_radius<=radius and 36<=angles<=720 and 4<=rings<=256 and step>0):raise ValueError('invalid radius/grid')
    crs,project,inv=frame(lat,lon,bearing);n=min(2049,max(17,math.ceil(2*radius/step)+3));pix=2*radius/(n-3);origin=-(n/2)*pix
    transform=from_origin(origin,-origin,pix,pix);grid=np.full((n,n),np.nan,np.float32)
    for file in dems:
        with rio.open(file) as ds:
            tmp=np.full_like(grid,np.nan);reproject(rio.band(ds,1),tmp,src_transform=ds.transform,src_crs=ds.crs,src_nodata=ds.nodata,dst_transform=transform,dst_crs=crs,dst_nodata=np.nan,resampling=Resampling.bilinear)
            mask=np.isfinite(tmp);grid[mask]=tmp[mask]
    # radial spacing quadratic for more detail near eye, 0..radius inclusive.
    rr=radius*(np.arange(rings)/(rings-1))**2;aa=np.arange(angles)*2*np.pi/angles
    x=np.sin(aa[:,None])*rr;z=-np.cos(aa[:,None])*rr;e,north=inv(x,z)
    def sample(e,north):return map_coordinates(grid,[(-origin-north)/pix-.5,(e-origin)/pix-.5],order=1,mode='constant',cval=np.nan)
    h=sample(e,north)-y0
    if not np.isfinite(h).all():raise ValueError(f'DEM coverage missing: {np.sum(~np.isfinite(h))}/{h.size} polar samples; no invented sea/terrain')
    offset=float(h.min());scale=max(.01,float(h.max()-offset)/65535);q=np.rint((h-offset)/scale).clip(0,65535).astype('<u2')
    horizon=np.degrees(np.arctan2(h[:,1:]-eye,rr[None,1:])).max(1)
    fs,skipped=features(osm,project,osm_radius)
    data={'lat':lat,'lon':lon,'bearing':bearing,'radius':radius,'osmRadius':osm_radius,'y0':y0,'eye':eye,'angles':angles,'rings':rings,'offset':offset,'scale':scale,'height':base64.b64encode(q.tobytes()).decode(),'horizon':np.round(horizon,2).tolist(),'featureUnits':'decimetres','attribution':[dem_attribution,ATTR_OSM],'features':[]}
    def encode():return 'const '+name+' = '+json.dumps(data,separators=(',',':'),ensure_ascii=True)+';\n'
    length=len(encode().encode()); omitted=0
    for _,f in fs:
        cost=len(json.dumps(f,separators=(',',':'),ensure_ascii=True).encode())+1
        if length+cost>BUDGET:omitted+=1;continue
        data['features'].append(f);length+=cost
    js=encode();assert len(js.encode())<=BUDGET,'terrain alone exceeds budget; reduce rings/angles'
    out.mkdir(parents=True,exist_ok=True);(out/'geo_data.js').write_text(js)
    # Hillshade in the local scene frame, same scale as vector overlay.
    view_r=osm_radius;axis=np.linspace(-view_r,view_r,640);xx,zz=np.meshgrid(axis,axis);ee,nn=inv(xx,zz);height=sample(ee,nn)
    dy,dx=np.gradient(np.nan_to_num(height,nan=y0),2*view_r/639);shade=np.clip((.8+.45*dx-.45*dy)/np.sqrt(1+dx*dx+dy*dy),.12,1)
    rgb=np.dstack((shade*168,shade*183,shade*154)).astype(np.uint8);im=Image.fromarray(rgb);draw=ImageDraw.Draw(im)
    def points(p):return [(round((a/10+view_r)/(2*view_r)*639),round((b/10+view_r)/(2*view_r)*639)) for a,b in p]
    cols={'b':'#dfb47e','r':'#f2e0af','w':'#6297bc','p':'#679455','t':'#245b31'}
    for kind,id,meta,shape in data['features']:
        if shape[0]=='P':draw.polygon(points(shape[1]),fill=cols[kind],outline='#333b34');[draw.polygon(points(hole),fill='#71806b') for hole in shape[2]]
        elif shape[0]=='L':draw.line(points(shape[1]),fill=cols[kind],width=2)
        else:
            x,z=points([shape[1]])[0];draw.ellipse((x-2,z-2,x+2,z+2),fill=cols[kind])
    draw.line((310,320,330,320),fill='red',width=2);draw.line((320,310,320,330),fill='red',width=2);im.save(out/'preview.png')
    stats={'bytes':len(js.encode()),'polarSamples':int(h.size),'quantizationMaxM':float(np.max(np.abs(h-(offset+q.astype(float)*scale)))),'features':len(data['features']),'omittedBudget':omitted,'invalidOrUnsupported':skipped,'originElevationM':float(h[0,0]+y0),'demInputs':[{'name':Path(p).name,'sha256':hashlib.file_digest(open(p,'rb'),'sha256').hexdigest()} for p in dems],'osmTimestamp':osm.get('osm3s',{}).get('timestamp_osm_base')}
    (out/'metrics.json').write_text(json.dumps(stats,indent=2));return stats

def main():
    p=argparse.ArgumentParser();p.add_argument('--lat',type=float,required=True);p.add_argument('--lon',type=float,required=True);p.add_argument('--bearing',type=float,required=True);p.add_argument('--radius',type=float,required=True);p.add_argument('--y0',type=float,required=True,help='absolute elevation of scene y=0; explicit');p.add_argument('--eye',type=float,default=1.6);p.add_argument('--dem',type=Path,nargs='+',required=True);p.add_argument('--osm',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--name',default='RD_GEO');p.add_argument('--osm-radius',type=float,default=1500);p.add_argument('--angles',type=int,default=360);p.add_argument('--rings',type=int,default=128);p.add_argument('--dem-attribution',default=ATTR_DEM);a=p.parse_args();print(json.dumps(bake(a.lat,a.lon,a.bearing,a.radius,a.y0,a.eye,a.dem,json.loads(a.osm.read_text()),a.out,a.name,a.osm_radius,a.angles,a.rings,dem_attribution=a.dem_attribution),indent=2))
if __name__=='__main__':main()
