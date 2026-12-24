# start frames for Grok: each figure, untouched, on a wider and perfectly even green, all at one scale, with room for raised arms
import sys, os, cv2, numpy as np; sys.path.insert(0,'/home/claude/places/tools/tex'); import tb_patrons as T
O='/mnt/user-data/outputs/grok_start_frames'; os.makedirs(O,exist_ok=True); HT={'dj':1.80,'barman':1.83,'curls':1.78,'bear':1.82,'glass':1.86,'pair':1.84}; NM={'dj':'1_dj','barman':'2_bartender','curls':'3_dancer_curls','bear':'4_dancer_beard','glass':'5_man_with_drink','pair':'6_couple'}
prev=[]
for f in sorted(os.listdir('/tmp/bh_in')):
    n=T.NAMES.get(f[:8]); 
    if not n: continue
    C,A=T.key(cv2.imread('/tmp/bh_in/'+f)); yy,xx=np.where(A>.5); y0,y1,x0,x1=yy.min()-6,yy.max()+5,max(xx.min()-8,0),xx.max()+9; c,a=C[y0:y1,x0:x1],A[y0:y1,x0:x1]
    h=int(1190*HT[n]/1.82); s=h/(y1-y0); w=int((x1-x0)*s); ip=cv2.INTER_AREA; a2=cv2.resize(a,(w,h),interpolation=ip)[...,None]; cp=cv2.resize(c*a[...,None],(w,h),interpolation=ip)
    G=np.zeros((1920,1080,3),np.float32); G[:]=np.array([64,177,0],np.float32)/255; Y=1790-h; X=(1080-w)//2; G[Y:Y+h,X:X+w]=cp+(1-a2)*G[Y:Y+h,X:X+w]
    cv2.imwrite(f'{O}/{NM[n]}.png',(G*255+.5).clip(0,255).astype(np.uint8)); prev.append((NM[n],G)); print(NM[n],h,w)
prev.sort(key=lambda t:t[0]); cv2.imwrite('/tmp/tbp/frames.jpg',np.hstack([cv2.resize(g,(270,480),interpolation=cv2.INTER_AREA) for _,g in prev])*255)
