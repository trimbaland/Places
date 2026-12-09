"""Periodic connected-component cleanup for candidate mortar masks."""
import numpy as np
from scipy import ndimage as nd

def despeckle(mask):
    m=np.asarray(mask,dtype=np.float32)
    if m.ndim!=2:raise ValueError('expected a 2D mortar mask')
    h,w=m.shape; scale=min(h,w)/512
    labels,n=nd.label(m>.35,structure=np.ones((3,3),int)); parent=np.arange(n+1)
    def root(x):
        while parent[x]!=x:
            parent[x]=parent[parent[x]];x=parent[x]
        return x
    def union(a,b):
        if a and b:parent[root(a)]=root(b)
    for k in (-1,0,1):
        for a,b in zip(labels[0],np.roll(labels[-1],k)):union(a,b)
        for a,b in zip(labels[:,0],np.roll(labels[:,-1],k)):union(a,b)
    lut=np.array([root(i) for i in range(n+1)]);lab=lut[labels]
    sizes=np.bincount(lab.ravel(),minlength=n+1); cap=max(4,round(96*scale**2)); span=max(3,round(18*scale))
    small=(sizes>0)&(sizes<=cap);small[0]=False
    ys,xs=np.where(small[lab]); groups={}
    for y,x in zip(ys,xs):groups.setdefault(lab[y,x],[]).append((y,x))
    def periodic_span(a,n):
        a=np.unique(a);return int(n-np.diff(np.r_[a,a[0]+n]).max()+1)
    remove=[]
    for k,p in groups.items():
        a,b=np.array(p).T;dy,dx=periodic_span(a,h),periodic_span(b,w)
        if max(dy,dx)<=span and max(dy,dx)<=3*min(dy,dx):remove.append(k)
    bad=np.isin(lab,remove); kept=(lab!=0)&~bad
    # Remove weak skirts around isolated cores, but do not erase nearby retained joints.
    width=max(3,2*round(2*scale)+1)
    skirt=nd.maximum_filter(bad,size=width,mode='wrap')&~nd.maximum_filter(kept,size=width,mode='wrap')
    return np.where(bad|skirt,0,m),bad,{'removed_components':len(remove),'removed_core_pixels':int(bad.sum()),'retained_core_pixels':int(kept.sum())}
