"""Validate actual GLBs and generate offline phone-friendly evidence gallery."""
import pathlib, sys, struct, json, hashlib, base64, html
p=pathlib.Path(sys.argv[1])
def glb(name):
    raw=(p/(name+'.glb')).read_bytes()
    magic,v,total=struct.unpack_from('<4sII',raw)
    assert (magic,v,total)==(b'glTF',2,len(raw))
    size,typ=struct.unpack_from('<I4s',raw,12);assert typ==b'JSON'
    g=json.loads(raw[20:20+size]);offset=20+size
    length,typ=struct.unpack_from('<I4s',raw,offset);assert typ==b'BIN\x00'
    binary=raw[offset+8:offset+8+length]
    assert all('uri' not in b for b in g['buffers'])
    assert all('bufferView' in i for i in g['images'])
    assert 'KHR_materials_unlit' in g['extensionsRequired']
    prims=[q for m in g['meshes'] for q in m['primitives']]
    assert 0<len(prims)<=4
    tri=0;digest=hashlib.sha256()
    def bytes_for(idx):
        a=g['accessors'][idx];view=g['bufferViews'][a['bufferView']]
        start=view.get('byteOffset',0);return binary[start:start+view['byteLength']]
    for q in prims:
        assert q.get('mode',4)==4
        assert 'TEXCOORD_0' in q['attributes']
        m=g['materials'][q['material']]
        assert 'KHR_materials_unlit' in m['extensions']
        t=m['pbrMetallicRoughness']['baseColorTexture']['index']
        assert 'bufferView' in g['images'][g['textures'][t]['source']]
        count=g['accessors'][q['indices']]['count'];assert count%3==0
        tri+=count//3
        for a in ('POSITION','NORMAL','TEXCOORD_0'):digest.update(bytes_for(q['attributes'][a]))
        digest.update(bytes_for(q['indices']))
    assert tri<=25000
    return {'triangles':tri,'primitives':len(prims),'bytes':len(raw),'geometry_sha256':digest.hexdigest()}
d,n=glb('day'),glb('night')
assert d['geometry_sha256']==n['geometry_sha256'],'geometry differs'
assert hashlib.sha256((p/'day_baked.png').read_bytes()).digest()!=hashlib.sha256((p/'night_baked.png').read_bytes()).digest(),'maps identical'
r={'blender':json.loads((p/'blender.json').read_text()),'day':d,'night':n,'irradiance':json.loads((p/'irradiance.json').read_text()),'scope':'Standalone GLB structural checks only. No actual Places render or Quest performance.'}
(p/'report.json').write_text(json.dumps(r,indent=2))
def image(name,label):
    data=base64.b64encode((p/name).read_bytes()).decode()
    return '<figure><img alt="'+html.escape(label)+'" src="data:image/png;base64,'+data+'"><figcaption>'+html.escape(label)+'</figcaption></figure>'
body=''.join(image(name,label) for name,label in [('day_reference.png','Day: offline Cycles reference'),('night_reference.png','Night: offline Cycles reference'),('day_baked.png','Day diffuse atlas'),('night_baked.png','Night diffuse atlas')])
(p/'review.html').write_text('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Places Graphics Lab</title><style>body{font:16px system-ui;background:#171717;color:#eee;margin:16px;max-width:1000px}img{max-width:100%;border-radius:8px}figure{margin:12px 0 20px}figcaption{color:#ccc}pre{white-space:pre-wrap;overflow-wrap:anywhere}</style><h1>R9 Paris lighting smoke</h1><p>Offline references, NOT Places screenshots. Structural GLB checks passed; headset timing untested.</p>'+body+'<pre>'+html.escape(json.dumps(r,indent=2))+'</pre>')
print(json.dumps(r,indent=2))
