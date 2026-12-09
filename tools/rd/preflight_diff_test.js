const assert=require('node:assert/strict'),{RDPreflightDiff:D}=require('./preflight_diff.js');
const a=(kind,label,x,detail,score=55)=>({kind,label,at:[x,0,0],detail,score});
const old=[a('sunk','cushion',0,'-20mm'),a('back-face','wall',2,'12 red pixels',100),a('floating','lamp',3,'8mm')];
const current=[a('sunk','cushion',.03,'-21mm'),a('sunk','cushion',.06,'-59mm'),a('back-face','wall',2,'3518 red pixels',100),a('doorway','console',4,'blocked',90),a('floating','lamp',3,'8mm')];
const d=D.diff(current,old);assert.equal(d.length,3);assert.equal(d[0].kind,'doorway');assert.equal(d[1].kind,'sunk');assert.equal(d[2].change,'worsened');
assert.equal(D.diff(old,old).length,0);
assert.equal(D.diff([a('sunk','cushion',0,'-45mm')],old)[0].change,'worsened');
assert.equal(D.diff([a('sunk','cushion',.2,'-20mm')],old)[0].change,'new');
console.log('PASS baseline identity, moved/new, one-to-one matching, severity and prioritization');
