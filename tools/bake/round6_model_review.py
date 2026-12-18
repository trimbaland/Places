"""R9 R6: create matched old/new studio review sheets and verify actual GLB
triangle indices, materials, local bounds, normal/UV accessors and UV1 winding.
UV1 orientation is expressed in the bottom-left convention (glTF V is flipped).
"""
import argparse,hashlib,json,pathlib,struct
import numpy as np
from PIL import Image,ImageDraw,ImageFont

def glb(path,q,old):
    b=path.read_bytes();magic,ver,total,n,kind=struct.unpack_from('<4sIIII',b)
    assert magic==b'glTF' and ver==2 and total==len(b) and kind==0x4e4f534a
    d=json.loads(b[20:20+n]);nb,kind=struct.unpack_from('<II',b,20+n);assert kind==0x004e4942
    buffer=b[28+n:28+n+nb];acc=d['accessors'];verts=[];count=0;meshes={};mins=[];maxs=[];ccw=cw=zero=0
    def read(i):
        a=acc[i];v=d['bufferViews'][a['bufferView']];dt={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']]
        dim={'SCALAR':1,'VEC2':2,'VEC3':3}[a['type']]
        off=v.get('byteOffset',0)+a.get('byteOffset',0);item=np.dtype(dt).itemsize
        return np.ndarray((a['count'],dim),dtype=dt,buffer=buffer,offset=off,strides=(v.get('byteStride',dim*item),item))
    for m in d['meshes']:
        assert len(m['primitives'])==1
        p=m['primitives'][0];assert p.get('mode',4)==4 and 'indices' in p
        assert {'POSITION','NORMAL','TEXCOORD_0','TEXCOORD_1'}<=set(p['attributes'])
        I=read(p['indices']).reshape(-1,3);P=read(p['attributes']['POSITION']);N=read(p['attributes']['NORMAL']);U=read(p['attributes']['TEXCOORD_1']).copy();U[:,1]=1-U[:,1]
        uv=U[I].astype('float64');area=np.linalg.det(np.stack([uv[:,1]-uv[:,0],uv[:,2]-uv[:,0]],axis=1));ccw+=int((area>1e-14).sum());cw+=int((area<-1e-14).sum());zero+=int((abs(area)<=1e-14).sum())
        assert I.max()<len(P) and np.isfinite(P).all() and np.isfinite(N).all() and np.isfinite(U).all()
        assert np.allclose(np.linalg.norm(N,axis=1),1,atol=.001)
        assert U.min()>=0 and U.max()<=1
        count+=len(I);mins.append(P.min(0));maxs.append(P.max(0))
        mat=d['materials'][p['material']]['name'];assert m['name']==mat or m['name'].startswith(mat)
        meshes[m['name']]={'material':mat,'triangles':len(I),'vertices':len(P)}
    assert count==q['triangles']
    mn=np.min(mins,axis=0);mx=np.max(maxs,axis=0);oldmn=np.array(old['bounds']['min']);oldmx=np.array(old['bounds']['max'])
    err=max(abs(mn-oldmn).max(),abs(mx-oldmx).max())
    assert err<=.02 and cw==zero==0,(path,err,cw,zero)
    return {'triangles':count,'mesh_slots':meshes,'glb_bounds':{'min':mn.tolist(),'max':mx.tolist()},'max_bounds_error_m':float(err),'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'glb_uv1_ccw_bottom_left':ccw,'glb_uv1_cw_bottom_left':cw,'glb_uv1_degenerate':zero,'uv1_pre_export':q['uv_report'],'metric_uv0':q.get('metric_uv0'),'source_triangles':q.get('source_triangles'),'source_sha256':q.get('source_sha256')}

def main():
    p=argparse.ArgumentParser();p.add_argument('reference');p.add_argument('model_geometry');p.add_argument('blender_output');p.add_argument('output');a=p.parse_args()
    root=pathlib.Path(a.output);src=pathlib.Path(a.blender_output)/'renders';(root/'renders').mkdir(parents=True,exist_ok=True)
    model=json.loads(pathlib.Path(a.model_geometry).read_text());ref=json.loads(pathlib.Path(a.reference).read_text());report={}
    try:font=ImageFont.truetype('DejaVuSans.ttf',20)
    except OSError:font=ImageFont.load_default()
    for name,levels in model.items():
        report[name]={'old_triangles':ref[name]['triangles'],'old_bounds':ref[name]['bounds'],'levels':{}}
        sheet=Image.new('RGB',(1024,4*530+62),'#eeebe7');dr=ImageDraw.Draw(sheet)
        dr.text((20,16),'Existing geometry',font=font,fill='#202020');dr.text((532,16),'Remodelled geometry',font=font,fill='#202020')
        for i,view in enumerate(['front','threequarter','detail','silhouette']):
            for j,mode in enumerate(['old','new']):
                im=Image.open(src/f'{name}_{view if view!="silhouette" else "front"}_{mode}.png').convert('RGBA')
                if view=='silhouette':
                    alpha=im.getchannel('A');im=Image.new('RGBA',im.size,'#171514');im.putalpha(alpha)
                back=Image.new('RGBA',im.size,'#c5c0ba' if view=='silhouette' else '#ddd8d4');back.alpha_composite(im)
                back=back.convert('RGB');back.thumbnail((508,499),Image.Resampling.LANCZOS);sheet.paste(back,(j*512+(512-back.width)//2,62+i*530))
            dr.text((15,62+i*530+501),{'front':'Front','threequarter':'Three-quarter','detail':'Detail','silhouette':'Silhouette from same camera'}[view],font=font,fill='#202020')
        sheet.save(root/'renders'/f'{name}_comparison.jpg',quality=89,optimize=True)
        for lod,q in levels.items():
            path=root/(name+('_lod1' if lod=='1' else '')+'.glb')
            report[name]['levels'][lod]=glb(path,q,ref[name])
            print(name,lod,report[name]['levels'][lod]['triangles'],report[name]['levels'][lod]['glb_uv1_ccw_bottom_left'])
    (root/'model_report.json').write_text(json.dumps(report,indent=2))
if __name__=='__main__':main()
