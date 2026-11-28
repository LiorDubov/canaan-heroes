// node v2/test-ranged.js — ranged shots lose 40% damage beyond FARD tiles
const E=require('./engine.js');
const side=()=>({atk:0,def:0,bonus:0,sk:{}});
const b={A:side(),D:side(),buff:{a:0,d:0}};
const arch={u:'i3',n:20,side:'a',x:0,y:0},foe=d=>({u:'p1',n:10,side:'d',x:d,y:0,hp:8});
const ok=(c,m)=>{if(!c)throw new Error(m)};
const near=E.dmgRange(b,arch,foe(E.FARD),1,'shoot'),far=E.dmgRange(b,arch,foe(E.FARD+1),1,'shoot');
ok(!E.farShot(arch,foe(E.FARD)),'distance FARD must be near');ok(E.farShot(arch,foe(E.FARD+1)),'distance FARD+1 must be far');
for(const i of[0,1])ok(Math.abs(far[i]/near[i]-.6)<.02,'far/near should be 0.6, got '+far[i]/near[i]);
const mel=E.dmgRange(b,arch,foe(E.FARD+4),1,'melee');ok(mel[0]===near[0],'melee is never reduced by distance');
const sling={...arch,u:'i1'};ok(E.dmgRange(b,sling,foe(E.FARD+1),1,'shoot')[0]<E.dmgRange(b,sling,foe(1),1,'shoot')[0],'slingers also lose damage far away');
console.log('ranged ok: near',near,'far',far);
