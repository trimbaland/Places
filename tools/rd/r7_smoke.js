// node tools/rd/r7_smoke.js. DOM-only fallback tests, not WebGL or headset validation.
const fs=require('fs'),assert=require('node:assert/strict');
async function test(path,button,expected){
 const html=fs.readFileSync(path,'utf8'),script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 const els=new Map(),document={getElementById(id){if(!els.has(id))els.set(id,{value:'Not tested',disabled:false,getContext:()=>null});return els.get(id);}};
 const nav={userAgent:'mock',xr:null};
 new Function('document','navigator','isSecureContext',script)(document,nav,false);
 await document.getElementById(button).onclick();
 assert.ok(document.getElementById('report').value.includes(expected));assert.equal(document.getElementById(button).disabled,false);
}
(async()=>{await test('rd/R7/multiview.html','run','WebGL2 unavailable');await test('rd/R7/quad-panel.html','start','secure HTTPS');console.log('PASS both pages parse, clean unsupported-device reports, start buttons restored');})().catch(e=>{console.error(e);process.exitCode=1;});
