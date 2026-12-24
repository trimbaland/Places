import json,base64,io,sys
from PIL import Image
D='/home/claude/work/kg/'; M=json.load(open(D+'meta.json')); o={}
def e(im,**k): b=io.BytesIO(); im.save(b,'WEBP',method=6,**k); return 'data:image/webp;base64,'+base64.b64encode(b.getvalue()).decode()
J=('dre_t','jake_t','mateo_u','arjun','kai_b','pair','dre_p','jake_p','mateo_p','kai_p','w_marcus','w_finn','kwame_v','arjun_v','tane_v','oil','duel')
for n in ('kwame','tane','husbands','stills')+J:
    o[n]=dict(c=e(Image.open(D+n+'_c.png').convert('RGB'),quality=78 if n in J else 80),a=e(Image.open(D+n+'_a.png').convert('L').convert('RGB'),quality=72),f=e(Image.open(D+n+'_f.png').convert('RGB'),lossless=True)); print(n,{k:len(v)//1024 for k,v in o[n].items()})
s='// ===================== 231 KEYSTONE GYM: THE MEN (Ollie\'s Grok stills and clips, 24 Dec 2026; made by tools/tex/kg_men.py; the muscle jocks, round two, by kg_jocks.py) =====================\n// c = colour (carried past the outline), a = outline, f = R, G the motion to the next frame (right, down), B how far a part stands out of the card\nconst KG_MEN = {\n'+',\n'.join(f'  {k}: {json.dumps(v)}' for k,v in o.items())+'\n};\nconst KG_META = '+json.dumps(M)+';\n'
open('/home/claude/places/src/231_kg_men_data.js','w').write(s); print(len(s)//1024,'KB')
