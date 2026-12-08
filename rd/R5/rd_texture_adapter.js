// Optional R5 integration helper. Copy into src/18_rd_texture.js only after art approval.
// Called at load, before phTile and before material compilation; no network or per-frame work.
// RD_TEXP contains data URLs. phTile flips source rows; match that convention.
async function rdTextureOptions(data, key, opts, config) {
  const cfg = config || {}, next = Object.assign({}, opts);
  async function read(suffix) {
    const url = data[key + suffix];
    if (typeof url !== 'string' || !url.startsWith('data:image/webp;base64,')) throw Error('R5 missing local map ' + key + suffix);
    const im = await phImg(url);
    if (!im) throw Error('R5 cannot decode ' + key + suffix);
    const W = im.width, H = im.height, cv = document.createElement('canvas');
    cv.width = W; cv.height = H; const ctx = cv.getContext('2d', {willReadFrequently:true});
    ctx.drawImage(im, 0, 0);
    const raw = ctx.getImageData(0, 0, W, H).data, values = new Float32Array(W * H);
    for (let y=0;y<H;y++) for(let x=0;x<W;x++) values[y*W+x]=raw[((H-1-y)*W+x)*4]/255;
    return {W,H,values};
  }
  if (cfg.height === true) {
    const h = await read('H');
    next.height = (L,W,H) => { if(W!==h.W || H!==h.H) throw Error('R5 height size mismatch'); return h.values; };
    next.hNormal = cfg.hNormal ?? 1; next.hKeep = cfg.hKeep ?? .15;
  }
  if (cfg.roughness === true) {
    const r = await read('R');
    next.rough = (i,L,h,cr,cg,cb,x,y,col) => {
      if (!col || col.length!==r.values.length*4) throw Error('R5 roughness size mismatch');
      return r.values[i];
    };
  }
  return next;
}
