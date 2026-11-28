// node v2/test-engine.js — simulates random games with AI battles, then full computer-vs-computer games
const E=require('./engine.js');
let flees=0,surrs=0,lucks=0,bals=0,tents=0,weeks=0,sites=0,banks=0,abil=0,freed=0,games=0,over=0,battles=0,sieges=0,arts=0,drops=0,spells=0,skills=0,ups=0,trades=0,dwells=0,upU=0;
const check=st=>{st.pl.forEach(P=>P.heroes.forEach(h=>{if(h.mana<0||h.mana>E.hMana(h)+1)throw 'mana '+h.mana;Object.values(h.sk).forEach(v=>{if(v>3)throw 'skill>3'});if(Object.keys(h.sk).length>5)throw 'skills>5'}));for(const Q of st.pl){if(['g','m','h','b'].some(k=>Q[k]<0))throw 'neg';Q.heroes.forEach(h=>{if(h.army.length>7)throw 'army>7';h.army.forEach(a=>{if(!(a.n>0))throw 'bad n'})})}
 if(!st.fog||st.fog.length!==2||st.fog.some(f=>f.length!==E.W*E.H))throw 'fog';if(st.t.length!==E.W*E.H)throw 'dims';
 const ids=new Set();st.objs.forEach(o=>{if(ids.has(o.id))throw 'dup obj id';ids.add(o.id)})};
const fight=st=>{battles++;const n0=st.bt.fxn;if(st.bt.kind==='siege'){sieges++;if(!st.bt.wall)throw 'no wall'}st.bt.auto=[1,1,1,1];let g=0;const bk=st.bt.kind==='monster'&&E.objAt(st,st.bt.tx,st.bt.ty).bank;
 while(st.bt&&g++<3000){const s=E.cur(st.bt);if(s&&Math.random()<.01){const k=Math.random()<.5?'surr':'flee';if(E.bAct(st,{t:k})){k==='surr'?surrs++:flees++;break}}if(!E.bAct(st,E.aiAct(st.bt))&&!E.bAct(st,{t:'def'}))throw 'stuck'}if(st.bt)throw 'battle never ended';spells+=st.lastB.fx.filter(e=>e.k==='spell').length;const F=st.lastB.fx;lucks+=F.filter(e=>e.luck).length;bals+=F.filter(e=>e.k==='bal').length;tents+=F.filter(e=>e.k==='tent').length;abil+=F.filter(e=>e.sw).length;if(bk&&st.lb.win==='a')banks++};
for(const n of [2,4])for(let seed=1;seed<46;seed++){
 const size=['s','m','l'][seed%3],type=['mix','desert','hills','forest'][seed%4];const st=E.newGame(seed,n,{size,type});st.status='playing';
 if(st.objs.filter(o=>o.k==='art').length<8)throw 'arts missing';if(!st.objs.some(o=>o.k==='tree')||!st.objs.some(o=>o.bank))throw 'h3 sites missing';if(!st.objs.some(o=>o.k==='dwell')||!st.objs.some(o=>o.k==='market'))throw 'new objects missing';
 for(let c of E.CAST.slice(0,n)){const s2=JSON.parse(JSON.stringify(st));s2.objs=[];const h=s2.pl[0].heroes[0];h.x=E.CAST[0][0];h.y=E.CAST[0][1];if(c!==E.CAST[0]&&!E.mapPath(s2,h,c[0]+1,c[1]))throw 'disconnected seed '+seed;}
 for(let t=0;t<200&&st.status==='playing';t++){
  const p=st.turn,P=st.pl[p];
  P.heroes.forEach(h=>{while(h.picks.length){E.pickSkill(st,h,Math.random()<.5?0:1);skills++}});
  for(let i=5;i>=0;i--)E.recruit(st,p,i,1e9);
  for(const w of['hall',1,2,3,4,5,'fort','sm','mk','u0','u1','u2','u3','u4','u5'])if(!E.canBuild(st,p,w)){E.build(st,p,w);break}
  ups+=E.upgradeTroops(st,p);if(E.markets(st,p)){trades+=E.trade(st,p,'b',2)+E.trade(st,p,'m',1,true)+E.exch(st,p,'h','b',1);const g0=P.g;if(E.exch(st,p,'g','g',1))throw 'self trade'}
  P.heroes.forEach(h=>{const o=E.objAt(st,h.x,h.y);if(o&&o.k==='dwell')dwells+=E.recruitDwell(st,h,o.id,1e9);h.army.forEach(a=>{if(E.U[a.u].up)upU++})});
  if(P.heroes.length<2&&!E.canHire(st,p))E.hire(st,p);
  for(const k of['bal','tent'])if(!E.canBuyWM(st,p,k))E.buyWM(st,p,k);if(P.heroes.length>1&&E.canMeet(st,P.heroes[0],P.heroes[1]))E.moveStack(st,p,P.heroes[0].id,P.heroes[1].id,0,1);
  for(const h of [...P.heroes])for(let mv=0;mv<5&&st.status==='playing';mv++){
   if(!P.heroes.includes(h)||h.mp<2)break;
   let goal=null,best=1e9;const pow=h.army.reduce((a,x)=>a+x.n,0);
   const enemyTowns=E.CAST.slice(0,n).map((c,i)=>({c,i})).filter(o=>st.pl[o.i].alive&&E.teamOf(o.i)!==E.teamOf(p));
   if(st.day>14&&pow>60&&enemyTowns.length)goal=enemyTowns[0].c;
   else for(const o of st.objs){if(o.k==='mine'&&o.o===p)continue;if(o.k==='shrine'&&h.vis.includes(o.id))continue;const d=Math.abs(o.x-h.x)+Math.abs(o.y-h.y);if(d<best&&E.mapPath(st,h,o.x,o.y)){best=d;goal=[o.x,o.y]}}
   if(!goal&&enemyTowns.length)goal=enemyTowns[0].c;if(!goal)break;
   const path=E.mapPath(st,h,goal[0],goal[1]);if(!path)break;const na=h.arts.length;const r=E.commitMove(st,h,path);if(!r.ok)break;if(r.freed)freed++;if(r.msg&&/עץ הדעת|אבן העזר|טחנה|בבאר|בעלת האוב|אורוות|באר מרים/.test(r.msg))sites++;if(h.arts.length>na)arts++;if(r.dwell)dwells+=E.recruitDwell(st,h,r.dwell,1e9);
   if(st.bt){const before=st.objs.filter(o=>o.k==='art').length;fight(st);if(st.objs.filter(o=>o.k==='art').length>before)drops++}
  }
  const d0=st.day;E.endTurn(st);check(st);if(st.day!==d0&&(st.day-1)%7===0){if(!st.wev)throw 'no week event';weeks++}
 }
 games++;if(st.status==='over')over++;
}
/* computer vs computer, through aiPlan/aiEco exactly as the UI runs it */
let aiGames=0,aiOver=0,aiSteps=0;
for(const n of [2,4])for(let seed=500;seed<530;seed++){
 const st=E.newGame(seed,n,{size:['s','m','l'][seed%3],type:['mix','desert','hills','forest'][seed%4]});st.status='playing';st.pl.forEach(P=>P.ai=1);
 for(let k=0;k<20000&&st.status==='playing';k++){
  if(st.bt){fight(st);continue}
  const a=E.aiPlan(st,st.turn);if(!a)throw 'no plan';aiSteps++;
  if(a.t==='eco')E.aiEco(st,st.turn);
  else if(a.t==='end'){E.endTurn(st);check(st);if(st.day>150)break}
  else if(a.t==='dwell'){dwells+=E.recruitDwell(st,E.heroById(st,a.hid),a.oid,1e9)}
  else{const h=E.heroById(st,a.hid);const r=E.commitMove(st,h,a.path);if(!r.ok)throw 'ai move failed: '+r.msg}
 }
 aiGames++;if(st.status==='over')aiOver++;
}
console.log({flees,surrs,lucks,bals,tents,weeks,sites,banks,abil,freed,games,over,battles,sieges,arts,drops,spells,skills,ups,upU,trades,dwells,aiGames,aiOver,aiSteps,stateBytes:JSON.stringify(E.newGame(3,4)).length});
if(!spells||!skills||!ups||!trades||!dwells)throw 'coverage: new features not exercised';
if(!sieges||!arts||aiOver<aiGames*.5)throw 'coverage: sieges/arts/ai wins too low';
if(!flees||!surrs||!lucks||!bals||!tents||!weeks||!sites||!abil)throw 'coverage: heroes 3 features not exercised';
/* older saves without the new fields still load */
{const st=E.newGame(9,2);delete st.W;delete st.H;st.pl.forEach(P=>{delete P.up;P.heroes.forEach(h=>{delete h.sk;delete h.picks;delete h.mana})});E.useGame(st);if(E.W!==32||!st.pl[0].up||st.pl[0].heroes[0].mana!==20)throw 'useGame'}
