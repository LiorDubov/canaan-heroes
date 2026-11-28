// node v2/test-h3.js — quick checks for the Heroes 3 mechanics (abilities, retreat, surrender, machines, fort, meeting, sites)
const E=require('./engine.js');
/* targeted checks */
{const st=E.newGame(77,2);st.status='playing';const h=st.pl[0].heroes[0];
 /* retreat: hero goes home alive with no army */
 st.objs=st.objs.filter(o=>o.k!=='monster');const sp=[h.x+3,h.y];st.objs.push({k:'monster',u:'m3',n:40,id:9999,x:sp[0],y:sp[1]});
 const path=E.mapPath(st,h,sp[0],sp[1]);E.commitMove(st,h,path);if(!st.bt)throw 'no battle';if(!E.bAct(st,{t:'flee'}))throw 'flee refused';
 if(st.bt||!st.pl[0].heroes.includes(h)||h.army.length||h.x!==E.CAST[0][0]||h.y!==E.CAST[0][1])throw 'flee result';
 if(!E.canSurr||E.surrCost({A:{},D:{},st:[]},'a')!==0)throw 'surrCost';
 /* abilities */
 if(!E.hasAb('i3u','dbl')||E.hasAb('i3','dbl')||!E.hasAb('i6u','sweep'))throw 'abilities';
 /* specialties */
 if(E.specOf('דוד').u!=='i1'||!E.specTxt('דלילה'))throw 'spec';
 /* fort growth */
 const P=st.pl[0];P.g=1e5;P.b=99;P.h=99;P.m=99;P.dw[1]=1;P.built=0;if(!E.build(st,0,'fort'))throw 'fort';if(P.fort!==1)throw 'fort lvl';
}


/* surrender to a hero: pays gold to the enemy and keeps the army */
{const st=E.newGame(78,2);st.status='playing';const a=st.pl[0].heroes[0],d=st.pl[1].heroes[0];
 d.x=a.x+2;d.y=a.y;d.army=[{u:'p1',n:200}];a.army=[{u:'i1',n:30}];a.mp=30;st.pl[0].g=50000;const g0=st.pl[1].g;
 E.commitMove(st,a,E.mapPath(st,a,d.x,d.y));if(!st.bt)throw 'no hero battle';
 let g=0;while(st.bt&&E.cur(st.bt).side!=='a'&&g++<50)E.bAct(st,E.aiAct(st.bt));
 if(st.bt){const c=E.surrCost(st.bt,'a');if(!E.bAct(st,{t:'surr'}))throw 'surr refused';if(st.pl[1].g<g0+c||!a.army.length||a.x!==E.CAST[0][0])throw 'surr result'}}
/* war machines fire at the start of a round */
{const st=E.newGame(79,2);st.status='playing';const h=st.pl[0].heroes[0];h.wm={bal:1,tent:1};h.army=[{u:'i2',n:20}];
 st.objs=st.objs.filter(o=>o.k!=='monster');st.objs.push({k:'monster',u:'m1',n:30,id:9998,x:h.x+2,y:h.y});E.commitMove(st,h,E.mapPath(st,h,h.x+2,h.y));
 const B=st.bt||st.lastB;if(!B.fx.some(e=>e.k==='bal'))throw 'ballista did not fire'}
/* hero meeting */
{const st=E.newGame(80,2);st.status='playing';const P=st.pl[0];P.g=99999;const h1=P.heroes[0],h2=E.hire(st,0);h2.x=h1.x+1;h2.y=h1.y;
 if(!E.canMeet(st,h1,h2))throw 'meet';const n0=h1.army.length;if(!E.moveStack(st,0,h1.id,h2.id,0,1e9))throw 'move stack';if(h1.army.length!==n0-1)throw 'stack moved';
 h1.army=[{u:'i1',n:1}];if(E.moveStack(st,0,h1.id,h2.id,0,1))throw 'emptied a hero';h1.arts=['sling'];if(!E.giveArt(st,0,h1.id,h2.id,0)||!h2.arts.includes('sling'))throw 'art'}
/* sites: tree, prison, witch, mill */
{const st=E.newGame(81,2);st.status='playing';const h=st.pl[0].heroes[0];const visit=k=>{const o=st.objs.find(o=>o.k===k);st.objs=st.objs.filter(q=>q===o||q.k!=='monster');h.x=o.x+1;h.y=o.y;if(!E.inb||true){}h.mp=99;return E.commitMove(st,h,E.mapPath(st,h,o.x,o.y))};
 const l0=h.lvl;visit('tree');if(h.lvl!==l0+1)throw 'tree';const n0=st.pl[0].heroes.length;const r=visit('prison');if(st.pl[0].heroes.length!==n0+1||!r.freed)throw 'prison';
 const w=st.objs.find(o=>o.k==='witch');visit('witch');if(!h.sk[w.s])throw 'witch';const m=st.objs.find(o=>o.k==='mill'),r0=st.pl[0][m.r];visit('mill');if(st.pl[0][m.r]!==r0+m.n)throw 'mill';const r1=visit('mill');if(st.pl[0][m.r]!==r0+m.n)throw 'mill twice'}
/* week event */
{const st=E.newGame(82,2);st.status='playing';E.newWeek(st);if(!st.wev||!E.wevTxt(st.wev))throw 'week'}
console.log('h3 checks ok');
