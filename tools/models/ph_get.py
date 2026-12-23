import json,os,sys,urllib.request,concurrent.futures as cf
"""download Poly Haven models (CC0) as 1K glTF: ph_get.py OUTDIR id id ..."""
OUT=sys.argv[1]
UA={'User-Agent':'PlacesApp/1.0 (personal WebXR project)'}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=90).read()
def one(a):
    d=OUT+'/'+a; os.makedirs(d,exist_ok=True)
    if os.path.exists(d+'/ok'): return a+' have'
    try:
        f=json.loads(get('https://api.polyhaven.com/files/'+a))['gltf']['1k']['gltf']; todo=[(f['url'],d+'/'+a+'.gltf')]+[(v['url'],d+'/'+k) for k,v in f.get('include',{}).items()]
        n=0
        for u,p in todo:
            assert u.startswith('https://dl.polyhaven.org/') and '..' not in p; os.makedirs(os.path.dirname(p),exist_ok=True); b=get(u); open(p,'wb').write(b); n+=len(b)
        open(d+'/ok','w').write('1'); return f'{a} {n/1e6:.1f}MB'
    except Exception as e: return f'{a} FAIL {e}'
with cf.ThreadPoolExecutor(4) as ex:
    for r in ex.map(one,sys.argv[2:]): print(r,flush=True)
