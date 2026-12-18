"""Read-only A4 source-piece captures. No runtime changes.
The snippets are verbatim slices of the existing builders; only the selected
static piece is replayed, without the decorative/dynamic surroundings.
"""
import argparse,json,pathlib,os
from playwright.sync_api import sync_playwright
from round6_piece_reference import ROOT
JS=r"""(snippets)=>{
 const orig=Builder.prototype.add, items={};
 const M=MATS;
 function capture(name,fn,ry=0,keep=null,upper=false){
   const rec=[];Builder.prototype.add=function(g,m,mt,o){if(!keep||keep.includes(m.name))rec.push([g,m,mt,o]);return g;};
   try{fn()}finally{Builder.prototype.add=orig;}
   const B=new Builder();for(const a of rec)orig.call(B,...a);
   const group=new THREE.Group();B.build(group,'reference');const batches=[];let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
   const R=new THREE.Matrix4().makeRotationY(ry),p=new THREE.Vector3(),n=new THREE.Vector3();
   for(const o of group.children){
     const g=o.geometry,m=o.material,pa=g.attributes.position,na=g.attributes.normal,uv=g.attributes.uv,pos=[],norm=[];
     for(let i=0;i<pa.count;i++){p.fromBufferAttribute(pa,i).applyMatrix4(R);n.fromBufferAttribute(na,i).transformDirection(R);pos.push(...p.toArray());norm.push(...n.toArray());for(let a=0;a<3;a++){lo[a]=Math.min(lo[a],p.getComponent(a));hi[a]=Math.max(hi[a],p.getComponent(a));}}
     batches.push({slot:m.name,source_material:m.name,color:m.color.toArray(),positions:pos,normals:norm,uv:Array.from(uv.array),indices:Array.from(g.index.array)});
   }
   const c=[(lo[0]+hi[0])/2,lo[1],(lo[2]+hi[2])/2];
   for(const b of batches)for(let i=0;i<b.positions.length;i++)b.positions[i]-=c[i%3];
   const anchor=new THREE.Vector3(...c).applyMatrix4(new THREE.Matrix4().makeRotationY(-ry)).toArray();
   items[name]={batches,bounds:{min:lo.map((x,i)=>x-c[i]),max:hi.map((x,i)=>x-c[i])},anchor_world:anchor,source_to_local_yaw:ry,ceiling_anchor:upper,triangles:batches.reduce((s,b)=>s+b.indices.length/3,0)};
 }
 const evalSnippet=(s)=>eval('(()=>{const B=SB,M=MATS,bx=GE.seatBed[0],zw=4.4,Ba=GE.bath;'+s+'})()');
 capture('bergere',()=>geBergere(new Builder(),0,0,0,Math.PI,{uph:M.geDamC,cushion:M.geVelM}));
 capture('commode',()=>geCase(new Builder(),0,0,Math.PI,1.2,.5,.88,{drawers:3}));
 capture('bed',()=>evalSnippet(snippets.bed));
 capture('bed_turndown',()=>evalSnippet(snippets.fold));
 capture('chimneypiece',()=>evalSnippet(snippets.fire),Math.PI/2,['geMarble']);
 capture('tub',()=>evalSnippet(snippets.tub));
 capture('chandelier_salon',()=>geChandelier(new Builder(),0,0,GE.H,'geChand',true),0,null,true);
 capture('chandelier_bedroom',()=>geChandelier(new Builder(),0,0,GE.H,'geChand',false),0,null,true);
 const calls=[];SB.add=function(g,m,mt,o){if(['geGold','geGild','geDamC','geGoldM','geVoile'].includes(m.name))calls.push([g,m,mt,o]);return g;};
 try{geWindows()}finally{delete SB.add;}
 if(calls.length!==48)throw Error('curtain call contract '+calls.length);
 for(let i=0;i<4;i++){capture('curtain_set_'+(i+1),()=>{const B=new Builder();for(const a of calls.slice(i*12,(i+1)*12))B.add(...a)},i===2?-Math.PI/2:Math.PI)}
 return items;
}"""
def main():
 p=argparse.ArgumentParser();p.add_argument('out');p.add_argument('--chromium',default=os.environ.get('CHROMIUM_PATH'));p.add_argument('--albedo-export');a=p.parse_args()
 s=(ROOT/'src/88_ge_furnish.js').read_text()
 snippets={'bed':s.split('// the bed:',1)[1].split('\n',1)[1].split('// the turn-down',1)[0], 'fold':s.split('// the turn-down',1)[1].split('\n  { const W',1)[1].split('    { const yf',1)[0], 'fire':s.split('// the chimneypiece',1)[1].split('\n',1)[1].split('    P(planeUV(1.24',1)[0]+'}', 'tub':s.split('// the tub:',1)[1].split('\n',1)[1].split('    const fz',1)[0]+'}'}
 snippets['fold']='{ const W'+snippets['fold']+'}'
 with sync_playwright() as w:
  b=w.chromium.launch(executable_path=a.chromium or None,args=['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'])
  pg=b.new_page(viewport={'width':640,'height':480});pg.route('**/three.min.js',lambda r:r.fulfill(path=str(ROOT/'vendor/three.min.js'),content_type='application/javascript'))
  pg.goto((ROOT/'dist/bar-da-praia.html').as_uri()+'?qa#eiffel');pg.wait_for_function('window.__qa && window.__qa.ready || window.__qaError',timeout=900000,polling=1000)
  if pg.evaluate('window.__qaError||null'):raise RuntimeError(pg.evaluate('window.__qaError'))
  d=pg.evaluate(JS,snippets);b.close()
 if a.albedo_export:
  colors={m['material']:m['albedo'] for m in json.load(open(a.albedo_export))['meshes']}
  for it in d.values():
   for batch in it['batches']:
    if batch['slot'] in colors:batch['color']=colors[batch['slot']]
 # Both sub-assets retain the same bed-local origin / full-envelope
 # reference; the reviewer checks their combined envelope separately.
 for key,slots in [('bed_frame',('geSilkO','geGoldM','geLacq')),('bed_bedding',('geBed','geDamC'))]:
  batches=[b for b in d['bed']['batches'] if b['slot'] in slots]
  d[key]={**d['bed'],'batches':batches,'triangles':sum(len(b['indices'])//3 for b in batches)}
 pathlib.Path(a.out).write_text(json.dumps(d,separators=(',',':')))
 print(json.dumps({k:{'bounds':v['bounds'],'anchor':v['anchor_world'],'triangles':v['triangles'],'slots':[b['slot'] for b in v['batches']]} for k,v in d.items()},indent=2))
if __name__=='__main__':main()
