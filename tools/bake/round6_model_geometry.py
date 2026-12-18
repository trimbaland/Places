"""R9 R6 original parametric furniture modelling, metre-scale Y-up/-Z front.
Generates indexed meshes and metric patch UV0; packs independent UV1 with the
same chart validation approach as the room bake. Requires numpy + xatlas.
"""
import argparse,json,math,pathlib
from collections import defaultdict
import numpy as np
import xatlas
from round6_atlas import repack_room
PI=math.pi
class Mesh:
    def __init__(self):self.p=[];self.f=[];self.uv=[];self._ids={}
    def patch(self,P,U,reverse=False):
        P=np.asarray(P);U=np.asarray(U);n,m,_=P.shape;ids=[]
        for p,uv in zip(P.reshape(-1,3),U.reshape(-1,2)):
            # Merge by position only inside each material; UV0 still stored per corner.
            key=tuple(np.round(p,7))
            if key not in self._ids:self._ids[key]=len(self.p);self.p.append(p.tolist())
            ids.append(self._ids[key])
        ids=np.array(ids).reshape(n,m)
        for i in range(n-1):
            for j in range(m-1):
                for q in (((i,j),(i+1,j),(i+1,j+1)),((i,j),(i+1,j+1),(i,j+1))):
                    if reverse:q=q[::-1]
                    f=[int(ids[k]) for k in q]
                    if len(set(f))<3:continue
                    vs=np.array([self.p[k] for k in f])
                    if np.linalg.norm(np.cross(vs[1]-vs[0],vs[2]-vs[0]))<1e-9:continue
                    self.f.append(f);self.uv.append([U[k].tolist() for k in q])
def metric(P):
    """Approximate geodesic metres along two patch axes (surface curvature
    prevents globally isometric UVs). Keep the second axis upright on textiles."""
    P=np.array(P);u=np.pad(np.cumsum(np.linalg.norm(np.diff(P,axis=1),axis=-1),axis=1),((0,0),(1,0)))
    v=np.pad(np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=-1),axis=0),((1,0),(0,0)))
    return np.stack([u,v],axis=-1)
def rotation(x=0,y=0,z=0):
    cx,sx=math.cos(x),math.sin(x);cy,sy=math.cos(y),math.sin(y);cz,sz=math.cos(z),math.sin(z)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
def rounded(M,center,size,r,detail=2,crown=.0,sag=0,rot=None):
    half=np.array(size)/2;core=half-np.minimum(r,half*.85)
    R=np.eye(3) if rot is None else rot
    def values(k):
        h=half[k];c=core[k];br=h-c
        return np.unique(np.r_[-h,-c,-c*.33,c*.33,c,h]) if detail==0 else np.unique(np.r_[-h,-c-br*.707,-c,np.linspace(-c,c,detail+2),c,c+br*.707,h])
    for axis in range(3):
        # On vertical faces use local y as textile v.
        cols,rows=([2,1] if axis==0 else [0,2] if axis==1 else [0,1])
        for s in (-1,1):
            P=[]
            for a in values(rows):
                row=[]
                for b in values(cols):
                    v=np.zeros(3);v[axis]=s*half[axis];v[rows]=a;v[cols]=b
                    base=np.clip(v,-core,core);d=v-base;rr=min(r,min(half)*.85)
                    v=base+d/np.linalg.norm(d)*rr
                    bulge=max(0,1-(a/half[rows])**2)*max(0,1-(b/half[cols])**2)
                    v[axis]+=s*crown*bulge
                    if axis==1 and s==1:v[axis]-=sag*bulge
                    row.append(R@v+center)
                P.append(row)
            P=np.asarray(P);test=np.cross(P[1,0]-P[0,0],P[1,1]-P[0,0]);normal=R[:,axis]*s
            M.patch(P,metric(P),np.dot(test,normal)<0)
def tube(M,path,r,n=8,closed=False):
    pp=np.array(path,dtype=float)
    if closed:pp=np.r_[pp,pp[:1]]
    P=[]
    for i,p in enumerate(pp):
        tangent=pp[min(i+1,len(pp)-1)]-pp[max(0,i-1)];tangent/=max(np.linalg.norm(tangent),1e-9)
        up=np.array([0.,1.,0.]) if abs(tangent[1])<.92 else np.array([1.,0.,0.])
        a=np.cross(tangent,up);a/=max(np.linalg.norm(a),1e-9);b=np.cross(tangent,a)
        P.append([p+r*(math.cos(t)*a+math.sin(t)*b) for t in np.linspace(0,2*PI,n+1)])
    P=np.asarray(P);M.patch(P,metric(P),True)
def ring_path(cx,cy,cz,w,d,rad,steps=6):
    pts=[]
    for k in range(4):
        a=k*PI/2;ox=(w/2-rad)*math.cos(a+PI/4)*math.sqrt(2);oz=(d/2-rad)*math.sin(a+PI/4)*math.sqrt(2)
        pts.extend([[cx+ox+rad*math.cos(t),cy,cz+oz+rad*math.sin(t)] for t in np.linspace(a,a+PI/2,steps,endpoint=True)])
    return pts
def lathe(M,x,z,profile,n=14):
    P=np.array([[[x+r*math.cos(t),y,z+r*math.sin(t)] for t in np.linspace(0,2*PI,n+1)] for y,r in profile])
    M.patch(P,metric(P),False)
def arms(M,side,x,w,depth,h,lod):
    # Flared base and fully rounded longitudinal roll. Scroll embroidery is
    # actual piping in the roll face; no hard end cap.
    rounded(M,[side*x,.49,0],[w,.36,depth-.035],.06,1 if lod else 2,crown=.008)
    seg=12 if lod else 24;zvals=np.array([-1,-.995,-.97,-.89,-.7,0,.7,.89,.97,.995,1])*depth/2
    if lod:zvals=zvals[[0,2,4,5,6,8,10]]
    P=[]
    for z in zvals:
        end=abs(z)/(depth/2);rr=1 if end<.89 else (.015 if end>.999 else .65 if end>.99 else .92)
        P.append([[side*x+(.108 if w>.18 else .084)*rr*math.cos(t),h+.102*rr*math.sin(t),z] for t in np.linspace(0,2*PI,seg+1)])
    P=np.array(P);M.patch(P,metric(P),False)
    if not lod:
        path=[[side*x+(.019+.058*t)*math.cos(2*PI*1.15*t),h+(.019+.058*t)*math.sin(2*PI*1.15*t),-depth/2-.002+(.058*t)**2*.15] for t in np.linspace(0,1,26)]
        tube(M,path,.0038,6)
def seating(kind,lod):
    m=defaultdict(Mesh);sofa=kind=='sofa_blush';U=m['velBlush' if sofa else 'velMust'];W=2.30 if sofa else .82;D=.92 if sofa else .84;n=2 if sofa else 1;nb=3 if sofa else 1;dt=0 if lod else 2
    rounded(U,[0,.28,0],[W-.018,.29,D],.048,dt,crown=.006)
    rounded(U,[0,.67,.35 if sofa else .31],[W-.10,.47,.20],.065,dt,crown=.008,rot=rotation(x=-.08))
    for k in range(n):
        cw=(W-(.40 if sofa else .225))/n;cx=(k-(n-1)/2)*cw
        rounded(U,[cx,.50,-.075],[cw-.017,.145,D-.24],.055,dt,crown=.014,sag=.007)
        if not lod:tube(U,ring_path(cx,.486,-.075,cw-.028,D-.26,.075),.0035,6,True)
    for k in range(nb):
        cw=(W-(.45 if sofa else .18))/nb;cx=(k-(nb-1)/2)*cw
        rounded(U,[cx,.77,.215],[cw-.02,.45,.22],.07,dt,crown=.015,rot=rotation(x=-.20))
        if not lod:
            points=ring_path(0,0,0,cw-.04,.42,.075,5)
            # transform rounded rectangular welt to the upright front plane
            p=[rotation(x=-.20)@np.array([v[0],v[2],-.095])+[cx,.77,.215] for v in points];tube(U,p,.003,6,True)
    for side in [-1,1]:arms(U,side,W/2-(.105 if sofa else .09),.20 if sofa else .16,D-.01,.70 if sofa else .65,lod)
    cushion=m['damaskC']
    for k in ([-1,1] if sofa else [1]):
        cx=k*(W/2-.40) if sofa else -.01;R=rotation(x=-.34,z=k*.18)
        rounded(cushion,[cx,.73 if sofa else .69,.055],[.39 if sofa else .34,.40 if sofa else .32,.115],.05,dt,crown=.012,rot=R)
        if not lod:
            pp=[R@np.array([v[0],v[2],-.041])+[cx,.73 if sofa else .69,.055] for v in ring_path(0,0,0,.365 if sofa else .315,.375 if sofa else .295,.07,5)]
            tube(cushion,pp,.003,5,True)
    for x in [-W/2+.09,W/2-.09]:
        for z in [-D/2+.09,D/2-.09]:
            lathe(m['geLegWood'],x,z,[(0.012,0.018),(.035,.020),(.067,.027),(.107,.024),(.14,.033),(.155,0)],8 if lod else 14)
            lathe(m['geBrass'],x,z,[(0,0),(.001,.024),(.009,.026),(.018,.023),(.02,.016)],8 if lod else 14)
    return m
def curtain(lod):
    m=defaultdict(Mesh);w=2.14;h=2.91
    def drape(slot,side,width,z0,height,pleats,sheer=False):
        n=(14 if lod else 24) if sheer else (18 if lod else 30);k=(9 if lod else 15) if sheer else (12 if lod else 23)
        P=[]
        for t in np.linspace(0,1,k):
            # t=0 hem; hem subtly pools, pinch near tieback and at heading.
            gather=.80-.31*math.exp(-((t-.35)/.16)**2)+.12*t
            gather-=.21*math.exp(-((1-t)/.055)**2)
            cx=side*(.78+.04*math.sin(PI*t));row=[]
            for u in np.linspace(-.5,.5,n):
                ph=2*PI*pleats*(u+.5)+.52*math.sin(PI*t+u*2.4)+.14*math.sin(13*u)
                amp=(.025 if sheer else .058)*(.62+.38*(1-t)+.18*math.exp(-((1-t)/.045)**2))*(.86+.14*math.cos(u*11+2*t))
                x=cx+u*width*gather+side*.02*math.sin(PI*t)
                y=t*height+.016*(1-t)**8*(.5+.5*math.cos(ph))
                z=z0+amp*(math.cos(ph)+.2*math.cos(2*ph))-.028*math.exp(-t/.035)
                row.append([x,y,z])
            P.append(row)
        P=np.asarray(P);m[slot].patch(P,metric(P),False)
    for side in [-1,1]:
        drape('damaskC',side,.63,-.04,h,5);drape('sheer',side,.47,.055,h-.03,5,True)
        path=[[side*.80+.21*math.cos(t),1.01+.012*math.sin(2*t),-.025+.062*math.sin(t)] for t in np.linspace(0,2*PI,10 if lod else 20,endpoint=False)]
        tube(m['fringe'],path,.012,5 if lod else 7,True)
        lathe(m['fringe'],side*.94,-.09,[(.80,.011),(.82,.024),(.89,.013),(.97,.009),(1.02,.006)],8 if lod else 12)
    P=[]
    for t in np.linspace(0,1,5 if lod else 9):
        row=[]
        for x in np.linspace(-1.04,1.04,27 if lod else 57):
            sag=.085*(.5+.5*math.cos(3*PI*x/1.04));y=2.94-t*(.34+sag)
            row.append([x,y,-.075+.032*math.cos(x*2*PI/.14)*(1-.3*t)])
        P.append(row)
    P=np.asarray(P);m['damaskC'].patch(P,metric(P),True)
    edge=P[-1];tube(m['fringe'],edge,.011,5 if lod else 7)
    if not lod:
        for x,y,z in edge[::2]:
            lathe(m['fringe'],x,z,[(y-.045,.003),(y-.038,.006),(y-.008,.005),(y,.003)],6)
    rounded(m['gilt'],[0,2.98,.015],[w,.13,.22],.012,0 if lod else 1,crown=.0)
    return m
def fit(m,bounds):
    pp=np.concatenate([np.asarray(v.p) for v in m.values()]);lo=pp.min(0);hi=pp.max(0)
    target_lo=np.array(bounds['min']);target_hi=np.array(bounds['max']);target_lo[1]=0
    factor=(target_hi-target_lo)/(hi-lo)
    for M in m.values():
        M.p=((np.asarray(M.p)-lo)*factor+target_lo).tolist()
        # Recompute metric UV0 per original patch's triangle scale approximately
        # after fitting. Retain continuity and textile direction with median
        # physical/UV edge ratios rather than resetting each triangle.
        P=np.asarray(M.p);F=np.asarray(M.f);UV=np.asarray(M.uv);u=[];v=[]
        for a,b in [(0,1),(1,2),(2,0)]:
            d=UV[:,a]-UV[:,b];l=np.linalg.norm(P[F[:,a]]-P[F[:,b]],axis=-1)
            sel=(abs(d[:,0])>1e-5)&(abs(d[:,1])<abs(d[:,0])*.15);u.extend((l[sel]/abs(d[sel,0])).tolist())
            sel=(abs(d[:,1])>1e-5)&(abs(d[:,0])<abs(d[:,1])*.15);v.extend((l[sel]/abs(d[sel,1])).tolist())
        if u:UV[:,:,0]*=float(np.median(u))
        if v:UV[:,:,1]*=float(np.median(v))
        M.uv=UV.tolist()
def atlas(m,target):
    a=xatlas.Atlas();slots=list(m)
    for k in slots:
        M=m[k];a.add_mesh(np.asarray(M.p,'float32'),np.asarray(M.f,'uint32'))
    c=xatlas.ChartOptions();c.fix_winding=True;p=xatlas.PackOptions();p.resolution=1016;p.padding=4;p.texels_per_unit=1/target*1.15;p.bilinear=True;p.max_chart_size=1000
    a.generate(c,p);pos={k:np.asarray(m[k].p) for k in slots};entries=[]
    for i,k in enumerate(slots):
        vm,ix,uv=a[i];aa,cc=a.get_mesh_vertex_assignment(i);assert np.array_equal(vm[ix],np.asarray(m[k].f))
        uv=(uv*np.array([a.width,a.height])+4)/1024
        for t,fi in enumerate(ix):
            entries.append({'batch':k,'triangle':t,'source_indices':vm[fi].tolist(),'uv2_corners':uv[fi].tolist(),'chart':str(i)+':'+str(cc[fi[0]]),'target_m':target})
    pages=repack_room('model',entries,pos);assert len(pages)==1,('part needs more than one UV1 page',len(pages))
    for k in slots:m[k].uv1=[None]*len(m[k].f)
    for e in pages[0]['corners']:m[e['batch']].uv1[e['triangle']]=e['uv2_corners']
    from round6_encode import raster
    _,report=raster(pages[0],pos);assert not any(report[k] for k in ('overlap_texels','triangles_cw','degenerate_uv_triangles','padding_conflicting_texels','max_axis_target_violations')),report
    return report
def main():
    p=argparse.ArgumentParser();p.add_argument('reference');p.add_argument('out');a=p.parse_args();ref=json.loads(pathlib.Path(a.reference).read_text());output={}
    for key,old in ref.items():
        output[key]={}
        for lod in [0,1]:
            m=curtain(lod) if key.startswith('curtain') else seating(key,lod)
            fit(m,old['bounds']);report=atlas(m,.02 if key.startswith('curtain') else .01)
            output[key][str(lod)]={'meshes':{k:{'positions':v.p,'faces':v.f,'uv0':v.uv,'uv1':v.uv1} for k,v in m.items()},'uv_report':report,'triangles':sum(len(v.f) for v in m.values()),'bounds':old['bounds']}
            print(key,lod,output[key][str(lod)]['triangles'],report,flush=True)
    pathlib.Path(a.out).write_text(json.dumps(output,separators=(',',':')))
if __name__=='__main__':main()
