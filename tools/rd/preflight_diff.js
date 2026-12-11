// Compare complete ranked reports, not the first 39 printed rows.
(function(root){
const magnitude=a=>{const d=a.detail||'';if(a.kind==='back-face')return +(d.match(/^(\d+) red pixels/)||[])[1];if(['sunk','floating','through-wall','cushion-back'].includes(a.kind))return Math.abs(+(d.match(/^(-?\d+)mm/)||[])[1]);return NaN;};
function worsened(a,b){const x=magnitude(a),y=magnitude(b);if(!Number.isFinite(x)||!Number.isFinite(y))return false;return x-y>=(a.kind==='back-face'?Math.max(20,.25*y):Math.max(10,.25*y));}
function diff(current,old){
 const used=new Set(),out=[];
 // Globally nearest one-to-one matches prevent two new objects hiding behind one old warning.
 const pairs=[];for(let i=0;i<current.length;i++)for(let j=0;j<old.length;j++){
  const a=current[i],b=old[j];if(a.kind!==b.kind||a.label!==b.label)continue;
  const d=Math.hypot(...a.at.map((v,k)=>v-b.at[k]));
  if(d<=.12||(a.kind==='back-face'&&a.viewSpot&&a.viewSpot===b.viewSpot))pairs.push([d,i,j]);
 }
 pairs.sort((a,b)=>a[0]-b[0]);const match=new Map();
 for(const [,i,j] of pairs)if(!match.has(i)&&!used.has(j)){match.set(i,j);used.add(j);}
 for(let i=0;i<current.length;i++){const a=current[i],b=old[match.get(i)];if(!b||worsened(a,b))out.push({...a,change:b?'worsened':'new',previous:b?.detail});}
 const priority=a=>a.score+(['sunk','doorway'].includes(a.kind)?100:0);
 return out.sort((a,b)=>priority(b)-priority(a));
}
root.RDPreflightDiff={diff};
})(typeof module!=='undefined'?module.exports:window);
