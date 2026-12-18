"""Read-only disposable browser reference: run existing Places builders with
temporary batches. This is not Claude's future replacement/export interface.
No source/runtime modifications; exact mesh topology, deterministic rerun
geometry, approximate flat material albedo for matched Blender studio tests.
"""
import argparse,json,pathlib,os
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parents[2]
JS=r"""()=>{
 const orig=Builder.prototype.add; const groups={};
 const B=new Builder();geRollSofa(B,0,0,Math.PI,2.3);
 const C=new Builder();geClubChair(C,0,0,Math.PI);
 const D=new Builder(),calls=[];
 const keep=new Set(['geGold','geGild','geDamC','geGoldM','geVoile']);
 // geWindows constructs its four curtain sets in stable source order, after
 // building all door frames. Capture only the first set (12 add operations).
 SB.add=function(g,m,mt,o){ if(keep.has(m.name))calls.push([g,m,mt,o]);return g;};
 try{geWindows();}finally{delete SB.add;}
 if(calls.length!==48)throw Error('Curtain call contract changed: '+calls.length);
 for(const args of calls.slice(0,12))orig.call(D,...args);
 const matNames={geVelB:'velBlush',geVelM:'velMust',geLacq:'geLegWood',geBrass:'geBrass',geDamC:'damaskC',geVoile:'sheer',geGoldM:'fringe',geGild:'gilt',geGold:'gilt'};
 for(const [name,b] of [['sofa_blush',B],['club_chair',C],['curtain_frenchdoor',D]]){
   const group=new THREE.Group();b.build(group,'reference');const batches=[];let all=[];
   for(const o of group.children){
     const g=o.geometry,m=o.material,pa=g.attributes.position,na=g.attributes.normal,uv=g.attributes.uv;
     let pos=Array.from(pa.array),normal=Array.from(na.array);
     // Curtain faces +Z in the source wall. Rotate to -Z locally. Origin
     // floor y=0 and centre of x/z footprint (same convention as new pieces).
     if(name==='curtain_frenchdoor')for(let i=0;i<pos.length;i+=3){pos[i]*=-1;pos[i+2]*=-1;normal[i]*=-1;normal[i+2]*=-1;}
     const ix=Array.from(g.index.array);for(let i=0;i<pos.length;i+=3)all.push(pos.slice(i,i+3));
     batches.push({slot:matNames[m.name]||m.name,source_material:m.name,color: m.color.toArray(),positions:pos,normals:normal,uv:Array.from(uv.array),indices:ix});
   }
   let min=[0,1,2].map(i=>Math.min(...all.map(p=>p[i]))),max=[0,1,2].map(i=>Math.max(...all.map(p=>p[i])));
   const center=[(min[0]+max[0])/2,0,(min[2]+max[2])/2];
   for(const b of batches)for(let i=0;i<b.positions.length;i++)b.positions[i]-=center[i%3];
   groups[name]={batches,bounds:{min:min.map((x,i)=>x-center[i]),max:max.map((x,i)=>x-center[i])},triangles:batches.reduce((v,b)=>v+b.indices.length/3,0),source:'existing builder in disposable flag-off Places page'};
 }
 return groups;
}"""
def main():
    p=argparse.ArgumentParser();p.add_argument('out');p.add_argument('--albedo-export');p.add_argument('--chromium',default=os.environ.get('CHROMIUM_PATH'));a=p.parse_args()
    with sync_playwright() as w:
        b=w.chromium.launch(executable_path=a.chromium or None,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
        pg=b.new_page(viewport={'width':640,'height':480});pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
        pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#eiffel');pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError',timeout=900000,polling=1000)
        if pg.evaluate('window.__qaError||null'):raise RuntimeError(pg.evaluate('window.__qaError'))
        d=pg.evaluate(JS);b.close()
    if a.albedo_export:
        geometry=json.loads(pathlib.Path(a.albedo_export).read_text());colors={m['material']:m['albedo'] for m in geometry['meshes']}
        for item in d.values():
            for batch in item['batches']:
                if batch['source_material'] in colors:batch['color']=colors[batch['source_material']]
    pathlib.Path(a.out).write_text(json.dumps(d,separators=(',',':')))
    print(json.dumps({k:{'bounds':v['bounds'],'triangles':v['triangles'],'slots':[b['slot'] for b in v['batches']]} for k,v in d.items()},indent=2))
if __name__=='__main__':main()
