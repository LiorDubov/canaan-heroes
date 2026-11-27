// node v2/test-engine.js — simulates random games with AI battles, then full computer-vs-computer games
const E=require('./engine.js');
let games=0,over=0,battles=0,sieges=0,arts=0,drops=0;
const check=st=>{for(const Q of st.pl){if(['g','m','h','b'].some(k=>Q[k]<0))throw 'neg';Q.heroes.forEach(h=>{if(h.army.length>7)throw 'army>7';h.army.forEach(a=>{if(!(a.n>0))throw 'bad n'})})}
 if(!st.fog||st.fog.length!==2||st.fog.some(f=>f.length!==E.W*E.H))throw 'fog';
 const ids=new Set();st.objs.forEach(o=>{if(ids.has(o.id))throw 'dup obj id';ids.add(o.id)})};
const fight=st=>{battles++;if(st.bt.kind==='siege'){sieges++;if(!st.bt.wall)throw 'no wall'}st.bt.auto=[1,1,1,1];let g=0;while(st.bt&&g++<3000){if(!E.bAct(st,E.aiAct(st.bt))&&!E.bAct(st,{t:'def'}))throw 'stuck'}if(st.bt)throw 'battle never ended'};
for(const n of [2,4])for(let seed=1;seed<70;seed++){
 const st=E.newGame(seed,n);st.status='playing';
 if(st.objs.filter(o=>o.k==='art').length!==8)throw 'arts missing';
 for(let c of E.CAST.slice(0,n)){const s2=JSON.parse(JSON.stringify(st));s2.objs=[];const h=s2.pl[0].heroes[0];h.x=E.CAST[0][0];h.y=E.CAST[0][1];if(c!==E.CAST[0]&&!E.mapPath(s2,h,c[0]+1,c[1]))throw 'disconnected seed '+seed;}
 for(let t=0;t<200&&st.status==='playing';t++){
  const p=st.turn,P=st.pl[p];
  for(let i=5;i>=0;i--)E.recruit(st,p,i,1e9);
  for(const w of['hall',1,2,3,4,5])if(!E.canBuild(st,p,w)){E.build(st,p,w);break}
  if(P.heroes.length<2&&!E.canHire(st,p))E.hire(st,p);
  for(const h of [...P.heroes])for(let mv=0;mv<5&&st.status==='playing';mv++){
   if(!P.heroes.includes(h)||h.mp<2)break;
   let goal=null,best=1e9;const pow=h.army.reduce((a,x)=>a+x.n,0);
   const enemyTowns=E.CAST.slice(0,n).map((c,i)=>({c,i})).filter(o=>st.pl[o.i].alive&&E.teamOf(o.i)!==E.teamOf(p));
   if(st.day>14&&pow>60&&enemyTowns.length)goal=enemyTowns[0].c;
   else for(const o of st.objs){if(o.k==='mine'&&o.o===p)continue;if(o.k==='shrine'&&h.vis.includes(o.id))continue;const d=Math.abs(o.x-h.x)+Math.abs(o.y-h.y);if(d<best&&E.mapPath(st,h,o.x,o.y)){best=d;goal=[o.x,o.y]}}
   if(!goal&&enemyTowns.length)goal=enemyTowns[0].c;if(!goal)break;
   const path=E.mapPath(st,h,goal[0],goal[1]);if(!path)break;const na=h.arts.length;const r=E.commitMove(st,h,path);if(!r.ok)break;if(h.arts.length>na)arts++;
   if(st.bt){const before=st.objs.filter(o=>o.k==='art').length;fight(st);if(st.objs.filter(o=>o.k==='art').length>before)drops++}
  }
  E.endTurn(st);check(st);
 }
 games++;if(st.status==='over')over++;
}
/* computer vs computer, through aiPlan/aiEco exactly as the UI runs it */
let aiGames=0,aiOver=0,aiSteps=0;
for(const n of [2,4])for(let seed=500;seed<530;seed++){
 const st=E.newGame(seed,n);st.status='playing';st.pl.forEach(P=>P.ai=1);
 for(let k=0;k<20000&&st.status==='playing';k++){
  if(st.bt){fight(st);continue}
  const a=E.aiPlan(st,st.turn);if(!a)throw 'no plan';aiSteps++;
  if(a.t==='eco')E.aiEco(st,st.turn);
  else if(a.t==='end'){E.endTurn(st);check(st);if(st.day>150)break}
  else{const h=E.heroById(st,a.hid);const r=E.commitMove(st,h,a.path);if(!r.ok)throw 'ai move failed: '+r.msg}
 }
 aiGames++;if(st.status==='over')aiOver++;
}
console.log({games,over,battles,sieges,arts,drops,aiGames,aiOver,aiSteps,stateBytes:JSON.stringify(E.newGame(3,4)).length});
if(!sieges||!arts||aiOver<aiGames*.5)throw 'coverage: sieges/arts/ai wins too low';
