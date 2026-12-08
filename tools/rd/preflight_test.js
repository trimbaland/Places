// node tools/rd/preflight_test.js — synthetic candidate regression; no browser.
const assert=require('node:assert/strict');
const {RDPreflight:C}=require('./preflight_core.js');
const b=(mat,lo,hi)=>({mat,lo,hi});
const seat=b('seat',[0,0,0],[.8,.4,.8]);
const touching=b('cushion',[.2,.4,.2],[.6,.6,.6]);
const raised=b('cushion',[.2,.412,.2],[.6,.612,.6]);
const sunk=b('cushion',[.2,.367,.2],[.6,.567,.6]);
assert.equal(C.geometry([seat,touching]).filter(x=>x.kind==='floating'||x.kind==='sunk').length,0);
assert.ok(C.geometry([seat,raised]).some(x=>x.kind==='floating'&&x.label==='cushion'));
assert.ok(C.geometry([seat,sunk]).some(x=>x.kind==='sunk'&&x.label==='cushion'));
const backing=b('backrest',[.1,.4,.58],[.7,1.05,.76]);
assert.ok(C.geometry([seat,touching,backing]).some(x=>x.kind==='cushion-back'));
assert.ok(!C.geometry([seat,b('cushion',[.2,.4,.1],[.6,.6,.5]),backing]).some(x=>x.kind==='cushion-back'));
const wall=b('wall',[1,0,-1],[1.15,2.5,2]),table=b('console',[.85,0,.2],[1.35,.8,.6]);
assert.ok(C.geometry([wall,table]).some(x=>x.kind==='through-wall'));
assert.ok(!C.geometry([wall,b('console',[.5,0,.2],[.99,.8,.6])]).some(x=>x.kind==='through-wall'));
const cards=[{name:'a',at:[0,0,0]},{name:'b',at:[2.3,0,0]},{name:'c',at:[20,0,0]}];
const issues=C.cards(cards,[{id:'chair',at:[0,1,1]}]);
assert.equal(issues.filter(x=>x.kind==='card-pair').length,1);
assert.equal(issues.filter(x=>x.kind==='card-near-seat').length,2);
const w=8,h=8,pix=new Uint8Array(w*h*4);
for(let y=2;y<6;y++)for(let x=2;x<6;x++){const i=4*(y*w+x);pix.set([235,235,235,128],i);}
assert.equal(C.fringe(pix,w,h).ratio,1);
for(let i=0;i<pix.length;i+=4){pix[i]=20;pix[i+1]=100;pix[i+2]=30;}
assert.equal(C.fringe(pix,w,h).bad,0);
const nx=25,nz=25,res=.25,walk=new Uint8Array(nx*nz).fill(1);
for(let j=0;j<nz;j++)for(let i=11;i<=13;i++)if(j<11||j>13)walk[j*nx+i]=0;
const grid={nx,nz,res,x0:0,z0:0,walk};
const d=C.doorway(grid,[b('console',[3.7,0,2.95],[4.0,.8,3.3])]);
assert.ok(d.passages.length>0);assert.ok(d.issues.some(x=>x.kind==='doorway'));
assert.equal(C.doorway(grid,[b('far console',[5.7,0,5.7],[6,.8,6])]).issues.length,0);
const many=Array.from({length:60},(_,i)=>C.issue('test',[i,0,0],'m',i,'test'));
const ranked=C.rank(many,[{id:'a',at:[0,0,0]},{id:'b',at:[59,0,0]}]);
assert.equal(ranked.length,39);assert.equal(ranked[0].score,59);assert.equal(ranked[0].spot,'b');
console.log('PASS: 8 candidate classes, positive and negative controls, nearest spot and 39-row cap.');
