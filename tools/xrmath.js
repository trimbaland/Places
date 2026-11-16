const fs = require('fs'); const src = fs.readFileSync(__dirname + '/../src/14_xr_headset_vr.js', 'utf8');
const i = src.indexOf('function xrOffset'), j = src.indexOf('function xrPlace'); eval(src.slice(i, j));
// quaternion helpers
const qmul = (a, b) => ({ x: a.w*b.x + a.x*b.w + a.y*b.z - a.z*b.y, y: a.w*b.y - a.x*b.z + a.y*b.w + a.z*b.x, z: a.w*b.z + a.x*b.y - a.y*b.x + a.z*b.w, w: a.w*b.w - a.x*b.x - a.y*b.y - a.z*b.z });
const qinv = q => ({ x: -q.x, y: -q.y, z: -q.z, w: q.w });
const rot = (q, v) => { const p = qmul(qmul(q, { x: v.x, y: v.y, z: v.z, w: 0 }), qinv(q)); return { x: p.x, y: p.y, z: p.z }; };
const yawOf = q => { const f = rot(q, { x: 0, y: 0, z: -1 }); return Math.atan2(-f.x, -f.z); };
let worst = 0;
for (let n = 0; n < 2000; n++) {
  const hb = { x: (Math.random() - 0.5) * 4, y: 1 + Math.random(), z: (Math.random() - 0.5) * 4 }, yb = (Math.random() - 0.5) * 6, qb = { x: 0, y: Math.sin(yb / 2), z: 0, w: Math.cos(yb / 2) };
  const X = (Math.random() - 0.5) * 30, Z = (Math.random() - 0.5) * 30, yawW = (Math.random() - 0.5) * 6, floor = Math.random() * 2 - 1;
  const keep = Math.random() < 0.3, psiNow = (Math.random() - 0.5) * 6;
  const r = xrOffset(hb, yb, X, Z, keep ? undefined : yawW, psiNow, floor);
  // pose in the offset space: q⁻¹ (b − p), orientation q⁻¹ · qb
  const d = { x: hb.x - r.pos.x, y: hb.y - r.pos.y, z: hb.z - r.pos.z }, n2 = rot(qinv(r.rot), d), on = qmul(qinv(r.rot), qb);
  const wantYaw = keep ? yb + psiNow : yawW, dyaw = Math.atan2(Math.sin(yawOf(on) - wantYaw), Math.cos(yawOf(on) - wantYaw));
  worst = Math.max(worst, Math.abs(n2.x - X), Math.abs(n2.z - Z), Math.abs(n2.y - (hb.y + floor)), Math.abs(dyaw));
}
console.log('worst error', worst.toExponential(2));
