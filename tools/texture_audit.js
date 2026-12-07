// Read-only source texture inventory; Node 18+, no packages.
// Usage: node tools/texture_audit.js [src/foo.js ...]
// With no arguments scans all src/*.js. Reports source payload sizes, NOT GPU residency.
const fs = require('node:fs');
const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function webpDimensions(s) {
  const a=[]; let n=0,bits=0;
  for(const ch of s.slice(0,128)) {
    if(ch==='=') break;
    const d=alphabet.indexOf(ch); if(d<0) continue;
    n=(n<<6)|d;bits+=6;
    if(bits>=8){bits-=8;a.push((n>>bits)&255);}
  }
  const tag=i=>String.fromCharCode(...a.slice(i,i+4));
  if(a.length<30||tag(0)!=='RIFF'||tag(8)!=='WEBP') return null;
  const kind=tag(12);
  if(kind==='VP8X') return [1+a[24]+256*a[25]+65536*a[26],1+a[27]+256*a[28]+65536*a[29]];
  if(kind==='VP8L'&&a[20]===47) return [1+(a[21]|((a[22]&63)<<8)),1+((a[22]>>6)|(a[23]<<2)|((a[24]&15)<<10))];
  if(kind==='VP8 '&&a[23]===157&&a[24]===1&&a[25]===42) return [(a[26]|a[27]<<8)&16383,(a[28]|a[29]<<8)&16383];
  return null;
}
function inventory(files) {
  const groups=new Map(), rows=[];
  for(const path of files) {
    const s=fs.readFileSync(path,'utf8'); let encoded=0,decoded=0,rgba=0,unknown=0,count=0;
    for(const m of s.matchAll(/data:image\/([a-z0-9.+-]+);base64,([A-Za-z0-9+/]+={0,2})/gi)){
      const p=m[2], bytes=p.length*3/4-(p.endsWith('==')?2:p.endsWith('=')?1:0);
      if(!Number.isInteger(bytes)) throw Error('Malformed payload: '+path+' at '+m.index);
      const d=m[1].toLowerCase()==='webp'?webpDimensions(p):null;
      const name=s.slice(Math.max(0,m.index-100),m.index).match(/([A-Za-z0-9_$]+)\s*:\s*["']$/)?.[1]||'offset'+m.index;
      const key=m[1].toLowerCase()+':'+p;
      const g=groups.get(key)||{length:p.length,bytes,uses:[],dimensions:d};
      g.uses.push({path,name});groups.set(key,g);count++;encoded+=p.length;decoded+=bytes;
      if(d&&d[0]>0&&d[1]>0) rgba+=d[0]*d[1]*4; else unknown++;
    }
    if(count) rows.push({path,count,encoded,decoded,rgba,unknown});
  }
  const duplicates=[...groups.values()].filter(g=>g.uses.length>1).sort((a,b)=>b.length*(b.uses.length-1)-a.length*(a.uses.length-1));
  const totals=rows.reduce((a,b)=>({count:a.count+b.count,encoded:a.encoded+b.encoded,decoded:a.decoded+b.decoded,rgba:a.rgba+b.rgba,unknown:a.unknown+b.unknown}),{count:0,encoded:0,decoded:0,rgba:0,unknown:0});
  return {files:rows,totals,unique:groups.size,duplicateGroups:duplicates.length,duplicateReferences:totals.count-groups.size,redundantEncoded:duplicates.reduce((s,g)=>s+g.length*(g.uses.length-1),0),redundantDecoded:duplicates.reduce((s,g)=>s+g.bytes*(g.uses.length-1),0),duplicates};
}
// Candidate only: preserve original sampled RGBA by storing R/G;
// WebGL2 normalized RG samples default B=0,A=1. Never changes engine textures.
function packRoughnessRG(rgba){
  if(rgba.length%4) throw Error('Invalid RGBA length');
  const rg=new Uint8Array(rgba.length/2);
  for(let i=0,j=0;i<rgba.length;i+=4,j+=2){
    if(rgba[i+2]!==0||rgba[i+3]!==255) throw Error('Not losslessly representable as RG');
    rg[j]=rgba[i];rg[j+1]=rgba[i+1];
  }
  return rg;
}
function expandRoughnessRG(rg){
  if(rg.length%2) throw Error('Invalid RG length');
  const rgba=new Uint8Array(rg.length*2);
  for(let i=0,j=0;i<rg.length;i+=2,j+=4){rgba[j]=rg[i];rgba[j+1]=rg[i+1];rgba[j+2]=0;rgba[j+3]=255;}
  return rgba;
}
// Return an exact one-pixel representation only if every RGBA pixel is identical.
// Caller must still verify that no consumer uses texture dimensions or derivatives of texels.
function collapseConstantRGBA(rgba) {
  if(rgba.length<4||rgba.length%4) throw Error('Invalid RGBA length');
  for(let i=4;i<rgba.length;i++) if(rgba[i]!==rgba[i%4]) return null;
  return rgba.slice(0,4);
}
function mipTexels(w,h) {
  if(!Number.isInteger(w)||!Number.isInteger(h)||w<1||h<1) throw Error('Invalid dimensions');
  let n=0;while(true){n+=w*h;if(w===1&&h===1)return n;w=Math.max(1,Math.floor(w/2));h=Math.max(1,Math.floor(h/2));}
}
if(require.main===module){
  const files=process.argv.slice(2);
  const paths=files.length?files:fs.readdirSync('src').filter(x=>x.endsWith('.js')).sort().map(x=>'src/'+x);
  console.log(JSON.stringify(inventory(paths),null,2));
}
module.exports={inventory,webpDimensions,packRoughnessRG,expandRoughnessRG,mipTexels,collapseConstantRGBA};
