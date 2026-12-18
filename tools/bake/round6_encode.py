"""R9 R6: validate page UVs and independently encode page/group float maps.
The manifest is for Claude's future schema3 loader, intentionally does not
overwrite src/135_ge_bake_data.js (Round 5 shader accepts only five maps).
"""
import argparse,hashlib,json,pathlib,sys,time
import numpy as np
from PIL import Image
from scipy.ndimage import maximum_filter,minimum_filter,distance_transform_edt
from round6_atlas import raw
GROUPS=('sky','sunA','sunG','sunS','chandelier','lamps','bed','bath','terrace')
def raster(page,position,write_dir=None):
    N=page['size'];cov=np.zeros((N,N),np.uint16);labels=np.zeros((N,N),np.int32)
    ident={};signs=[];density=[];targets=[];stretch=[];edge=1e9;invalid=0
    for e in page['corners']:
        U=np.asarray(e['uv2_corners'],np.float64);P=position[e['batch']][e['source_indices']].astype('float64')
        if not np.isfinite(U).all() or U.min()<0 or U.max()>1:raise ValueError('invalid UV '+str(e))
        label=ident.setdefault(e['chart'],len(ident)+1)
        e1,e2=P[1]-P[0],P[2]-P[0];D=np.stack((U[1]-U[0],U[2]-U[0]),axis=1)
        det=float(np.linalg.det(D));signs.append(det)
        if abs(det)<1e-14:invalid+=1;continue
        A=np.linalg.norm(np.cross(e1,e2));density.append(float(np.sqrt(A/abs(det))/N));targets.append(e['target_m'])
        J=np.stack([e1,e2],axis=1)@np.linalg.inv(D)/N
        stretch.append(float(np.linalg.svd(J,compute_uv=False)[0]))
        t=U*N;edge=min(edge,float(np.minimum(t,N-t).min()));t[:,1]=N-t[:,1]
        lo=np.maximum(np.floor(t.min(0)).astype(int),0);hi=np.minimum(np.ceil(t.max(0)).astype(int),N)
        x,y=np.meshgrid(np.arange(lo[0],hi[0])+.5,np.arange(lo[1],hi[1])+.5)
        a,b,c=t;v=b-a;w=c-a;d=v[0]*w[1]-v[1]*w[0];xx=x-a[0];yy=y-a[1]
        ss=(xx*w[1]-yy*w[0])/d;zz=(v[0]*yy-v[1]*xx)/d
        hit=(ss>1e-8)&(zz>1e-8)&(ss+zz<1-1e-8)
        sl=np.s_[lo[1]:hi[1],lo[0]:hi[0]];cov[sl]+=hit;labels[sl][hit]=label
    m=cov>0;targets=np.asarray(targets);density=np.asarray(density);stretch=np.asarray(stretch)
    # Rasterized chart interior separation: an occupied texel center with
    # another chart within a Chebyshev radius of four is a padding conflict.
    # This is conservative (diagonal distance can exceed four).
    mx=maximum_filter(labels,size=9,mode='constant',cval=0)
    mn=minimum_filter(np.where(m,labels,2**30),size=9,mode='constant',cval=2**30)
    near=m&((mx!=labels)|(mn!=labels))
    result={'id':page['id'],'room':page['room'],'triangles':len(page['corners']),'charts':len(ident),'coverage':float(m.mean()),
       'overlap_texels':int((cov>1).sum()),'triangles_ccw':int(sum(s>0 for s in signs)),'triangles_cw':int(sum(s<0 for s in signs)),'degenerate_uv_triangles':invalid,
       'padding_conflicting_texels':int(near.sum()),'atlas_edge_padding_px':edge,
       'texel_m_area_p50':float(np.median(density)) if len(density) else None,'texel_m_area_max':float(density.max()) if len(density) else None,
       'texel_m_max_axis_p99':float(np.percentile(stretch,99)) if len(stretch) else None,
       'area_target_violations':int((density>targets*1.001).sum()),'max_axis_target_violations':int((stretch>targets*1.001).sum()),
       'min_target_m':float(targets.min()) if len(targets) else None,'max_target_m':float(targets.max()) if len(targets) else None}
    if write_dir is not None:
        write_dir.mkdir(parents=True,exist_ok=True)
        rgb=np.zeros((N,N,3),np.uint8);rgb[m]=np.stack([(labels[m]*61)%211+44,(labels[m]*113)%211+44,(labels[m]*179)%211+44],axis=1)
        rgb[cov>1]=[255,0,0];rgb[near]=[255,130,0];Image.fromarray(rgb).save(write_dir/'uv_coverage.png')
    return labels,result
def validate(source,bd):
    source=pathlib.Path(source);bd=pathlib.Path(bd)
    d=json.loads(source.read_text());c=json.loads((bd/'uv2_contract.json').read_text())
    assert hashlib.sha256(source.read_bytes()).hexdigest()==c['source_geometry_sha256']
    pos={m['name']:raw(m,'positions','<f4',3) for m in d['meshes'] if m['receiver_triangles']}
    src={m['name']:m for m in d['meshes'] if m['receiver_triangles']}
    original_indices={k:raw(m,'indices','<u4',3) for k,m in src.items()}
    expected={(m['name'],t) for m in src.values() for t in m['receiver_triangles']}
    seen=set();reports=[];labels={}
    for page in c['pages']:
        for e in page['corners']:
            key=e['batch'],e['triangle'];assert key in expected and key not in seen,key;seen.add(key)
            assert original_indices[key[0]][key[1]].tolist()==e['source_indices']
        lab,r=raster(page,pos,bd/page['id']);reports.append(r);labels[page['id']]=lab
        print(r,flush=True)
    assert seen==expected,('missing triangles',len(expected-seen))
    good=all(r['overlap_texels']==r['triangles_cw']==r['degenerate_uv_triangles']==r['padding_conflicting_texels']==r['max_axis_target_violations']==0 and r['atlas_edge_padding_px']>=3.999 for r in reports)
    report={'source_geometry_sha256':c['source_geometry_sha256'],'pages':reports,'page_count':len(reports),'receiver_triangles':len(seen),'uv_gate_pass':good,
         'method':'pixel-center overlap + same source triangle exactly once, CCW triangle winding, conservative 4px chart separation, atlas-edge margin and max singular-value metric density; subpixel overlaps are not excluded by this raster test'}
    (bd/'uv_report.json').write_text(json.dumps(report,indent=2))
    return c,labels,report
def grain(E, lab):
    L=E@np.array([.2126,.7152,.0722]);m=lab>0;inn=m.copy();mean=np.zeros_like(L)
    for y in (-1,0,1):
        for x in (-1,0,1):
            mean+=np.roll(L,(y,x),(0,1))/9
            inn&=np.roll(lab,(y,x),(0,1))==lab
    inn&=L>.05*L.max()
    return float(np.median(np.abs(L[inn]-mean[inn])/L[inn])) if inn.any() else None
def denoise(E,lab,r=2):
    # Conservative chart-local bilateral; not OIDN and not a substitute for
    # sufficient Cycles sampling or measured contact-shadow preservation.
    L=E@np.array([.2126,.7152,.0722]);acc=np.zeros_like(E);wsum=np.zeros(L.shape)
    for dy in range(-r,r+1):
        for dx in range(-r,r+1):
            Es=np.roll(E,(dy,dx),(0,1));Ls=np.roll(L,(dy,dx),(0,1));same=(lab>0)&(np.roll(lab,(dy,dx),(0,1))==lab)
            w=np.exp(-(dx*dx+dy*dy)/4)*np.exp(-((Ls-L)/np.maximum(.10*L,1e-6))**2/2)*same
            acc+=Es*w[...,None];wsum+=w
    R=np.where((lab>0)[...,None],acc/np.maximum(wsum[...,None],1e-12),E)
    # Re-dilate only the nearest chart after filtering; original chart pixels
    # are untouched by this operation.
    dist,inds=distance_transform_edt(lab==0,return_indices=True)
    pad=(lab==0)&(dist<=4)
    R[pad]=R[inds[0][pad],inds[1][pad]]
    return R
def oidn_guided(E,lab,folder):
    """OIDN 1.4.3 RT with Cycles albedo and object-space normal guides.
    Atlas is not a camera image: extend guides beyond chart edges, then only
    trust OIDN >= 6 px inside one chart. Border/detail fallback is the
    chart-local bilateral. Report blend and guide usage, not visual approval."""
    import ctypes, oidn
    albedo=np.load(folder/'guide_albedo.npy',allow_pickle=False).astype('float32')
    normal=np.load(folder/'guide_normal.npy',allow_pickle=False).astype('float32')*2-1
    assert albedo.shape==normal.shape==E.shape
    distance,idx=distance_transform_edt(lab==0,return_indices=True)
    def dilate(x):
        x=np.ascontiguousarray(x,dtype='float32');m=lab==0;x[m]=x[idx[0][m],idx[1][m]];return x
    color=dilate(E);albedo=dilate(albedo);normal=dilate(normal)
    normal/=np.maximum(np.linalg.norm(normal,axis=-1,keepdims=True),1e-6)
    normal=np.ascontiguousarray(normal);output=np.empty_like(color)
    d=oidn.NewDevice(oidn.DEVICE_TYPE_CPU);oidn.CommitDevice(d);f=oidn.NewFilter(d,'RT')
    try:
        setter=oidn.__dict__['__lib_oidn'].oidnSetFilter1b;setter.argtypes=[ctypes.c_void_p,ctypes.c_char_p,ctypes.c_bool];setter.restype=None
        setter(f,b'hdr',True);setter(f,b'cleanAux',True)
        for k,x in [('color',color),('albedo',albedo),('normal',normal),('output',output)]:
            oidn.SetSharedFilterImage(f,k,x,oidn.FORMAT_FLOAT3,E.shape[1],E.shape[0])
        oidn.CommitFilter(f);oidn.ExecuteFilter(f);assert oidn.GetDeviceError(d)==0
    finally:oidn.ReleaseFilter(f);oidn.ReleaseDevice(d)
    assert np.isfinite(output).all()
    F=denoise(E,lab);m=lab>0
    # OIDN stays inside a single chart; use chart-local conservative filter
    # around narrow trim, seams and atlas chart borders.
    lo=minimum_filter(lab,size=13,mode='constant',cval=0);hi=maximum_filter(lab,size=13,mode='constant',cval=0)
    inside=m&(lo==lab)&(hi==lab)
    # protect strong local illumination gradients; compare median-smoothed
    # level to neighbors (not raw single-ray outliers).
    from scipy.ndimage import median_filter
    L=median_filter(E@np.array([.2126,.7152,.0722]),size=3)
    gradient=(maximum_filter(L,size=3)-minimum_filter(L,size=3))/np.maximum(L,.01*L.max()+1e-9)
    blend=inside*np.clip((.5-gradient)/.35,0,1)
    F=F*(1-blend[...,None])+np.maximum(output,0)*blend[...,None]
    pad=(lab==0)&(distance<=4);F[pad]=F[idx[0][pad],idx[1][pad]]
    return F,{'oidn_version':oidn.oidn_version,'oidn_weighted_chart_fraction':float(blend[m].mean()),'normal_albedo_guides':True}
def enc(E):
    scale=float(E.max()) or 1.;s=np.sqrt(np.maximum(E,0)/scale);m=np.clip(np.ceil(s.max(-1)*255)/255,1/255,1)
    return np.concatenate([np.clip(np.round(s/m[...,None]*255),0,255),np.round(m*255)[...,None]],-1).astype('uint8'),scale
def dec(c,S):
    c=c.astype('float64')/255
    return (c[...,:3]*c[...,3:])**2*S
def encode(source,bd,validate_only=False,allow_invalid=False,room=None,use_oidn=False):
    bd=pathlib.Path(bd);con,labels,report=validate(source,bd)
    if validate_only:return report['uv_gate_pass']
    if not report['uv_gate_pass'] and not allow_invalid:raise RuntimeError('UV gate failed; see uv_report.json; no runtime map emitted')
    bake=json.loads((bd/'bake_report.json').read_text());groups=bake['groups'];all_pages=[];bytes_=0;passed=report['uv_gate_pass']
    selected=[pg for pg in con['pages'] if not room or pg['room']==room];assert selected
    expected=[(pg['id'],g) for pg in selected for g in GROUPS]
    for pg in selected:
        id=pg['id'];lab=labels[id];m=lab>0;directory=bd/id;maps=[]
        for g in GROUPS:
            path=directory/(g+'.npy')
            if not path.exists():passed=False;continue
            E=np.load(path,allow_pickle=False);assert E.shape==(pg['size'],pg['size'],3) and E.dtype==np.float32 and np.isfinite(E).all() and E.min()>=-1e-5
            E=np.maximum(E,0).astype('float64');g0=grain(E,lab)
            F,denoise_info=oidn_guided(E,lab,directory) if use_oidn else (denoise(E,lab),{'method':'chart-local bilateral only'});g1=grain(F,lab)
            c,S=enc(F);D=dec(c,S)
            lum=F@np.array([.2126,.7152,.0722]);err=np.abs((D-F)@np.array([.2126,.7152,.0722]))
            valid=m&(lum>.02*lum.max());rel=err[valid]/lum[valid];center_p99=float(np.percentile(rel,99)) if len(rel) else None
            # Bilinear in continuous UV, four samples contained in the same
            # chart. Compare decoded filtered RGBM vs filtered source float;
            # this is the actual runtime filtering error (not center error).
            same=(lab[:-1,:-1]>0)&(lab[:-1,:-1]==lab[1:,:-1])&(lab[:-1,:-1]==lab[:-1,1:])&(lab[:-1,:-1]==lab[1:,1:])
            yi,xi=np.nonzero(same);rng=np.random.default_rng(5)
            if len(yi):
                pick=rng.choice(len(yi),20000,replace=True);y=yi[pick];x=xi[pick];fx=rng.random(len(y))[:,None];fy=rng.random(len(y))[:,None]
                def bil(q):return (q[y,x]*(1-fx)+q[y,x+1]*fx)*(1-fy)+(q[y+1,x]*(1-fx)+q[y+1,x+1]*fx)*fy
                linear=bil(F)@np.array([.2126,.7152,.0722]);encoded=bil(c.astype('float64')/255);got=((encoded[:,:3]*encoded[:,3:])**2*S)@np.array([.2126,.7152,.0722])
                use=linear>.02*linear.max();p99=float(np.percentile(abs(got[use]-linear[use])/linear[use],99)) if use.any() else None
                            # Diagnostic candidates only: decode four packed samples before
                # blending, or hardware-filter linear half floats. These use
                # exactly the same sampled coordinates/brightness threshold.
                # Neither changes the current RGBM acceptance gate.
                def relative_p99(q):
                    lumq=bil(q)@np.array([.2126,.7152,.0722])
                    return float(np.percentile(abs(lumq[use]-linear[use])/linear[use],99)) if use.any() else None
                decoded_first_p99=relative_p99(D)
                linear_half_p99=relative_p99(F.astype(np.float16).astype(np.float64))
            else:p99=decoded_first_p99=linear_half_p99=None
            output=directory/(g+'.webp');Image.fromarray(c,'RGBA').save(output,'WEBP',lossless=True,quality=100,method=6,exact=True)
            assert np.array_equal(np.asarray(Image.open(output).convert('RGBA')),c)
            # Tone-compressed diagnostic atlas, not a Places render.
            scale=max(float(np.percentile(F[m],99.5)),1e-9);preview=np.where(m[...,None],F/scale,0)
            Image.fromarray(np.clip((preview/(1+preview))**(1/2.2)*255*1.4,0,255).astype('uint8')).save(directory/(g+'_preview.png'))
            limit=.008 if g in ('sky','sunA','sunG','sunS','chandelier','lamps') else .02
            good=g1 is not None and g1<limit and p99 is not None and p99<.005;passed&=good
            item={'id':g,'file':str(output.relative_to(bd)),'scale':S,'bytes':output.stat().st_size,'sha256':hashlib.sha256(output.read_bytes()).hexdigest(),
                 'denoise':denoise_info,'grain_before':g0,'grain_after':g1,'grain_limit':limit,'encode_only_rel_err_p99_at_texel_centers':center_p99,'runtime_bilinear_relative_p99':p99,'diagnostic_rgbm_decode_before_filter_p99':decoded_first_p99,'diagnostic_linear_float16_filter_p99':linear_half_p99,'gate_pass':good}
            maps.append(item);bytes_+=item['bytes'];print(id,g,item,flush=True)
        all_pages.append({'id':id,'room':pg['room'],'size':pg['size'],'groups':maps})
    completeness=sum(len(p['groups']) for p in all_pages)==len(expected);passed&=completeness
    manifest={'schema':3,'place':'eiffel','source_commit':con['source_commit'],'source_geometry_sha256':con['source_geometry_sha256'],'enc':{'kind':'rgbm-sqrt','color_space':'linear','mipmaps':False},
      'room_scope':room or 'suite','pages':all_pages,'uv_gate_pass':report['uv_gate_pass'],'encode_gate_pass':bool(passed),'complete_for_scope':completeness,'complete_suite':completeness and not room,'webp_bytes':bytes_,'gpu_rgba8_bytes':sum(p['size']**2*4*len(p['groups']) for p in all_pages),
      'warning':'Offline manifest only. Uncalibrated, unreviewed, not compatible with R5 runtime. Grain metric is not a contact-shadow or leak test. Bilinear error is sampled only inside individual charts.'}
    (bd/'encode_report.json').write_text(json.dumps(manifest,indent=2));return passed
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('bakedir');p.add_argument('export');p.add_argument('--validate-only',action='store_true');p.add_argument('--room');p.add_argument('--oidn',action='store_true');p.add_argument('--allow-invalid',action='store_true',help='diagnostic only; report remains failed');a=p.parse_args()
    sys.exit(0 if encode(a.export,a.bakedir,a.validate_only,a.allow_invalid,a.room,a.oidn) else 2)
