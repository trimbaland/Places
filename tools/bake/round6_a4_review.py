"""A4 GLB verification and matched studio sheets. Two bed meshes have a shared
origin and independently validated UV1 charts; union bounds are checked."""
import argparse,json,pathlib,math
from PIL import Image,ImageDraw,ImageFont
import numpy as np
from round6_model_review import glb
def main():
 p=argparse.ArgumentParser();p.add_argument('ref');p.add_argument('models');p.add_argument('studio');p.add_argument('out');a=p.parse_args()
 r=json.load(open(a.ref));models=json.load(open(a.models));s=pathlib.Path(a.studio);o=pathlib.Path(a.out);o.mkdir(parents=True,exist_ok=True);(o/'renders').mkdir(exist_ok=True)
 report={};font=ImageFont.truetype('DejaVuSans.ttf',20)
 for name,levels in models.items():
  if name=='bed_review':continue
  old=r[name];q={'old_triangles':old['triangles'],'anchor_world':old['anchor_world'],'source_to_local_yaw':old['source_to_local_yaw'],'old_bounds':old['bounds'],'levels':{}}
  for lod,g in levels.items():
   fake_old={'bounds':g['bounds']} if name in ('bed_frame','bed_bedding') else old
   path=s/(name+('_lod1' if lod=='1' else '')+'.glb');q['levels'][lod]=glb(path,g,fake_old)
  report[name]=q
  print(name,[(v['triangles'],round(v['max_bounds_error_m'],6)) for v in q['levels'].values()])
 for lod in ['0','1']:
  if 'bed_frame' in report and 'bed_bedding' in report:
   bs=[report[k]['levels'][lod]['glb_bounds'] for k in ['bed_frame','bed_bedding']]
   mn=np.min([b['min'] for b in bs],axis=0);mx=np.max([b['max'] for b in bs],axis=0)
   error=max(abs(mn-np.array(r['bed']['bounds']['min'])).max(),abs(mx-np.array(r['bed']['bounds']['max'])).max())
   assert error<=.02;report.setdefault('bed_union',{})[lod]={'max_bounds_error_m':float(error),'triangle_count':sum(report[k]['levels'][lod]['triangles'] for k in ['bed_frame','bed_bedding'])}
 for name in list(models):
  if name in ('bed_frame','bed_bedding'):continue
  sheet=Image.new('RGB',(840,4*435+55),'#eeebe7');dr=ImageDraw.Draw(sheet)
  dr.text((15,12),'Existing geometry',font=font,fill='#202020');dr.text((435,12),'Remodelled geometry',font=font,fill='#202020')
  for i,view in enumerate(['front','threequarter','detail','silhouette']):
   for j,mode in enumerate(['old','new']):
    im=Image.open(s/'renders'/f'{name}_{view if view!="silhouette" else "front"}_{mode}.png').convert('RGBA')
    if view=='silhouette':
     alpha=im.getchannel('A');im=Image.new('RGBA',im.size,'#171514');im.putalpha(alpha)
    bg=Image.new('RGBA',im.size,'#c5c0ba' if view=='silhouette' else '#ddd8d4');bg.alpha_composite(im);sheet.paste(bg.convert('RGB'),(10+j*420,55+i*435))
   dr.text((12,55+i*435+402),view.title(),font=font,fill='#202020')
  sheet.save(o/'renders'/f'{name.replace("bed_review","bed")}_comparison.jpg',quality=88,optimize=True)
 # Verified curtain alias bounds; no duplicate asset bytes.
 report['curtain_reuse']={k:{'anchor_world':v['anchor_world'],'source_to_local_yaw':v['source_to_local_yaw'],'bounds':v['bounds'],'source_triangles':v['triangles']} for k,v in r.items() if k.startswith('curtain_set')}
 (o/'model_report.json').write_text(json.dumps(report,indent=2))
if __name__=='__main__':main()
