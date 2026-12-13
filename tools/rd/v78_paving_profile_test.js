const assert=require('node:assert/strict'),{rdPaveProfile}=require('./v78_paving_profile.js');
const W=128,H=128,L=new Float32Array(W*H).fill(.65);
for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(x<6||x>=122||Math.abs(y-64)<5)L[y*W+x]=.94;
L[30*W+30]=.97;
const a=rdPaveProfile(L,W,H);assert.equal(a.mask[0],1);assert.equal(a.mask[127],1);assert.equal(a.mask[30*W+30],0);assert.ok(a.height[0]<.09);assert.ok(a.height[30*W+30]>.9);assert.ok(a.mortarFraction>.08&&a.mortarFraction<.4);
const shifted=new Float32Array(L.length);for(let y=0;y<H;y++)for(let x=0;x<W;x++)shifted[((y+13)%H)*W+(x+19)%W]=L[y*W+x];
const b=rdPaveProfile(shifted,W,H);let err=0;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,j=((y+13)%H)*W+(x+19)%W;assert.equal(a.mask[i],b.mask[j]);err=Math.max(err,Math.abs(a.height[i]-b.height[j]));}
assert.ok(err<1e-6);assert.ok(a.height.every(x=>Number.isFinite(x)&&x>=0&&x<=1));console.log(JSON.stringify({pass:true,coverage:a.mortarFraction,wrapError:err}));
