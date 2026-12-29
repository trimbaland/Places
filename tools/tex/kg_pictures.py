"""kg_pictures.py: Ollie's five gym pictures (29 Dec 2026) into src/230_kg_tex_data.js. usage: python3 tools/tex/kg_pictures.py FOLDER (holds gym_brick.jpg, gym_rubber.jpg, gym_vinyl.jpg,
gym_curtain.jpg). Patches that would show as a repeat are flattened or covered; the curtain also gives its folds (KG_FOLD: how far forward each stands, three heights, 0-9 a-z)."""
import cv2,numpy as np,base64,re,sys,os
D=sys.argv[1]; F=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../src/230_kg_tex_data.js')
def blur(x,s): h,w=x.shape[:2]; y=cv2.GaussianBlur(np.tile(x,(3,3,1)),(0,0),s); return y[h:2*h,w:2*w]
R=lambda k,s: cv2.resize(cv2.imread(f'{D}/gym_{k}.jpg'),(s,s),interpolation=cv2.INTER_AREA).astype(np.float32)
u8=lambda x: np.clip(x,0,255).astype(np.uint8)
def seam(x,r=5):   # dark specks where the picture's own corners and edges meet
    h,w=x.shape[:2]; x=np.roll(u8(x),(h//2,w//2),(0,1)); m=np.zeros((h,w),np.uint8); m[h//2-r:h//2+r,w//2-r*3:w//2+r*3]=1; x=cv2.inpaint(x,m,3,cv2.INPAINT_TELEA); return np.roll(x,(-(h//2),-(w//2)),(0,1)).astype(np.float32)
b=R('brick',1024); b=b*(b.mean((0,1))/blur(b,60))**.7; g=b.mean(2,keepdims=True); lo=blur(b,9); b=b+(lo-b.mean((0,1)))*.55   # the bricks a little further apart in tone
r=R('rubber',1024); m=np.clip((blur(r,3).mean(2)-blur(r,40).mean(2)-3)/6,0,1); m=cv2.GaussianBlur(cv2.dilate(m,np.ones((9,9))),(0,0),4)[...,None]; mm=np.roll(m,(337,411),(0,1)); r=r-blur(r,25)+r.mean((0,1)); r=seam(r*(1-m)+(np.roll(r,(337,411),(0,1))*(1-mm)+r.mean((0,1))*mm)*m)
v=R('vinyl',768); v=seam(v-blur(v,14)+v.mean((0,1)),8)
c=cv2.resize(cv2.imread(f'{D}/gym_curtain.jpg'),(1536,864),interpolation=cv2.INTER_AREA)
L=cv2.GaussianBlur(c.astype(np.float32)@np.array([.114,.587,.299],np.float32),(0,0),9); N='0123456789abcdefghijklmnopqrstuvwxyz'; fold=[]
for y in (80,432,790):
    p=L[y-60:y+60].mean(0); p=cv2.GaussianBlur(p[None],(0,0),7)[0]; a,z=np.percentile(p,[3,97]); p=np.clip((p-a)/(z-a),0,1); fold.append(''.join(N[int(q*35)] for q in p[np.linspace(0,1535,264).astype(int)]))
s=open(F).read()
def put(k,x,q):
    global s; e='data:image/webp;base64,'+base64.b64encode(cv2.imencode('.webp',u8(x),[64,q])[1].tobytes()).decode(); print(k,len(e)//1000,'KB')
    if re.search(rf'\n  {k}: "',s): s=re.sub(rf'(\n  {k}: ")[^"]*"',lambda m:m[1]+e+'"',s)
    else: s=s.replace('const KG_TEXP = {\n',f'const KG_TEXP = {{\n  {k}: "{e}",\n',1)
put('brick',b,80); put('rubber',r,76); put('vinyl',v,78); put('curtain',c,82)
s=re.sub(r'\nconst KG_FOLD = .*','',s).rstrip('\n')+f'\nconst KG_FOLD = {fold};\n'; open(F,'w').write(s)
