import numpy as np
from height_despeckle import despeckle
for n in [256,512,1024]:
    a=np.zeros((n,n),np.float32);s=n//256
    a[30*s:34*s,:]=.9;a[:,90*s:94*s]=.8
    a[70*s:74*s,20*s:24*s]=.95
    a[100*s:104*s,:2*s]=.95;a[100*s:104*s,-2*s:]=.95
    a[150*s:151*s,20*s:35*s]=.9
    b,bad,stats=despeckle(a)
    assert stats['removed_components']==2,stats
    assert np.all(b[30*s:34*s,:]==a[30*s:34*s,:])
    assert np.all(b[:,90*s:94*s]==a[:,90*s:94*s])
    assert np.all(b[150*s:151*s,20*s:35*s]==a[150*s:151*s,20*s:35*s])
    assert b[70*s:74*s,20*s:24*s].max()==0 and b[100*s:104*s,:2*s].max()==0
    assert np.array_equal(despeckle(b)[0],b)
    print(n,stats)
print('PASS periodic pits, retained long joints, idempotence at 256/512/1024')
