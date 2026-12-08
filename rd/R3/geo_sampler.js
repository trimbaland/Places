/* R3 data-only runtime adapter; no Three dependency, no network. */
function rdGeoSampler(d, decode=atob) {
  const s=decode(d.height), n=d.angles*d.rings;
  if(s.length!==2*n||d.rings<2||d.angles<2||!(d.radius>0)||!(d.scale>0))throw Error('Invalid R3 grid');
  const h=new Uint16Array(n);
  for(let i=0;i<n;i++)h[i]=s.charCodeAt(2*i)|s.charCodeAt(2*i+1)<<8;
  const mix=(a,b,t)=>a+(b-a)*t;
  function geoH(x,z) {
    const r=Math.hypot(x,z);
    if(!Number.isFinite(r)||r>d.radius)return null;
    const a=((Math.atan2(x,-z)/(2*Math.PI)+1)%1)*d.angles;
    const ai=Math.floor(a),aj=(ai+1)%d.angles;
    const u=Math.sqrt(r/d.radius)*(d.rings-1),i=Math.min(d.rings-2,Math.floor(u)),j=i+1;
    return d.offset+d.scale*mix(mix(h[ai*d.rings+i],h[ai*d.rings+j],u-i),mix(h[aj*d.rings+i],h[aj*d.rings+j],u-i),a-ai);
  }
  function horizonDeg(relativeBearing) {
    if(!Number.isFinite(relativeBearing))return null;
    const a=((relativeBearing%360+360)%360)/360*d.angles,i=Math.floor(a);
    return mix(d.horizon[i],d.horizon[(i+1)%d.angles],a-i);
  }
  return {geoH,horizonDeg,features:d.features,attribution:d.attribution,decodedBytes:h.byteLength};
}
if(typeof module!=='undefined')module.exports={rdGeoSampler};
