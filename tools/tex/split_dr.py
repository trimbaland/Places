import sys; from PIL import Image
S = {'s1': ('d2a3fffa', [(0,416),(419,835),(838,1254)], [(0,416),(419,835),(837,1254)]),
     's2': ('d533c182', [(3,417),(420,834),(838,1251)], [(3,411),(415,809),(813,1251)]),
     's3': ('eb1aab99', [(3,418),(421,836),(839,1251)], [(3,416),(419,833),(835,1251)]),
     's4': ('32f8307c', [(0,416),(420,834),(838,1251)], [(0,416),(420,834),(838,1252)])}
N = {'s1': ['damask','parquet','velvetO','brocade','needle','tartan','yew','brick','charlog'],
     's2': ['fireplace','rug','embers','gilt','cornice','rose','books','china','bluew'],
     's3': ['pEarl','pLady','pVic','pLand','photos','book','news','wrapR','wrapH'],
     's4': ['oak','lime','cedar','park','flW','flR','holly','garland','shortb']}
out = sys.argv[1]
for k,(f,cx,cy) in S.items():
    im = Image.open(f'/mnt/user-data/uploads/{f}-image.png').convert('RGB')
    for j,(y0,y1) in enumerate(cy):
        for i,(x0,x1) in enumerate(cx):
            n = N[k][j*3+i]; t = im.crop((x0+2, y0+2, x1-2, y1-2)); t.save(f'{out}/raw_{n}.png'); print(n, t.size)
