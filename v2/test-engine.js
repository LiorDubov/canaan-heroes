// node test-engine.js  — simulates random games with AI battles
const E=require('./engine.js');
let games=0,over=0,battles=0;
for(const n of [2,4])for(let seed=1;seed<120;seed++){
 const st=E.newGame(seed,n);st.status='playing';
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
   const path=E.mapPath(st,h,goal[0],goal[1]);if(!path)break;const r=E.commitMove(st,h,path);if(!r.ok)break;
   if(st.bt){battles++;st.bt.auto=[1,1,1,1];let g=0;while(st.bt&&g++<3000){if(!E.bAct(st,E.aiAct(st.bt))&&!E.bAct(st,{t:'def'}))throw 'stuck'}if(st.bt)throw 'battle never ended'}
  }
  E.endTurn(st);
  for(const Q of st.pl){if(['g','m','h','b'].some(k=>Q[k]<0))throw 'neg';Q.heroes.forEach(h=>{if(h.army.length>7)throw 'army>7';h.army.forEach(a=>{if(!(a.n>0))throw 'bad n'})})}
 }
 games++;if(st.status==='over')over++;
}
console.log({games,over,battles,stateBytes:JSON.stringify(E.newGame(3,4)).length});
