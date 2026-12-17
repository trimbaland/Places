"""Write lossless float32 RGB EXR directly from raw Cycles bake buffers and verify round-trip."""
import pathlib,sys,json
import numpy as np
import OpenEXR, Imath
p=pathlib.Path(sys.argv[1])
r=json.loads((p/'irradiance.json').read_text())
for group,stats in r['groups'].items():
    a=np.load(p/(group+'_irradiance.npy'),allow_pickle=False)
    assert a.dtype==np.float32 and a.shape==(512,512,3) and np.isfinite(a).all()
    # Compare original statistics, allowing only float32 reduction rounding.
    for key,val in [('min',float(a.min())),('max',float(a.max())),('mean',float(a.mean(dtype=np.float64)))]:
        assert np.isclose(val,stats[key],rtol=1e-6,atol=1e-7),(group,key,val,stats[key])
    header=OpenEXR.Header(512,512)
    pt=Imath.PixelType(Imath.PixelType.FLOAT)
    header['channels']={k:Imath.Channel(pt) for k in 'RGB'}
    header['compression']=Imath.Compression(Imath.Compression.ZIP_COMPRESSION)
    path=str(p/(group+'_irradiance.exr'))
    f=OpenEXR.OutputFile(path,header)
    f.writePixels({k:a[:,:,i].copy().tobytes() for i,k in enumerate('RGB')});f.close()
    f=OpenEXR.InputFile(path)
    b=np.stack([np.frombuffer(f.channel(k,pt),np.float32).reshape(512,512) for k in 'RGB'],axis=-1);f.close()
    assert np.array_equal(a,b),(group,'EXR changed bake buffer')
    stats.update({'export_min':float(b.min()),'export_max':float(b.max()),'export_mean':float(b.mean(dtype=np.float64)),'max_abs_error':float(np.max(np.abs(a-b))),'float32_exact':True})
r['encoding']='Float32 RGB ZIP EXR, top-down; exact raw buffer round-trip. Engine irradiance scale not calibrated.'
(p/'irradiance.json').write_text(json.dumps(r,indent=2))
print(json.dumps(r,indent=2),flush=True)
