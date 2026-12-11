// node tools/rd/bounce_test.js
const assert=require('node:assert/strict'),{RD_BOUNCE_FACES:F,rdBounceProject:project,rdBouncePack:pack,rdBounceSample:sample,rdBounceEval:evalL}=require('../../rd/R8/18_rd_bounce.js');
function cube(n,fn){return F.map(([d,u])=>{const a=new Float32Array(n*n*4),r=[d[1]*u[2]-d[2]*u[1],d[2]*u[0]-d[0]*u[2],d[0]*u[1]-d[1]*u[0]];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let v=d.map((v,i)=>v+r[i]*(2*(x+.5)/n-1)+u[i]*(2*(y+.5)/n-1)),l=Math.hypot(...v);a.set([...fn(v.map(v=>v/l)),1],4*(y*n+x));}return a;});}
const close=(a,b,e=1e-5)=>assert.ok(Math.abs(a-b)<=e,a+' != '+b);
const t=Date.now(),c=project(cube(16,()=>[.7,.3,.1]),16);
for(let i=0;i<3;i++)close(c[i],[.7,.3,.1][i]);for(let i=3;i<12;i++)close(c[i],0);
for(let axis=0;axis<3;axis++){const c=project(cube(16,d=>[.5+.3*d[axis],.5,.5]),16);close(c[0],.5);for(let i=0;i<3;i++)close(c[3*(i+1)],i===axis?.2:0);}
const dims=[3,2,3],states=[new Float32Array(216),new Float32Array(216)];
for(let s=0;s<2;s++)for(let z=0;z<3;z++)for(let y=0;y<2;y++)for(let x=0;x<3;x++){let i=12*((z*2+y)*3+x);states[s].set([.1+.3*s+.08*x,.2+.05*y,.1+.09*z,.03,-.02,.01,.02,.01,-.01,-.01,.02,0],i);}
const p=pack(states,dims);let max=0;
for(let i=0;i<1000;i++){const g=[(i*17%997)/996,(i*41%997)/996,(i*73%997)/996],b=(i*131%997)/996,th=i*.23,n=[Math.cos(th)*.8,.6,Math.sin(th)*.8],a=sample(p,g,n,b),expected=evalL([.1+.3*b+.16*g[0],.2+.05*g[1],.1+.18*g[2],.03,-.02,.01,.02,.01,-.01,-.01,.02,0],n);for(let j=0;j<3;j++)max=Math.max(max,Math.abs(a[j]-expected[j]));}
assert.ok(max<.008);const zero=pack([new Float32Array(216),new Float32Array(216)],dims);assert.ok(sample(zero,[.2,.6,.9],[0,1,0],.5).every(x=>x===0));
console.log(JSON.stringify({constantAndDirectional:'pass',interpolationSamples:1000,maxError:max,bytes:p.bytes.length,zero:'exact',ms:Date.now()-t}));
