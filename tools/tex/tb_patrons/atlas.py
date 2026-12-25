import cv2, numpy as np, json, base64
H=880; O=['dj','barman','curls','bear','glass','pair']; ims=[cv2.imread(f'/tmp/tbp/{n}.png',-1) for n in O]; W=2048; at=np.zeros((1024,W,4),np.uint8); x=6; R={}
for n,i in zip(O,ims):
    s=H/i.shape[0]; w=int(i.shape[1]*s); j=cv2.resize(i,(w,H),interpolation=cv2.INTER_AREA); at[8:8+H,x:x+w]=j; R[n]=[x/W,1-(8+H)/1024,(x+w)/W,1-8/1024,w/H]; x+=w+8
print(x); cv2.imwrite('/tmp/tbp/atlas.png',at); cv2.imwrite('/tmp/tbp/atlas.webp',at,[cv2.IMWRITE_WEBP_QUALITY,88])
open('/tmp/tbp/atlas.js','w').write('const TB_PAT_IMG="data:image/webp;base64,'+base64.b64encode(open('/tmp/tbp/atlas.webp','rb').read()).decode()+'";\nconst TB_PAT_R='+json.dumps(R)+';')
