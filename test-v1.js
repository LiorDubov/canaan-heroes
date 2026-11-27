const fs=require('fs');const html=fs.readFileSync('./index.html','utf8');
const eng=html.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
eval(eng+`;global.E={genMap,newGame,mapPath,planMove,commitMove,endTurn,build,recruit,canBuild,bAct,aiAct,cur,startBattle,heroAt,CAST,W,H,COST,idx,objAt,maxRecruit,heroInCastle,FIGHT,targetKind};`);
let battles=0,wins=0,rounds=0,games=0,over=0,maxObjs=0;
for(let seed=1;seed<300;seed++){
 const st=E.newGame(seed);st.status='playing';
 // map checks
 if(st.t.length!==E.W*E.H) throw 'len';
 {const c=JSON.parse(JSON.stringify(st));c.objs=[];if(!E.mapPath(c,0,...E.CAST[1])) throw 'no path castle seed '+seed;}
 for(const o of st.objs){ if(!E.mapPath(st,0,o.x,o.y)&&!E.mapPath(st,1,o.x,o.y)) {/* may be enclosed by other objects - acceptable but count */} }
 maxObjs=Math.max(maxObjs,st.objs.length);
 // play: greedy players walk to nearest object, then enemy castle; recruit max each turn
 for(let turn=0;turn<120&&st.status==='playing';turn++){
  const p=st.turn;
  for(let i=5;i>=0;i--)E.recruit(st,p,i,1e9);
  for(let w of ["hall",1,2,3,4,5]) if(!E.canBuild(st,p,w)){E.build(st,p,w);break;}
  for(let mv=0;mv<6&&st.status==='playing';mv++){
   const h=st.pl[p].hero; if(!h.alive||h.mp<2)break;
   let targets=st.objs.filter(o=>!(o.k==='mine'&&o.o===p)&&!(o.k==='shrine'&&h.vis.includes(o.id)));
   let goal=null,best=1e9;
   const armyN=h.army.reduce((t,a)=>t+a.n,0);
   if(st.day>12&&armyN>60){goal=E.CAST[1-p];}
   else for(const o of targets){const d=Math.abs(o.x-h.x)+Math.abs(o.y-h.y);if(d<best){const pp=E.mapPath(st,p,o.x,o.y);if(pp){best=d;goal=[o.x,o.y]}}}
   if(!goal)goal=E.CAST[1-p];
   const path=E.mapPath(st,p,goal[0],goal[1]); if(!path)break;
   const r=E.commitMove(st,p,path); if(!r.ok)break;
   if(st.bt){battles++;st.bt.auto=[1,1];let g=0;while(st.bt&&g++<2000){const a=E.aiAct(st.bt);if(!E.bAct(st,a)) {if(!E.bAct(st,{t:'def'})) throw 'stuck '+JSON.stringify(a);}}
     if(st.bt) throw 'battle never ended'; rounds++; if(st.lb.win==='a')wins++;}
  }
  E.endTurn(st);
  // invariants
  for(const P of st.pl){ if(P.g<0||P.w<0||P.s<0) throw 'neg res'; if(P.hero.army.length>7) throw 'army>7'; P.hero.army.forEach(a=>{if(!(a.n>0))throw 'bad n '+JSON.stringify(a)}); }
  JSON.stringify(st);
 }
 games++; if(st.status==='over')over++;
}
console.log({games,over,battles,attackerWins:wins,maxObjs});
const sz=JSON.stringify(E.newGame(5)).length;console.log('state bytes',sz);
