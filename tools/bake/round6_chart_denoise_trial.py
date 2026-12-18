"""Offline experiment: isolate chart neighborhoods before OIDN, rather than
rejecting all texels near chart edges. Does NOT alter the encoder/gates.
Compare the existing guided denoiser with isolated 24px-padded charts; retain
original UVs and avoid using other charts' lighting as neighborhood pixels.
Requires rectpack and existing original-geometry float32 artifacts.
"""
import argparse, pathlib, json, ctypes, time
import numpy as np
from scipy.ndimage import find_objects, distance_transform_edt
from PIL import Image
from rectpack import newPacker, PackingBin, MaxRectsBssf, SORT_AREA
import oidn
from round6_atlas import raw
from round6_encode import raster, grain, oidn_guided

PAD=24
SIZE=1024

def oidn_rt(color,albedo,normal):
    inputs=[np.ascontiguousarray(x,dtype=np.float32) for x in (color,albedo,normal)];out=np.empty_like(inputs[0]);device=oidn.NewDevice(oidn.DEVICE_TYPE_CPU);oidn.CommitDevice(device);f=oidn.NewFilter(device,'RT')
    try:
        set_bool=oidn.__dict__['__lib_oidn'].oidnSetFilter1b;set_bool.argtypes=[ctypes.c_void_p,ctypes.c_char_p,ctypes.c_bool];set_bool.restype=None
        set_bool(f,b'hdr',True);set_bool(f,b'cleanAux',True)
        for k,x in zip(['color','albedo','normal','output'],inputs+[out]):oidn.SetSharedFilterImage(f,k,x,oidn.FORMAT_FLOAT3,x.shape[1],x.shape[0])
        oidn.CommitFilter(f);oidn.ExecuteFilter(f);assert oidn.GetDeviceError(device)==0
    finally:oidn.ReleaseFilter(f);oidn.ReleaseDevice(device)
    assert np.isfinite(out).all();return np.maximum(out,0)

def pack_charts(labels,sources):
    # Each individual chart occupies an independent padded rectangle. Extend
    # its own nearest valid texel into its border; no adjacent chart data.
    objects=[];bp=newPacker(bin_algo=PackingBin.BBF,pack_algo=MaxRectsBssf,sort_algo=SORT_AREA,rotation=False)
    for label,sl in enumerate(find_objects(labels),1):
        if sl is None:continue
        y,x=sl;w=x.stop-x.start;h=y.stop-y.start
        if max(w,h)+2*PAD>SIZE:raise ValueError('Very large chart needs a separate larger OIDN image')
        m=labels[sl]==label;inner=np.pad(m,PAD);_,ix=distance_transform_edt(~inner,return_indices=True)
        ind=len(objects);objects.append((sl,m,ix));bp.add_rect(w+2*PAD,h+2*PAD,rid=ind)
    bp.add_bin(SIZE,SIZE,count=len(objects));bp.pack();assert len(bp.rect_list())==len(objects)
    result=np.zeros_like(sources[0],dtype=np.float64)
    for bi in range(len(bp)):
        A=[np.zeros((SIZE,SIZE,3),dtype=np.float32) for _ in sources];placements=[]
        for binid,x,y,w,h,i in bp.rect_list():
            if binid!=bi:continue
            sl,m,ix=objects[i];placements.append((x,y,w,h,sl,m))
            for a,src in zip(A,sources):
                tile=np.pad(src[sl],((PAD,PAD),(PAD,PAD),(0,0)))
                a[y:y+h,x:x+w]=tile[ix[0],ix[1]]
        output=oidn_rt(*A)
        for x,y,w,h,sl,m in placements:result[sl][m]=output[y+PAD:y+h-PAD,x+PAD:x+w-PAD][m]
    return result,len(bp)

def synthetic_fixture():
    """A diagnostic 4-pixel hard-shadow strip with constant guides. Noise
    is synthetic multiplicative Gaussian, not a physical Cycles reference."""
    N=128;lab=np.zeros((N,N),int);lab[12:108,16:112]=1
    truth=np.zeros((N,N,3));truth[lab>0]=.5;truth[30:90,62:66]=.08;truth[12:108,16:20]=.10
    rng=np.random.default_rng(2026);E=np.maximum(truth*(1+rng.normal(0,.35,(N,N,1))),0)
    A=np.full_like(E,.5);normal=np.zeros_like(E);normal[:,:,2]=1
    F,_=pack_charts(lab,[E,A,normal]);rois={'bright':np.s_[40:80,45:55],'4px_contact_strip':np.s_[40:80,62:66],'4px_edge_strip':np.s_[40:80,16:20]}
    return {'method':'synthetic fixture, not actual Places shading','roi':{k:{'truth':float(truth[r].mean()),'noisy':float(E[r].mean()),'isolated':float(F[r].mean())} for k,r in rois.items()},'center_profile_truth':truth[40:80,58:70,0].mean(0).tolist(),'center_profile_isolated':F[40:80,58:70,0].mean(0).tolist()}

def preview(F,lab,path,scale):
    q=np.where((lab>0)[...,None],F/scale,0);Image.fromarray(np.clip((q/(1+q))**(1/2.2)*255*1.4,0,255).astype('uint8')).save(path)

def main():
    p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('bakedir');p.add_argument('page');p.add_argument('output');p.add_argument('--groups',nargs='+',default=['sky','lamps']);a=p.parse_args()
    src=json.load(open(a.source));root=pathlib.Path(a.bakedir);out=pathlib.Path(a.output);out.mkdir(parents=True,exist_ok=True)
    con=json.load(open(root/'uv2_contract.json'));pg=next(pg for pg in con['pages'] if pg['id']==a.page);pos={m['name']:raw(m,'positions','<f4',3) for m in src['meshes'] if m['receiver_triangles']};label,uv=raster(pg,pos)
    folder=root/pg['id'];albedo=np.load(folder/'guide_albedo.npy');normal=np.load(folder/'guide_normal.npy')*2-1;normal/=np.maximum(np.linalg.norm(normal,axis=-1,keepdims=True),1e-6)
    report={'source_commit':con['source_commit'],'page':a.page,'samples':json.load(open(root/'bake_report.json'))['samples'],'method':'24-px nearest own-chart border; isolated OIDN RT with same guides; raw values and acceptance unchanged','groups':{}}
    for g in a.groups:
        start=time.time();E=np.load(folder/(g+'.npy')).astype(np.float64);base,info=oidn_guided(E,label,folder);trial,n=pack_charts(label,[E,albedo,normal]);mask=label>0;scale=max(float(np.percentile(base[mask],99.5)),1e-9)
        for tag,img in [('raw',E),('baseline',base),('isolated',trial)]:preview(img,label,out/f'{g}_{tag}.png',scale)
        report['groups'][g]={'grain_raw':grain(E,label),'grain_baseline':grain(base,label),'grain_isolated':grain(trial,label),'atlas_pages_processed':n,'baseline_oidn_fraction':info['oidn_weighted_chart_fraction'],'mean_irradiance_baseline':float(base[mask].mean()),'mean_irradiance_isolated':float(trial[mask].mean()),'seconds':round(time.time()-start,2)};print(g,report['groups'][g],flush=True)
    report['synthetic_fixture']=synthetic_fixture()
    (out/'report.json').write_text(json.dumps(report,indent=2))
if __name__=='__main__':main()
