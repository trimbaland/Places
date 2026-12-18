"""A4 remodel: preserve original furniture envelopes and exact chandelier bulb
centres; CC0 Poly Haven source portions where they match; original parametric
modelling otherwise. Input captures from round6_a4_reference.py. Requires
numpy, pillow, fast_simplification, xatlas. No source textures shipped.
"""
import argparse,json,math,pathlib,hashlib
from collections import defaultdict
import numpy as np
from PIL import Image
import fast_simplification
from round6_model_geometry import Mesh,metric,rounded,lathe,tube,ring_path,rotation,fit
import round6_cc0_model
import round6_a4_atlas
from round6_a4_atlas import repack_room,safe_atlas
round6_cc0_model.repack_room=repack_room
from round6_cc0_model import metric_uv0
PI=math.pi
def add(M,P,F):
 P=np.asarray(P);F=np.asarray(F);offset=len(M.p)
 M.p.extend(P.tolist());M.f.extend((F+offset).tolist());M.uv.extend(np.zeros((len(F),3,2)).tolist())
def compact(P,F):
 ix,inv=np.unique(F.ravel(),return_inverse=True);return P[ix],inv.reshape(-1,3)
def simplify(P,F,count):
 P,F=compact(np.asarray(P),np.asarray(F));F=F[np.unique(np.sort(F,axis=1),axis=0,return_index=True)[1]]
 if len(F)>count:P,F=fast_simplification.simplify(P.astype('float64'),F.astype('int32'),target_count=count,agg=7)
 return P,F
def old_slot(m,b,slot=None):
 P=np.array(b['positions']).reshape(-1,3);F=np.array(b['indices']).reshape(-1,3);add(m[slot or b['slot']],P,F)
def clean(m):
 for M in m.values():
  P=np.asarray(M.p);F=np.asarray(M.f);area=np.linalg.norm(np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]),axis=1)/2
  F=F[area>1e-8];F=F[np.unique(np.sort(F,axis=1),axis=0,return_index=True)[1]];P,F=compact(P,F);M.p=P.tolist();M.f=F.tolist();M.uv=np.zeros((len(F),3,2)).tolist()
def bed(lod):
 m=defaultdict(Mesh);d=0 if lod else 2
 # Silk base with gently undulating tailored skirt, mattress and linen crown.
 rounded(m['geSilkO'],[0,.20,0],[2.01,.40,2.12],.035,d,crown=.007)
 # Paneled lacquer headboard, gold bead and convex upholstered panel.
 rounded(m['geLacq'],[0,1.05,1.015],[2.15,1.28,.095],.018,d)
 rounded(m['geGoldM'],[0,1.05,.963],[2.035,1.16,.023],.009,d)
 rounded(m['geSilkO'],[0,1.05,.946],[1.985,1.11,.055],.025,d,crown=.014)
 # Welt and topper, large cloth folds down the sides, deliberately not a flat box.
 rounded(m['geBed'],[0,.545,-.005],[1.93,.30,2.04],.097,d,crown=.018)
 rounded(m['geBed'],[0,.705,-.275],[1.97,.12,1.52],.047,d,crown=.015,sag=.004)
 for x in [-1,1]:
  P=[]
  for t in np.linspace(0,1,6 if lod else 11):
   row=[]
   for z in np.linspace(-1.02,.45,14 if lod else 29):
    xx=x*(.965+.022*np.sin(PI*t)+.010*t*np.sin(z*24)+.003*np.sin(z*53)*t)
    row.append([xx,.718-.21*t+.012*t*np.cos(z*17),z])
   P.append(row)
  P=np.array(P);m['geBed'].patch(P,metric(P),x>0)
 # Foot drape with natural wave and soft pooling at its downturn.
 P=np.array([[[x,.718-t*.20+.014*t*np.cos(x*24),-1.025-.015*np.sin(PI*t)-.014*t*np.cos(x*21)] for x in np.linspace(-.98,.98,20 if lod else 36)] for t in np.linspace(0,1,6 if lod else 11)])
 m['geBed'].patch(P,metric(P),True)
 tube(m['geGoldM'],[[-.96,.761,.37],[0,.785,.37],[.96,.761,.37]],.004,6)
 # Pillow front panel is an organic superellipsoid with pointed corners and
 # shallow seam depression; real perimeter piping on the high detail version.
 def pillow(slot,c,size,R):
  U=m[slot];w,h,dep=np.array(size)/2
  u=np.linspace(0,2*PI,16 if lod else 28)
  rings=np.linspace(-1,1,9 if lod else 15);P=[]
  for t in rings:
   rr=max(0,1-t*t)**.42
   P.append([R@np.array([w*rr*np.sign(np.cos(a))*abs(np.cos(a))**.56,h*rr*np.sign(np.sin(a))*abs(np.sin(a))**.62,dep*t*(1-.12*abs(np.sin(2*a)))])+c for a in u])
  P=np.array(P);U.patch(P,metric(P),True)
  if not lod:
   path=[R@np.array([w*np.sign(np.cos(a))*abs(np.cos(a))**.56,h*np.sign(np.sin(a))*abs(np.sin(a))**.62,0])+c for a in u[:-1]]
   tube(U,path,.0034,5,True)
 for s in [-1,1]:
  pillow('geBed',np.array([s*.47,1.048,.725]),(.68,.66,.205),rotation(x=.13,z=-s*.028))
  pillow('geBed',np.array([s*.45,.928,.49]),(.70,.49,.19),rotation(x=.48,z=s*.02))
 pillow('geSilkO',np.array([0,.86,.31]),(1.0,.30,.15),rotation(x=.60))
 pillow('geDamC',np.array([.02,.91,.27]),(.36,.36,.13),rotation(x=.45,z=.06))
 # Silk runner follows the mattress and hangs naturally over both sides.
 P=[]
 for u in np.linspace(-1,1,27 if lod else 49):
  row=[]
  for z in np.linspace(-.91,-.41,8 if lod else 15):
   x=np.sign(u)*min(abs(u)*1.12,1.035);t=max(0,(abs(u)-.85)/.15)
   row.append([x,.78-.23*t**1.4+.004*math.sin(z*42+u*9),z+.007*math.sin(u*25)])
  P.append(row)
 P=np.array(P);m['geSilkO'].patch(P,metric(P),True)
 for edge in [P[:,0],P[:,-1]]:tube(m['geGoldM'],edge,.003,5 if lod else 6)
 return m
def fold(lod,old):
 m=defaultdict(Mesh);w=old['bounds']['max'][0];z=old['bounds']['max'][2];h=old['bounds']['max'][1]
 for slot,flip,yt in [('geLinenW',False,.006),('geBed',True,h-.014)]:
  P=[]
  for t in np.linspace(0,1,7 if lod else 14):
   row=[]
   for s in np.linspace(0,1,7 if lod else 14):
    x=-w+2*w*t;zz=z-2*z*(s*(1-t))
    if flip:x=-x;zz=-zz
    y=yt+.006*math.sin(PI*t)*math.sin(PI*s)+(.010 if flip else .001)*math.sin(PI*t)
    row.append([x,y,zz])
   P.append(row)
  P=np.array(P);m[slot].patch(P,metric(P),False)
 path=[[x,h-.006+.003*math.sin(t*PI),-z+2*z*t] for t,x in zip(np.linspace(0,1,13 if lod else 25),np.linspace(-w,w,13 if lod else 25))]
 tube(m['geGoldM'],path,.004,6)
 return m
def fireplace(lod):
 m=defaultdict(Mesh);U=m['geMarble'];d=0 if lod else 1
 # Original opening 1.12 m wide x .81 high. Negative Z is room-facing.
 rounded(U,[0,.005,0],[1.86,.025,.60],.008,d)
 for s in [-1,1]:
  x=s*.67
  rounded(U,[x,.55,.12],[.22,1.045,.36],.009,d)
  rounded(U,[x,.085,-.07],[.27,.145,.15],.012,d)
  rounded(U,[x,.95,-.073],[.265,.135,.15],.012,d)
  # Rounded pilaster with linear reeds and acanthus-like scallops.
  rounded(U,[x,.52,-.091],[.122,.76,.088],.013,d)
  for i in range(-2,3):
   xx=x+i*.018;tube(U,[[xx,.18,-.137],[xx,.49,-.14],[xx,.86,-.137]],.006,6)
  for a in [-1,1]:
   tube(U,[[x+a*.09,.92,-.147],[x+a*.065,.94,-.16],[x+a*.03,.98,-.155],[x,.99,-.147]],.007,6)
 rounded(U,[0,.935,.115],[1.12,.245,.36],.012,d)
 rounded(U,[0,1.055,.085],[1.48,.055,.40],.012,d)
 rounded(U,[0,1.112,.09],[1.54,.052,.415],.012,d)
 rounded(U,[0,1.142,.09],[1.56,.040,.42],.012,d)
 # restrained Louis XVI central rosette and fluted frieze
 for s in [-1,1]:
  tube(U,[[s*t,.934-.035*math.sin(PI*t/.46),-.079-.01*math.sin(PI*t/.46)] for t in np.linspace(.045,.46,9 if lod else 21)],.007,6)
 for a in np.linspace(0,2*PI,8,endpoint=False):
  tube(U,[[.065*t*math.cos(a),.94+.045*t*math.sin(a),-.083-.008*math.sin(PI*t)] for t in np.linspace(.2,1,5)],.006,5)
 return m
def commode(lod):
 m=defaultdict(Mesh);d=0 if lod else 1
 rounded(m['geOak'],[0,.50,.012],[1.18,.67,.48],.017,d)
 rounded(m['geMarble'],[0,.853,0],[1.23,.054,.54],.014,d)
 rounded(m['geGoldM'],[0,.816,0],[1.205,.012,.515],.004,d)
 for z in [-.205,.205]:
  for x in [-.54,.54]:
   lathe(m['geGold'],x,z,[(0,.009),(.012,.016),(.025,.015),(.085,.019),(.14,.027),(.17,.029)],8 if lod else 12)
 for k in range(3):
  y=.205+k*.206+.09
  rounded(m['geMarq'],[0,y,-.239],[1.10,.177,.025],.010,d,crown=.003)
  tube(m['geGoldM'],[[-.542,y-.080,-.253],[-.542,y+.080,-.253],[.542,y+.080,-.253],[.542,y-.080,-.253]],.0045,5,True)
  for s in [-1,1]:
   x=s*.30
   # original glass knobs on gilt escutcheons: tapered oval pull rather than painted line
   p=np.array([[x+.051*math.cos(t),y+.023*math.sin(t),-.267-.009*math.sin(t)] for t in np.linspace(0,2*PI,8 if lod else 16,endpoint=False)])
   tube(m['geGold'],p,.006,5,True)
   rounded(m['geCrysH'],[x,y,-.274],[.027,.028,.016],.008,0)
 for s in [-1,1]:
  x=s*.582
  rounded(m['geGold'],[x,.52,-.228],[.025,.60,.027],.008,d)
  for y in [.21,.76]:
   tube(m['geGold'],[[x+.015*math.sin(t*PI),y+.045*t,-.254-.007*math.sin(t*PI)] for t in np.linspace(0,1,8)],.007,6)
 return m
def tub(lod):
 m=defaultdict(Mesh)
 # Continuous thick rolled lip and smoothly sloping inner basin. Original
 # bathtub rim height remains 0.62 to keep tray and taps aligned.
 prof=[(0,.00),(0,.73),(.018,.81),(.055,.90),(.12,.925),(.23,.947),(.36,.97),(.50,.99),(.56,1),(.59,.997),(.607,.985),(.617,.965),(.62,.94),(.616,.915),(.603,.898),(.583,.888),(.55,.884),(.44,.87),(.32,.82),(.22,.73),(.168,.60),(.146,.36),(.143,.0)]
 if lod:prof=prof[::2]+[prof[-1]]
 N=32 if lod else 72
 P=np.array([[[.888*r*math.cos(t),y,.37*r*math.sin(t)] for t in np.linspace(0,2*PI,N+1)] for y,r in prof])
 m['gePorc'].patch(P,metric(P),False)
 for y,rr in [(.034,.849),(.065,.902)]:
  tube(m['geGold'],[[.888*rr*math.cos(t),y,.37*rr*math.sin(t)] for t in np.linspace(0,2*PI,N,endpoint=False)],.005,6 if lod else 8,True)
 return m
def bergere(lod,src,tex):
 m=defaultdict(Mesh);o=src[0];P=np.asarray(o['P'])[:,[0,2,1]];F=np.asarray(o['F'])[:,[0,2,1]];V=np.asarray(o['UV'])
 assert hashlib.sha256(pathlib.Path(tex).read_bytes()).hexdigest()=='db30fc9ab61ac50c91ab7573583d2855a2910df1ecade02b89e3e8ab8d4e4c2d', 'Armchair classification texture changed'
 im=np.asarray(Image.open(tex).convert('RGB'));H,W=im.shape[:2];t=V.mean(1);rgb=im[np.clip(((1-t[:,1])*H).astype(int),0,H-1),np.clip((t[:,0]*W).astype(int),0,W-1)]
 cloth=rgb.mean(1)>112
 for slot,sel in [('geGold',~cloth),('geDamC',cloth)]:
  f=F[sel];p,f=simplify(P,f,int(len(f)*(.33 if lod else 1)));add(m[slot],p,f)
 rounded(m['geVelM'],[0,.65,.17],[.36,.34,.13],.047,0 if lod else 2,crown=.013,rot=rotation(x=-.26,z=.10))
 return m
def chandelier(lod,src,old):
 m=defaultdict(Mesh)
 # Exact original ceiling rose, wax and bulb mesh. Keep bulbs, dynamic halo
 # coordinates and point light separate from decorative asset; these slots
 # are comparison geometry only and must not be drawn twice.
 for b in old['batches']:
  if b['slot'] in ('geCeil','geWax','geBulb','geCrysH'):old_slot(m,b)
 o=src[0];P=np.asarray(o['P'])[:,[0,2,1]];F=np.asarray(o['F'])[:,[0,2,1]]
 groups=sorted(o['groups'],key=len,reverse=True);height=old['bounds']['max'][1];big='salon' in old['name'];yc=height-(.84 if big else .95)
 # CC0 turned brass central column (largest connected solid) adapted to
 # engine's existing low and high arm elevations.
 core,cf=simplify(P,F[groups[0]],220 if lod else 780)
 lo=core.min(0);hi=core.max(0);core=(core-(lo+hi)/2)*[.82,.60,.82];core[:,1]+=yc+.16;add(m['geGold'],core,cf)
 lathe(m['geGold'],0,0,[(yc+.31,.025),(yc+.40,.016),(height-.05,.009),(height-.04,.045)],8 if lod else 16)
 # Glass drip pan component supplied by CC0 geometry. Replicate at original
 # arm endpoints, and do not move the old mesh bulbs.
 pan_ids=next(g for g in groups if len(g)==400)
 pan,pf=simplify(P,F[pan_ids],40 if lod else 130)
 pan-=((pan.min(0)+pan.max(0))/2)
 pan/=np.ptp(pan,axis=0)
 if big:
  yk=yc+.62
  tube(m['geGold'],[[.17*math.cos(t),yk,.17*math.sin(t)] for t in np.linspace(0,2*PI,24 if lod else 48,endpoint=False)],.012,6 if lod else 8,True)
  # slender chains connecting original pendant strands to the crown.
  for k in range(8):
   a=k*2*PI/8;cs,sn=math.cos(a),math.sin(a)
   tube(m['geGold'],[[cs*(.17+(.42-.17)*t),yk+(yc+.06-yk)*t-.12*math.sin(PI*t),sn*(.17+(.42-.17)*t)] for t in np.linspace(0,1,9 if lod else 17)],.0022,4 if lod else 5)
 for tier,(n,r,yy,off) in enumerate([(8,.42,yc,0)]+([(6,.27,yc+.30,.5)] if big else [])):
  for k in range(n):
   a=(k+off)*2*PI/n;cs,sn=math.cos(a),math.sin(a);R=rotation(y=-a)
   path=[]
   for t in np.linspace(0,1,9 if lod else 19):
    x=.04+(r-.04)*t;y=yy-.10*math.sin(PI*t)+(.05 if tier==0 else .02)*t
    path.append([cs*x,y,sn*x])
   tube(m['geGold'],path,.010 if tier else .012,5 if lod else 8)
   # Secondary decorative curl, profile following brass arm; source pan
   # replaces the boxy geometric cup.
   if not lod:
    curl=[[cs*(r-.13+.065*math.cos(t)),yy-.038+.065*math.sin(t),sn*(r-.13+.065*math.cos(t))] for t in np.linspace(-PI*.25,PI*1.55,17)]
    tube(m['geGold'],curl,.0055,6)
   y=yy+(.065 if tier==0 else .035)
   z=pan*np.array([.082 if tier==0 else .068,.024,.082 if tier==0 else .068])+[cs*r,y,sn*r]
   add(m['geGold'],z,pf)
 return m
def main():
 p=argparse.ArgumentParser();p.add_argument('ref');p.add_argument('out');p.add_argument('ccdir');p.add_argument('--atlas-density',type=float,default=1.005);p.add_argument('--pieces',nargs='+',default=['bergere','commode','bed','bed_turndown','chimneypiece','tub','chandelier_salon','chandelier_bedroom']);a=p.parse_args()
 round6_a4_atlas.ATLAS_DENSITY=a.atlas_density
 refs=json.load(open(a.ref));cc=pathlib.Path(a.ccdir);out=json.load(open(a.out)) if pathlib.Path(a.out).exists() else {}
 for name in a.pieces:
  old=refs[name];old['name']=name;out[name]={}
  for lod in [0,1]:
   if name=='bed':m=bed(lod)
   elif name=='bed_turndown':m=fold(lod,old)
   elif name=='chimneypiece':m=fireplace(lod)
   elif name=='commode':m=commode(lod)
   elif name=='tub':m=tub(lod)
   elif name=='bergere':m=bergere(lod,json.load(open(cc/'ArmChair_01-geometry.json')),cc/'ArmChair_01/textures/Armchair_01_diff_1k.jpg')
   else:m=chandelier(lod,json.load(open(cc/'Chandelier_03-geometry.json')),old)
   clean(m)
   # Chandelier positions are intentionally not fitted: retained bulbs/rose
   # already establish the exact source bounds, and must not move.
   if not name.startswith('chandelier'):fit(m,old['bounds'])
   clean(m)
   budgets={'bed':(9000,3200),'commode':(4900,1650),'chimneypiece':(5000,1650),'tub':(5300,1700),'bed_turndown':(1500,500),'chandelier_salon':(13000,4500),'chandelier_bedroom':(9000,3100)}
   if name in budgets:
    limit=budgets[name][lod];total=sum(len(v.f) for v in m.values())
    # Budget movable geometry after reserving the original bulbs, whose
    # precise positions belong to the existing light/halo rig. Keep the
    # ceiling rose and wax intact as well: QEM tore the thin rose rim.
    protected_slots={'geBulb','geWax','geCeil'} if name.startswith('chandelier') else set()
    protected=sum(len(m[k].f) for k in protected_slots)
    movable=total-protected
    for slot,M in m.items():
     n=len(M.f);count=max(12,int(n*max(0,limit-protected)/max(1,movable)))
     if total<=limit or n<=count or slot in protected_slots:continue
     P=np.asarray(M.p);F=np.asarray(M.f)
     if name.startswith('chandelier') and slot=='geCrysH':
      # The central octahedral pendant is only 8 faces. QEM can collapse
      # it entirely and change the anchor/bounds. Separate it FIRST, then
      # simplify the other glass; never add a duplicate over reduced faces.
      tri=P[F];pendant=(np.linalg.norm(tri[:,:,[0,2]],axis=2).max(1)<.065)&(tri[:,:,1].max(1)<.145)
      assert int(pendant.sum())==8
      pp,pf=compact(P,F[pendant]);P,F=simplify(P,F[~pendant],max(12,count-len(pf)))
      F=np.concatenate([F,pf+len(P)]);P=np.concatenate([P,pp])
     else:P,F=simplify(P,F,count)
     M.p=P.tolist();M.f=F.tolist();M.uv=np.zeros((len(F),3,2)).tolist()
   if name=='commode' and lod:fit(m,old['bounds'])
   clean(m);target=.01
   if name=='bed':
    # At 1 cm the complete bed fails a single 1024 page. Keep two
    # co-located sub-assets and independent lightmap pages rather than
    # reducing density. Same shared origin as the full bed.
    for group,slots in [('bed_frame',('geSilkO','geGoldM','geLacq')),('bed_bedding',('geBed','geDamC'))]:
     part={k:m[k] for k in slots};report=safe_atlas(part,target);uv={k:metric_uv0(v) for k,v in part.items()}
     bounds=np.concatenate([v.p for v in part.values()]);actual={'min':bounds.min(0).tolist(),'max':bounds.max(0).tolist()}
     out.setdefault(group,{})[str(lod)]={'meshes':{k:{'positions':v.p,'faces':v.f,'uv0':v.uv,'uv1':v.uv1} for k,v in part.items()},'uv_report':report,'metric_uv0':uv,'triangles':sum(len(v.f) for v in part.values()),'bounds':actual}
     print(group,lod,out[group][str(lod)]['triangles'],report,flush=True)
    continue
   report=safe_atlas(m,target);uv={k:metric_uv0(v) for k,v in m.items()}
   bounds=np.concatenate([v.p for v in m.values()]);actual={'min':bounds.min(0).tolist(),'max':bounds.max(0).tolist()}
   out[name][str(lod)]={'meshes':{k:{'positions':v.p,'faces':v.f,'uv0':v.uv,'uv1':v.uv1} for k,v in m.items()},'uv_report':report,'metric_uv0':uv,'triangles':sum(len(v.f) for v in m.values()),'bounds':actual}
   print(name,lod,out[name][str(lod)]['triangles'],report,flush=True)
  if name=='bed':
   out.pop('bed',None)
   fr=out['bed_frame']['0'];be=out['bed_bedding']['0']
   out['bed_review']={'0':{'meshes':{**fr['meshes'],**be['meshes']},'triangles':fr['triangles']+be['triangles'],'bounds':old['bounds']}}
  pathlib.Path(a.out).write_text(json.dumps(out,separators=(',',':')))
if __name__=='__main__':main()
