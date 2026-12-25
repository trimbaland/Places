import sys, cv2, numpy as np, os
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,'/home/claude/places/tools/tex'); import tb_patrons as T
S={'1V5X2':'dj','J5Rb5':'curls','ZNfth':'pair','aGSqI':'glass','lIKJw':'bear','zJDHC':'barman'}
def one(k):
    c=cv2.VideoCapture(f'/tmp/bh_clips/{k}.mp4'); F=[]
    while True:
        ok,f=c.read()
        if not ok: break
        C,A=T.key(f); F.append((np.dstack([C,A])*255+.5).clip(0,255).astype(np.uint8))
    F=np.stack(F); np.save(f'/tmp/cl/{S[k]}.npy',F); a=F[...,3]>90; yy=np.where(a.any((0,2)))[0]; xx=np.where(a.any((0,1)))[0]
    d=np.abs(F[0].astype(int)-F[-1].astype(int)); m=(F[0,...,3]>200)&(F[-1,...,3]>200)
    # motion: horizontal centre of the hips, height of the head, energy per frame
    H=F.shape[1]; hip=F[:,int(H*.42):int(H*.58),:,3].astype(np.float32); X=np.arange(F.shape[2]); hx=(hip*X).sum((1,2))/hip.sum((1,2)); top=np.array([np.where(f[...,3].max(1)>150)[0][0] for f in F]); en=np.array([0]+[np.abs(F[i,...,3].astype(int)-F[i-1,...,3]).mean() for i in range(1,len(F))])
    return S[k], F.shape, (xx[0],yy[0],xx[-1]+1,yy[-1]+1), float(d[...,:3][m].mean()), float((np.abs(F[0,...,3].astype(int)-F[-1,...,3])>128).mean()*100), hx, top, en
if __name__=='__main__':
    cv2.setNumThreads(1)
    with ProcessPoolExecutor(2) as ex:
        for n,sh,bb,d,ad,hx,top,en in ex.map(one,S):
            print(n,sh,'union box',bb,'first/last colour diff %.1f, outline %.2f%%'%(d,ad)); np.savez(f'/tmp/cl/{n}_m.npz',hx=hx,top=top,en=en)
            x=hx-hx.mean(); s=''.join(f'{v:5.0f}' for v in x[::6]); print('  hips x every 1/4 s',s); print('  energy          ',''.join(f'{v:5.1f}' for v in en[::6]))
