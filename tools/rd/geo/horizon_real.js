// node tools/rd/geo/horizon_real.js GEO_DATA.js VARNAME > real.json: horizon elevation every 2 degrees of relative bearing (Claude, v75)
const fs=require('fs');const src=fs.readFileSync('/home/claude/places/rd/R3/geo_sampler.js','utf8');const data=fs.readFileSync(process.argv[2],'utf8');
const f=new Function(src+'\n'+data+'\nreturn rdGeoSampler('+process.argv[3]+');');const s=f();
const out=[];for(let b=-180;b<180;b+=2)out.push([b,+s.horizonDeg(b).toFixed(2)]);console.log(JSON.stringify(out));
