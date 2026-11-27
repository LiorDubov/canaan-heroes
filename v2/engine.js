/* גיבורי כנען - engine v2 (pure logic, no DOM) */
const W=32,H=22,MP=22,BW=12,BH=8,MAXHEROES=3,HIRE=2500;
const COST={g:2,s:2,f:3,h:3};
const TERN={g:'עשב',s:'חול',f:'יער',h:'גבעות',w:'מים',m:'הרים'};
const U={
 i1:{n:'קלעים',s:'קלע',hp:6,a:3,d:2,mn:1,mx:2,sp:5,r:1,c:40,g:12,vs:{p6:2},note:'כמו דוד מול גוליית'},
 i2:{n:'נושאי חנית',s:'חנית',hp:12,a:5,d:6,mn:2,mx:3,sp:4,c:80,g:8,vs:{p3:1.5,p5:1.5}},
 i3:{n:'קשתי בנימין',s:'קשת',hp:14,a:7,d:4,mn:3,mx:5,sp:5,r:1,c:150,g:5,vs:{p1:1.5,p2:1.5}},
 i4:{n:'כהנים עם שופר',s:'כהנים',hp:12,a:2,d:5,mn:1,mx:2,sp:4,c:140,g:4,mor:1,vs:{}},
 i5:{n:'פרשי גמלים',s:'גמלים',hp:35,a:11,d:10,mn:6,mx:9,sp:7,c:350,g:3,vs:{p2:1.5,p4:1.5}},
 i6:{n:'שמשון',s:'שמשון',hp:160,a:20,d:16,mn:25,mx:35,sp:7,c:2500,g:1,vs:{p6:1.5,p5:1.3}},
 p1:{n:'רגלים פלשתים',s:'רגלי',hp:8,a:4,d:3,mn:1,mx:3,sp:5,c:45,g:12,vs:{i4:1.5,i1:1.3}},
 p2:{n:'קשתים פלשתים',s:'קשת',hp:10,a:5,d:3,mn:2,mx:4,sp:4,r:1,c:90,g:8,vs:{i2:1.5,i1:1.3}},
 p3:{n:'לוחמי נוצות',s:'נוצות',hp:18,a:8,d:7,mn:3,mx:6,sp:5,c:160,g:5,vs:{i5:1.5}},
 p4:{n:'כוהני דגון',s:'כוהנים',hp:12,a:3,d:4,mn:1,mx:2,sp:4,c:140,g:4,mor:1,vs:{}},
 p5:{n:'רוכבי גמלים',s:'גמלים',hp:40,a:12,d:9,mn:7,mx:10,sp:8,c:380,g:3,vs:{i1:1.5,i3:1.5}},
 p6:{n:'ענקי גת',s:'ענק',hp:180,a:19,d:18,mn:28,mx:36,sp:4,c:2600,g:1,vs:{i2:1.5,i5:1.3}},
 m1:{n:'זאבים',s:'זאבים',hp:8,a:5,d:3,mn:2,mx:3,sp:7,vs:{}},
 m2:{n:'שודדים',s:'שודדים',hp:12,a:6,d:5,mn:2,mx:4,sp:5,vs:{}},
 m3:{n:'דובים',s:'דובים',hp:30,a:9,d:9,mn:4,mx:7,sp:5,vs:{}},
 m4:{n:'אריות',s:'אריות',hp:45,a:13,d:11,mn:7,mx:11,sp:8,vs:{}}
};
const FAC=[
 {k:'i',n:'בני ישראל',col:'#2f5fb3',spell:'הנחת תפילין',dfn:'קידוש',towns:['חברון','בית לחם'],heroes:['דוד','יונתן','גדעון','דבורה','יואב','ברק'],atk:2,def:1},
 {k:'p',n:'פלשתים',col:'#b3342b',spell:'קורבן לדגון',dfn:'ניסוך יין',towns:['גת','עקרון'],heroes:['אכיש מלך גת','סרן עקרון','פיכול','סרן אשקלון','דלילה','סרן עזה'],atk:1,def:2}
];
const DWC=[null,{g:500,m:5},{g:1200,m:5,b:5},{g:1500,h:8},{g:2500,m:10,b:10},{g:6000,h:10,b:15}];
const DWN={i:['מכלאת הרועים','בית הנשק','מטווח בנימין','משכן הכהנים','חאן הגמלים','בית שמשון'],p:['מחנה הרגלים','המטווח','אוהל הנוצות','מקדש דגון','חאן הגמלים','מגדל הענקים']};
const HALL=[{inc:500,n:'כפר'},{inc:1000,n:'עיר',c:{g:2000,m:5,b:5}},{inc:2000,n:'עיר מלוכה',c:{g:5000,h:8,b:10}}];
/* player p: team p%2 (0 Israel, 1 Philistines). p1 is mirror of p0, p3 mirror of p2 */
const CAST=[[3,H-5],[W-4,4],[3,4],[W-4,H-5]];
const RN={g:'זהב',m:'חלב',h:'דבש',b:'ארד'},RES=['g','m','h','b'];
const MINEN={g:'מכרה זהב',m:'דיר עיזים',h:'כוורת',b:'מכרה ארד'};
const MINC={g:400,m:2,h:2,b:2};
const ART={sling:{n:'קלע דוד',atk:2},shield:{n:'מגן ארד',def:2},boots:{n:'נעלי מדבר',mp:4},horn:{n:'קרן שמן',atk:1,def:1}};
const artTxt=a=>{const A=ART[a],t=[];if(A.atk)t.push('+'+A.atk+' התקפה');if(A.def)t.push('+'+A.def+' הגנה');if(A.mp)t.push('+'+A.mp+' צעדים');return t.join(', ')};
const artSum=(h,k)=>(h.arts||[]).reduce((t,a)=>t+(ART[a]&&ART[a][k]||0),0);
const hAtk=h=>h.atk+artSum(h,'atk'),hDef=h=>h.def+artSum(h,'def'),hMP=h=>MP+artSum(h,'mp');
const FOGR=5;
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const idx=(x,y)=>y*W+x,inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H,mir=(x,y)=>[W-1-x,H-1-y];
const cheb=(a,b,c,d)=>Math.max(Math.abs(a-c),Math.abs(b-d));
const ri=(R,a,b)=>a+Math.floor(R()*(b-a+1));
const teamOf=p=>p%2;
const townName=p=>FAC[teamOf(p)].towns[p>>1];

function genMap(seed,n){
 const R=rng(seed),t=Array(W*H).fill('g'),towns=CAST.slice(0,n);
 const put=(x,y,c)=>{if(!inb(x,y))return;t[idx(x,y)]=c;const[a,b]=mir(x,y);t[idx(a,b)]=c};
 const blob=(c,k,r0,r1)=>{for(let i=0;i<k;i++){const cx=R()*W,cy=R()*H,r=r0+R()*(r1-r0);for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const dx=x-cx,dy=y-cy;if(dx*dx+dy*dy<=r*r*(.7+R()*.5))put(x,y,c)}}};
 blob('s',6,1.5,3.2);blob('f',8,1.2,2.8);blob('h',5,1,2.4);blob('w',4,1.2,2.6);blob('m',5,.8,2);
 for(const[cx,cy]of CAST)for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++)if(inb(x,y))t[idx(x,y)]='g';
 const flood=()=>{const seen=new Uint8Array(W*H),q=[idx(...CAST[0])];seen[q[0]]=1;while(q.length){const c=q.pop(),x=c%W,y=(c/W)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(!inb(nx,ny))continue;const k=idx(nx,ny);if(seen[k]||!COST[t[k]])continue;seen[k]=1;q.push(k)}}return seen};
 const carve=(a,b)=>{const[x0,y0]=a,[x1,y1]=b,L=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=L;i++){const x=Math.round(x0+(x1-x0)*i/L),y=Math.round(y0+(y1-y0)*i/L);if(!COST[t[idx(x,y)]])put(x,y,'s')}};
 let seen=flood();
 for(const c of CAST)if(!seen[idx(...c)]){carve(CAST[0],c);seen=flood()}
 const occ=new Set(),objs=[];let id=1;
 const dT=(x,y)=>Math.min(...towns.map(c=>cheb(x,y,c[0],c[1])));
 const cand=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(!seen[idx(x,y)])continue;if(CAST.some(c=>cheb(x,y,c[0],c[1])<3))continue;cand.push([x,y])}
 const pick=pred=>{for(let k=0;k<600;k++){const c=cand[Math.floor(R()*cand.length)];const[x,y]=c,[a,b]=mir(x,y);if(occ.has(idx(x,y))||occ.has(idx(a,b))||!pred(x,y))continue;
   let near=false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(inb(x+dx,y+dy)&&occ.has(idx(x+dx,y+dy)))near=true;if(near&&k<450)continue;occ.add(idx(x,y));occ.add(idx(a,b));return c}return null};
 const add=(o,c)=>{if(!c)return;const[x,y]=c,[a,b]=mir(x,y);objs.push({...o,id:id++,x,y});objs.push({...o,id:id++,x:a,y:b})};
 /* mines near each western (Israel-side) town, mirrored for the Philistines */
 const west=n===4?[CAST[0],CAST[2]]:[CAST[0]];
 for(const tw of west)for(const r of['g','m','h','b'])add({k:'mine',r,o:-1},pick((x,y)=>{const d=cheb(x,y,tw[0],tw[1]);return d>=4&&d<=7&&d<=dT(x,y)+1}));
 for(const r of['g','b','h'])add({k:'mine',r,o:-1},pick((x,y)=>Math.abs(x-(W-1)/2)<=4));
 const piles=['g','g','m','h','c','b','b','g','m','c','h','g'];
 for(const r of piles)add({k:'pile',r,n:r==='g'?ri(R,5,10)*100:r==='c'?1500:ri(R,5,10)},pick(()=>true));
 for(const a of Object.keys(ART))add({k:'art',a},pick((x,y)=>dT(x,y)>=5));
 add({k:'shrine',r:'atk'},pick((x,y)=>dT(x,y)>=6));add({k:'shrine',r:'def'},pick((x,y)=>dT(x,y)>=6));add({k:'shrine',r:'atk'},pick((x,y)=>Math.abs(x-(W-1)/2)<=5));
 for(let i=0;i<15;i++){const c=pick((x,y)=>dT(x,y)>=4);if(!c)continue;const d=dT(c[0],c[1]);let u,k;
   if(d<=5){u='m1';k=ri(R,6,10)}else if(d<=8){if(R()<.5){u='m1';k=ri(R,12,20)}else{u='m2';k=ri(R,8,14)}}else if(d<=11){if(R()<.5){u='m2';k=ri(R,15,25)}else{u='m3';k=ri(R,6,10)}}else{if(R()<.5){u='m3';k=ri(R,10,16)}else{u='m4';k=ri(R,5,9)}}
   add({k:'monster',u,n:k},c)}
 return{t:t.join(''),objs};
}
function mkHero(st,p,name){const f=FAC[teamOf(p)];return{id:++st.hid,p,nm:name,x:CAST[p][0],y:CAST[p][1],atk:f.atk,def:f.def,lvl:1,xp:0,mp:MP,army:[],vis:[],arts:[]}}
function newGame(seed,n){
 n=n===4?4:2;const m=genMap(seed,n);
 const st={v:2,rev:0,seed,n,t:m.t,objs:m.objs,pl:[],day:1,turn:0,status:'waiting',winner:-1,bt:null,lb:null,lastB:null,log:[],hid:0};
 for(let p=0;p<n;p++){const f=FAC[teamOf(p)].k;const P={uid:null,team:teamOf(p),alive:1,g:2500,m:10,h:5,b:10,hall:0,dw:[1,0,0,0,0,0],av:[U[f+'1'].g,0,0,0,0,0],gar:[],built:0,week:1,heroes:[]};
  st.pl.push(P);const hn=FAC[teamOf(p)].heroes[(p>>1)*3];const h=mkHero(st,p,hn);h.army=[{u:f+'1',n:20},{u:f+'2',n:6}];P.heroes.push(h)}
 startTurn(st,0);st.log=[];st.chat=[];updFog(st);logf(st,'המשחק התחיל. בהצלחה!');return st;
}
function logf(st,m){st.log.push('יום '+st.day+': '+m);if(st.log.length>10)st.log.shift()}
const allHeroes=st=>st.pl.flatMap(P=>P.heroes);
const heroById=(st,id)=>allHeroes(st).find(h=>h.id===id)||null;
const objAt=(st,x,y)=>st.objs.find(o=>o.x===x&&o.y===y);
const heroAt=(st,x,y)=>allHeroes(st).find(h=>h.x===x&&h.y===y)||null;
const castleAt=(st,x,y)=>{for(let p=0;p<st.n;p++)if(st.pl[p].alive&&CAST[p][0]===x&&CAST[p][1]===y)return p;return -1};
const heroInTown=(st,p)=>st.pl[p].heroes.find(h=>h.x===CAST[p][0]&&h.y===CAST[p][1])||null;
function visSet(st,team){const v=new Uint8Array(W*H),R2=FOGR*FOGR+1;const mark=(cx,cy)=>{for(let y=cy-FOGR;y<=cy+FOGR;y++)for(let x=cx-FOGR;x<=cx+FOGR;x++)if(inb(x,y)&&(x-cx)*(x-cx)+(y-cy)*(y-cy)<=R2)v[idx(x,y)]=1};
 st.pl.forEach((P,p)=>{if(teamOf(p)!==team)return;P.heroes.forEach(h=>mark(h.x,h.y));if(P.alive)mark(CAST[p][0],CAST[p][1])});
 st.objs.forEach(o=>{if(o.k==='mine'&&o.o>=0&&teamOf(o.o)===team)mark(o.x,o.y)});return v}
function updFog(st){if(!Array.isArray(st.fog))st.fog=['',''];for(let t=0;t<2;t++){const v=visSet(st,t),f=st.fog[t]&&st.fog[t].length===W*H?st.fog[t].split(''):Array(W*H).fill('0');for(let i=0;i<W*H;i++)if(v[i])f[i]='1';st.fog[t]=f.join('')}}
const nextOid=st=>(st.oid=Math.max(st.oid||0,...st.objs.map(o=>o.id))+1);
function dropSpot(st,x0,y0){for(let r=0;r<6;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=x0+dx,y=y0+dy;
  if(inb(x,y)&&COST[st.t[idx(x,y)]]&&!objAt(st,x,y)&&!heroAt(st,x,y)&&!CAST.some(c=>c[0]===x&&c[1]===y))return[x,y]}return null}
function addTo(arr,u,n,max=7){const a=arr.find(a=>a.u===u);if(a){a.n+=n;return true}if(arr.length<max){arr.push({u,n});return true}return false}
const afford=(P,c)=>RES.every(k=>P[k]>=(c[k]||0));
const pay=(P,c)=>{RES.forEach(k=>P[k]-=c[k]||0)};
const blockedMid=(st,x,y)=>{const o=objAt(st,x,y);return(!!o&&(o.k==='monster'||o.k==='pile'||o.k==='art'))||!!heroAt(st,x,y)||castleAt(st,x,y)>=0};
function targetKind(st,h,x,y){
 const c=castleAt(st,x,y);
 if(c>=0){if(c===h.p){const o=heroAt(st,x,y);return o&&o!==h?'friend':'own'}if(teamOf(c)===teamOf(h.p))return'ally';return'siege'}
 const e=heroAt(st,x,y);if(e&&e!==h){if(e.p===h.p)return'friend';if(teamOf(e.p)===teamOf(h.p))return'ally';return'hero'}
 const o=objAt(st,x,y);return o?o.k:'move';
}
function mapPath(st,h,tx,ty){
 if(!h||!inb(tx,ty)||!COST[st.t[idx(tx,ty)]])return null;
 const kind=targetKind(st,h,tx,ty);if(kind==='ally'||kind==='friend')return null;
 const N=W*H,dist=new Float64Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),s=idx(h.x,h.y),tg=idx(tx,ty),done=new Uint8Array(N);
 if(s===tg)return null;dist[s]=0;const open=[s];
 while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(dist[open[i]]<dist[open[bi]])bi=i;const c=open[bi];open[bi]=open[open.length-1];open.pop();if(done[c])continue;done[c]=1;if(c===tg)break;
  const cx=c%W,cy=(c/W)|0;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(!inb(nx,ny))continue;const k=idx(nx,ny),tc=COST[st.t[k]];if(!tc||done[k])continue;
   if(k!==tg&&blockedMid(st,nx,ny))continue;const nd=dist[c]+tc+(dx&&dy?1:0);if(nd<dist[k]){dist[k]=nd;prev[k]=c;open.push(k)}}}
 if(dist[tg]>=1e9)return null;const path=[];for(let c=tg;c!==s;c=prev[c])path.unshift({x:c%W,y:(c/W)|0,c:dist[c]});return path;
}
const FIGHT=['monster','hero','siege'];
function planMove(st,h,path){
 let k=0;while(k<path.length&&path[k].c<=h.mp)k++;
 const last=path[path.length-1],kind=targetKind(st,h,last.x,last.y),fight=FIGHT.includes(kind);
 if(!k)return{ok:false,msg:'לא נשארו מספיק צעדים היום'};
 if(fight&&k===path.length){if(!h.army.length)return{ok:false,msg:'אין לגיבור צבא. גייס חיילים בעיר'};return{ok:true,steps:k-1,fight:true,kind}}
 return{ok:true,steps:k,fight:false,kind:k===path.length?kind:'move'};
}
function commitMove(st,h,path){const r=commitMove0(st,h,path);updFog(st);return r}
function commitMove0(st,h,path){
 const plan=planMove(st,h,path);if(!plan.ok)return plan;const last=path[path.length-1];
 if(plan.fight){const pre=path[plan.steps-1];if(pre){h.x=pre.x;h.y=pre.y}h.mp=Math.max(0,h.mp-last.c);startBattle(st,h,plan.kind,last.x,last.y);return{ok:true,battle:true}}
 const end=path[plan.steps-1];h.x=end.x;h.y=end.y;h.mp-=end.c;
 if(plan.steps===path.length)return arrive(st,h,plan.kind,end.x,end.y);return{ok:true};
}
function arrive(st,h,kind,x,y){
 const P=st.pl[h.p],o=objAt(st,x,y);
 if(kind==='pile'){let m;if(o.r==='c'){P.g+=o.n;m='מצאת תיבת אוצר: '+o.n+' זהב'}else{P[o.r]+=o.n;m='אספת '+o.n+' '+RN[o.r]}st.objs=st.objs.filter(q=>q!==o);logf(st,h.nm+' '+m);return{ok:true,msg:m}}
 if(kind==='mine'){if(o.o===h.p)return{ok:true};if(o.o>=0&&teamOf(o.o)===teamOf(h.p))return{ok:true,msg:'המכרה שייך לבעל ברית'};o.o=h.p;const m='כבשת '+MINEN[o.r];logf(st,h.nm+' '+m);return{ok:true,msg:m}}
 if(kind==='art'){h.arts=h.arts||[];h.arts.push(o.a);st.objs=st.objs.filter(q=>q!==o);const m='מצאת '+ART[o.a].n+' ('+artTxt(o.a)+')';logf(st,h.nm+' '+m);return{ok:true,msg:m}}
 if(kind==='shrine'){if(h.vis.includes(o.id))return{ok:true,msg:'כבר ביקרת כאן'};h.vis.push(o.id);if(o.r==='atk')h.atk++;else h.def++;const m=o.r==='atk'?'המזבח העניק +1 התקפה':'המצודה העניקה +1 הגנה';logf(st,h.nm+': '+m);return{ok:true,msg:m}}
 if(kind==='own'){mergeGar(st,h);return{ok:true,castle:true}}
 return{ok:true};
}
function mergeGar(st,h){const P=st.pl[h.p];P.gar=P.gar.filter(a=>!addTo(h.army,a.u,a.n))}
function income(st,p){const P=st.pl[p],r={g:HALL[P.hall].inc,m:0,h:0,b:0};for(const o of st.objs)if(o.k==='mine'&&o.o===p)r[o.r]+=MINC[o.r];return r}
function freeName(st,p){const used=new Set(allHeroes(st).map(h=>h.nm));return FAC[teamOf(p)].heroes.filter(n=>!used.has(n))}
function spawnSpot(st,p){const[cx,cy]=CAST[p];if(!heroAt(st,cx,cy))return[cx,cy];for(let r=1;r<4;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=cx+dx,y=cy+dy;if(inb(x,y)&&COST[st.t[idx(x,y)]]&&!blockedMid(st,x,y))return[x,y]}return[cx,cy]}
function canHire(st,p){const P=st.pl[p];if(!P.alive)return'';if(P.heroes.length>=MAXHEROES)return'מקסימום '+MAXHEROES+' גיבורים';if(P.g<HIRE)return'חסר זהב';if(!freeName(st,p).length)return'אין גיבורים פנויים';return''}
function hire(st,p,name){if(canHire(st,p))return null;const P=st.pl[p];const names=freeName(st,p);const nm=names.includes(name)?name:names[0];P.g-=HIRE;const h=mkHero(st,p,nm);[h.x,h.y]=spawnSpot(st,p);h.army=[{u:FAC[teamOf(p)].k+'1',n:8}];P.heroes.push(h);updFog(st);logf(st,nm+' הצטרף מהפונדק ב'+townName(p));return h}
function startTurn(st,p){
 const P=st.pl[p];if(!P.alive)return;const inc=income(st,p);RES.forEach(k=>P[k]+=inc[k]);
 const wk=Math.floor((st.day-1)/7)+1;if(wk>P.week){P.week=wk;P.dw.forEach((d,i)=>{if(d)P.av[i]+=U[FAC[teamOf(p)].k+(i+1)].g});logf(st,'שבוע חדש ב'+townName(p)+': חיילים חדשים מחכים לגיוס')}
 P.built=0;
 if(!P.heroes.length){const nm=freeName(st,p)[0];if(nm){const h=mkHero(st,p,nm);[h.x,h.y]=spawnSpot(st,p);P.heroes.push(h);mergeGar(st,h);logf(st,nm+' הגיע ל'+townName(p)+' להוביל את הצבא')}}
 P.heroes.forEach(h=>h.mp=hMP(h));updFog(st);
}
function nextAlive(st,p){for(let i=1;i<=st.n;i++){const q=(p+i)%st.n;if(st.pl[q].alive)return q}return p}
function endTurn(st){if(st.bt||st.status!=='playing')return false;const nx=nextAlive(st,st.turn);if(nx<=st.turn)st.day++;st.turn=nx;startTurn(st,nx);return true}
function canBuild(st,p,w){const P=st.pl[p];let c;if(w==='hall'){if(P.hall>=2)return'נבנה הכל';c=HALL[P.hall+1].c}else{if(P.dw[w])return'נבנה';if(!P.dw[w-1])return'דורש את המבנה הקודם';c=DWC[w]}if(P.built)return'כבר בנית היום';if(!afford(P,c))return'חסרים משאבים';return''}
function build(st,p,w){if(canBuild(st,p,w))return false;const P=st.pl[p],f=FAC[teamOf(p)].k;if(w==='hall'){pay(P,HALL[P.hall+1].c);P.hall++;logf(st,townName(p)+' הפכה ל'+HALL[P.hall].n)}else{pay(P,DWC[w]);P.dw[w]=1;P.av[w]+=U[f+(w+1)].g;logf(st,'נבנה '+DWN[f][w]+' ב'+townName(p))}P.built=1;return true}
function maxRecruit(st,p,i){const P=st.pl[p],u=U[FAC[teamOf(p)].k+(i+1)];return P.dw[i]?Math.max(0,Math.min(P.av[i],Math.floor(P.g/u.c))):0}
function recruit(st,p,i,n){
 n=Math.min(n|0,maxRecruit(st,p,i));if(n<=0)return 0;const P=st.pl[p],key=FAC[teamOf(p)].k+(i+1),u=U[key],h=heroInTown(st,p);
 let ok=!!h&&addTo(h.army,key,n);if(!ok)ok=addTo(P.gar,key,n);if(!ok)return 0;P.g-=n*u.c;P.av[i]-=n;return n;
}
const need=l=>300*l*(l+1)/2;
function gainXp(st,h,xp){h.xp+=xp;while(h.xp>=need(h.lvl)){h.lvl++;const a=Math.random()<.5;if(a)h.atk++;else h.def++;logf(st,h.nm+' עלה לרמה '+h.lvl+' (+1 '+(a?'התקפה':'הגנה')+')')}}
function killHero(st,h){const P=st.pl[h.p];P.heroes=P.heroes.filter(x=>x!==h);(h.arts||[]).forEach(a=>{const sp=dropSpot(st,h.x,h.y);if(sp){st.objs.push({k:'art',a,id:nextOid(st),x:sp[0],y:sp[1]});logf(st,ART[a].n+' נפל על המפה')}});h.arts=[]}
function eliminate(st,q,by){
 const P=st.pl[q];P.alive=0;P.heroes=[];P.gar=[];st.objs.forEach(o=>{if(o.k==='mine'&&o.o===q)o.o=-1});
 logf(st,townName(q)+' נפלה בידי '+FAC[teamOf(by)].n+'!');
 const left=st.pl.filter(x=>x.alive&&x.team===P.team).length;
 if(!left){st.status='over';st.winner=teamOf(by)}
 else if(st.turn===q){/* not possible: q never acts during attacker's turn */}
}
/* power estimate for tooltips */
const unitPow=(u,n)=>n*U[u].hp*((U[u].mn+U[u].mx)/2)*(1+U[u].a/10);
const armyPow=a=>a.reduce((t,x)=>t+unitPow(x.u,x.n),0);
function threat(mine,theirs){if(!theirs)return'—';const r=mine/theirs;return r>3?'קל מאוד':r>1.6?'קל':r>.85?'שקול':r>.45?'מסוכן':'קטלני'}

/* ---------- battle ---------- */
const rowFor=(i,n)=>Math.min(BH-1,Math.round((i+.5)*BH/n-.5));
function mkStacks(army,side,x){return army.map((a,i)=>({id:side+i,side,u:a.u,n:a.n,n0:a.n,hp:U[a.u].hp,x,y:rowFor(i,army.length),ret:0,wt:0,dfd:0,mor:0,mil:a.mil?1:0}))}
function startBattle(st,h,kind,x,y){
 const b={id:'B'+(++st.hid),kind,hid:h.id,p:h.p,tx:x,ty:y,round:0,auto:[0,0,0,0],log:[],ob:[],q:[],st:[],cast:{a:0,d:0},buff:{a:0,d:0},fx:[],fxn:0};
 b.A={p:h.p,hid:h.id,atk:hAtk(h),def:hDef(h),bonus:0,name:h.nm};let def=[];
 if(kind==='monster'){const o=objAt(st,x,y);b.oid=o.id;const parts=o.n>=6?3:1;let left=o.n;for(let i=0;i<parts;i++){const k=i===parts-1?left:Math.floor(o.n/parts);left-=k;def.push({u:o.u,n:k})}b.D={p:-1,hid:null,atk:0,def:0,bonus:0,name:U[o.u].n}}
 if(kind==='hero'){const e=heroAt(st,x,y);def=e.army.map(a=>({...a}));b.D={p:e.p,hid:e.id,atk:hAtk(e),def:hDef(e),bonus:0,name:e.nm}}
 if(kind==='siege'){const q=castleAt(st,x,y),Q=st.pl[q],e=heroInTown(st,q);const arr=[];if(e)e.army.forEach(a=>addTo(arr,a.u,a.n,9));Q.gar.forEach(a=>addTo(arr,a.u,a.n,9));
  def=arr.length?arr:[{u:FAC[teamOf(q)].k+'1',n:10+st.day*3,mil:1}];b.D={p:q,hid:e?e.id:null,atk:e?hAtk(e):0,def:e?hDef(e):0,bonus:3,name:townName(q)};
  const gy=Math.floor(BH/2);b.wall=[];for(let y=0;y<BH;y++)if(y!==gy)b.wall.push([9,y]);b.gatePos=[9,gy];b.towerPos=[9,0];b.gate=0;b.tower=15+10*Q.hall+st.day*2}
 b.st=[...mkStacks(h.army,'a',0),...mkStacks(def.slice(0,7),'d',BW-1)];
 while(b.ob.length<5){const ox=3+Math.floor(Math.random()*6),oy=Math.floor(Math.random()*BH);if(!b.ob.some(o=>o[0]===ox&&o[1]===oy))b.ob.push([ox,oy])}
 for(const p of[b.A.p,b.D.p])if(p>=0&&st.pl[p].ai)b.auto[p]=1;
 st.bt=b;bLog(b,'הקרב מתחיל: '+b.A.name+' נגד '+b.D.name);newRound(b);after(st);
}
const S=(b,id)=>b.st.find(s=>s.id===id);
const alive=(b,side)=>b.st.filter(s=>s.n>0&&(!side||s.side===side));
const sideOf=(b,s)=>s.side==='a'?b.A:b.D;
const cur=b=>S(b,b.q[0]);
function fx(b,e){e.n=++b.fxn;b.fx.push(e);if(b.fx.length>40)b.fx.shift()}
function morale(b,s){if(s.mor||s.n<=0)return false;const pr=alive(b,s.side).filter(t=>U[t.u].mor&&t!==s).length;return pr>0&&Math.random()<Math.min(.3,.15*pr)}
function next(b,s){if(morale(b,s)){s.mor=1;fx(b,{k:'mor',id:s.id});bLog(b,'המורל עולה! '+U[s.u].n+' פועלים שוב');return}b.q.shift()}
const walled=(b,x,y,side)=>!!b.wall&&(b.wall.some(w=>w[0]===x&&w[1]===y)||(!b.gate&&side==='a'&&b.gatePos[0]===x&&b.gatePos[1]===y));
const occupied=(b,x,y,side)=>b.ob.some(o=>o[0]===x&&o[1]===y)||walled(b,x,y,side)||b.st.some(s=>s.n>0&&s.x===x&&s.y===y);
function breach(b,s){const R=new Map([[s.x+','+s.y,0]]);let fr=[[s.x,s.y]];for(let d=1;d<=U[s.u].sp;d++){const nf=[];for(const[x,y]of fr)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(nx<0||ny<0||nx>=BW||ny>=BH||R.has(k)||occupied(b,nx,ny,s.side))continue;R.set(k,d);nf.push([nx,ny])}fr=nf}return R}
const adj=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))===1;
const canShoot=(b,s)=>!!U[s.u].r&&!alive(b).some(e=>e.side!==s.side&&adj(e,s));
const heroSide=(b,side)=>side==='a'||b.D.hid!=null;
const sideFac=(b,side)=>{const p=side==='a'?b.A.p:b.D.p;return p>=0?teamOf(p):-1};
const canCast=(b,s)=>heroSide(b,s.side)&&!b.cast[s.side];
const controller=(b,s)=>s.side==='a'?b.A.p:(b.D.p>=0?b.D.p:b.A.p);
const isAI=(b,s)=>(s.side==='d'&&b.D.p<0)||!!b.auto[controller(b,s)];
function meleeSpots(b,s,e,R){const out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=e.x+dx,y=e.y+dy,k=x+','+y;if(R.has(k))out.push({x,y,d:R.get(k)})}return out.sort((a,b)=>a.d-b.d)}
function bLog(b,m){b.log.push(m);if(b.log.length>8)b.log.shift()}
function newRound(b){b.round++;
 if(b.wall){if(b.round>=3&&!b.gate){b.gate=1;fx(b,{k:'gate'});bLog(b,'איל הניגוח פרץ את השער!')}
  const tg=alive(b,'a').sort((p,q)=>q.n*U[q.u].hp-p.n*U[p.u].hp)[0];
  if(tg&&b.tower){const d=b.tower,k=applyDmg(tg,d);fx(b,{k:'tower',d:tg.id,dmg:d,kill:k,dead:tg.n<=0?1:0});bLog(b,'המגדל ירה ב'+U[tg.u].n+': '+d+' נזק, '+k+' נפלו')}}const al=alive(b);al.forEach(s=>{s.ret=0;s.wt=0;s.mor=0});b.q=al.sort((x,y)=>U[y.u].sp-U[x.u].sp||(x.side<y.side?-1:x.side>y.side?1:0)).map(s=>s.id)}
function dmgMod(b,s,e,mult){const ua=U[s.u],ud=U[e.u],A=ua.a+sideOf(b,s).atk;let D=ud.d+sideOf(b,e).def+sideOf(b,e).bonus;if(e.dfd)D=Math.round(D*1.5);
 if(b.buff[s.side])mult*=1.3;mult*=(ua.vs&&ua.vs[e.u])||1;const df=A-D;return mult*(df>0?1+.05*Math.min(df,60):1-.025*Math.min(-df,28))}
function dmgRange(b,s,e,mult){const m=dmgMod(b,s,e,mult),ua=U[s.u];return[Math.max(1,Math.round(s.n*ua.mn*m)),Math.max(1,Math.round(s.n*ua.mx*m))]}
function calcDmg(b,s,e,mult){const ua=U[s.u],m=dmgMod(b,s,e,mult);let base=0;if(s.n<=10)for(let i=0;i<s.n;i++)base+=ua.mn+Math.floor(Math.random()*(ua.mx-ua.mn+1));else base=s.n*(ua.mn+Math.random()*(ua.mx-ua.mn));return Math.max(1,Math.round(base*m))}
function applyDmg(e,d){const hp=U[e.u].hp,pool=(e.n-1)*hp+e.hp-d;if(pool<=0){const k=e.n;e.n=0;return k}const nn=Math.ceil(pool/hp),k=e.n-nn;e.n=nn;e.hp=pool-(nn-1)*hp;return k}
function hit(b,s,e,mult,kind){const d=calcDmg(b,s,e,mult),k=applyDmg(e,d),bonus=(U[s.u].vs&&U[s.u].vs[e.u])||1;
 fx(b,{k:'hit',a:s.id,d:e.id,dmg:d,kill:k,r:kind==='shoot'?1:0,ret:kind==='ret'?1:0,dead:e.n<=0?1:0,bonus:bonus>1?1:0});
 bLog(b,(kind==='ret'?'מכת נגד: ':'')+U[s.u].n+' ('+s.n+') פגעו ב'+U[e.u].n+': '+d+' נזק, '+k+' נפלו'+(bonus>1?' (יתרון!)':''))}
function bAct(st,a){
 const b=st.bt;if(!b)return false;const s=cur(b);if(!s)return false;
 if(a.t==='cast'){if(!canCast(b,s))return false;b.cast[s.side]=1;b.buff[s.side]=1;const f=FAC[sideFac(b,s.side)];fx(b,{k:'cast',side:s.side,team:sideFac(b,s.side)});bLog(b,sideOf(b,s).name+': '+f.spell+'! +30% נזק לכל הקרב');return true}
 if(a.t==='wait'){if(s.wt)return false;s.wt=1;s.dfd=0;b.q.push(b.q.shift());bLog(b,U[s.u].n+' ממתינים');return after(st)}
 if(a.t==='def'){s.dfd=1;b.q.shift();const t=sideFac(b,s.side);fx(b,{k:'def',id:s.id,team:t});bLog(b,U[s.u].n+': '+(t>=0?FAC[t].dfn:'מגננה')+' (+50% הגנה)');return after(st)}
 if(a.t==='move'){const R=breach(b,s),k=a.x+','+a.y;if(!R.has(k)||R.get(k)===0)return false;s.dfd=0;fx(b,{k:'mv',id:s.id,fx:s.x,fy:s.y,tx:a.x,ty:a.y});s.x=a.x;s.y=a.y;next(b,s);return after(st)}
 const e=S(b,a.tid);if(!e||e.n<=0||e.side===s.side)return false;
 if(a.t==='shoot'){if(!canShoot(b,s))return false;s.dfd=0;hit(b,s,e,1,'shoot');next(b,s);return after(st)}
 if(a.t==='atk'){const R=breach(b,s),k=a.x+','+a.y;if(!R.has(k)||Math.max(Math.abs(a.x-e.x),Math.abs(a.y-e.y))!==1)return false;s.dfd=0;
  if(a.x!==s.x||a.y!==s.y){fx(b,{k:'mv',id:s.id,fx:s.x,fy:s.y,tx:a.x,ty:a.y});s.x=a.x;s.y=a.y}
  hit(b,s,e,U[s.u].r?.5:1,'atk');
  if(e.n>0&&!e.ret&&s.n>0){e.ret=1;hit(b,e,s,U[e.u].r?.5:1,'ret')}if(s.n>0)next(b,s);else b.q.shift();return after(st)}
 return false;
}
function after(st){const b=st.bt;b.q=b.q.filter(id=>{const s=S(b,id);return s&&s.n>0});
 if(b.round>40){bLog(b,'הקרב נמשך יותר מדי, התוקפים נסוגים');alive(b,'a').forEach(s=>s.n=0)}
 if(!alive(b,'a').length||!alive(b,'d').length){endBattle(st);return true}if(!b.q.length){newRound(b);b.q=b.q.filter(id=>{const s=S(b,id);return s&&s.n>0});if(!alive(b,'a').length){endBattle(st);return true}}return true}
function aiAct(b){
 const s=cur(b),en=alive(b).filter(e=>e.side!==s.side);if(!en.length)return{t:'def'};
 if(canCast(b,s))return{t:'cast'};
 const val=e=>{const[a,c]=dmgRange(b,s,e,1);return(a+c)/2*(1+U[e.u].a/10)+e.n*U[e.u].hp*.05};
 if(canShoot(b,s)){let best=en[0];for(const e of en)if(val(e)>val(best))best=e;return{t:'shoot',tid:best.id}}
 if(U[s.u].mor&&!en.some(e=>adj(e,s)))return{t:'def'};
 const R=breach(b,s);let opt=null;
 for(const e of en)for(const sp of meleeSpots(b,s,e,R)){const sc=val(e)*10-sp.d;if(!opt||sc>opt.sc)opt={sc,t:'atk',tid:e.id,x:sp.x,y:sp.y}}
 if(opt)return opt;
 let bt=null;for(const[k,d]of R){if(!d)continue;const[x,y]=k.split(',').map(Number),md=Math.min(...en.map(e=>Math.max(Math.abs(e.x-x),Math.abs(e.y-y))));if(!bt||md<bt.md||(md===bt.md&&d<bt.d))bt={md,d,x,y}}
 return bt?{t:'move',x:bt.x,y:bt.y}:{t:'def'};
}
function endBattle(st){
 const b=st.bt,win=alive(b,'a').length?'a':'d',h=heroById(st,b.hid);
 const surv=side=>{const arr=[];b.st.filter(s=>s.side===side&&s.n>0&&!s.mil).forEach(s=>addTo(arr,s.u,s.n,9));return arr};
 const loss=side=>{const m={};b.st.filter(s=>s.side===side).forEach(s=>{const l=s.n0-s.n;if(l>0)m[U[s.u].n]=(m[U[s.u].n]||0)+l});return Object.entries(m)};
 const khp=side=>b.st.filter(s=>s.side===side).reduce((t,s)=>t+(s.n0-s.n)*U[s.u].hp,0);
 const res={id:b.id,kind:b.kind,A:b.A.p,Dp:b.D.p,An:b.A.name,Dn:b.D.name,win,la:loss('a'),ld:loss('d'),xp:0};
 const dh=b.D.hid!=null?heroById(st,b.D.hid):null;
 if(win==='a'){h.army=surv('a').slice(0,7);res.xp=khp('d');gainXp(st,h,res.xp);
  if(b.kind==='monster')st.objs=st.objs.filter(o=>o.id!==b.oid);
  if(dh){dh.x=-9;dh.y=-9;const sp=[b.tx,b.ty];h.x=sp[0];h.y=sp[1];dh.x=sp[0];dh.y=sp[1];killHero(st,dh)}
  if(b.kind==='siege')eliminate(st,b.D.p,b.A.p);
  else logf(st,b.A.name+' ניצח את '+b.D.name);
  h.x=b.tx;h.y=b.ty;
 }else{killHero(st,h);logf(st,b.A.name+' הובס על ידי '+b.D.name);
  if(b.kind==='monster'){const o=st.objs.find(o=>o.id===b.oid);if(o)o.n=alive(b,'d').reduce((t,s)=>t+s.n,0)}
  if(b.kind==='hero'&&dh){dh.army=surv('d').slice(0,7);res.xp=khp('a');gainXp(st,dh,res.xp)}
  if(b.kind==='siege'){const Q=st.pl[b.D.p],sv=surv('d');Q.gar=[];if(dh){dh.army=[];sv.forEach(a=>{if(!addTo(dh.army,a.u,a.n))addTo(Q.gar,a.u,a.n,9)});res.xp=khp('a');gainXp(st,dh,res.xp)}else Q.gar=sv}
 }
 st.lb=res;st.lastB={id:b.id,A:b.A,D:b.D,st:b.st,ob:b.ob,fx:b.fx,fxn:b.fxn,buff:b.buff,round:b.round,log:b.log,wall:b.wall,gatePos:b.gatePos,towerPos:b.towerPos,gate:b.gate};st.bt=null;updFog(st);
}

/* ---------- computer player (map level). aiPlan returns the next step; aiEco does the town work ---------- */
function distMap(st,h){
 const N=W*H,dist=new Float64Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N),s=idx(h.x,h.y);dist[s]=0;const open=[s];
 while(open.length){let bi=0;for(let i=1;i<open.length;i++)if(dist[open[i]]<dist[open[bi]])bi=i;const c=open[bi];open[bi]=open[open.length-1];open.pop();if(done[c])continue;done[c]=1;
  const cx=c%W,cy=(c/W)|0;if(c!==s&&blockedMid(st,cx,cy))continue;
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=cx+dx,ny=cy+dy;if(!inb(nx,ny))continue;const k=idx(nx,ny),tc=COST[st.t[k]];if(!tc||done[k])continue;const nd=dist[c]+tc+(dx&&dy?1:0);if(nd<dist[k]){dist[k]=nd;prev[k]=c;open.push(k)}}}
 return{dist,prev,s};
}
function pathFrom(D,x,y){const tg=idx(x,y);if(D.dist[tg]>=1e9||tg===D.s)return null;const p=[];for(let c=tg;c!==D.s;c=D.prev[c])p.unshift({x:c%W,y:(c/W)|0,c:D.dist[c]});return p}
function townPow(st,q){const Q=st.pl[q],e=heroInTown(st,q);let a=[];if(e)a=a.concat(e.army);a=a.concat(Q.gar);const base=a.length?armyPow(a):unitPow(FAC[teamOf(q)].k+'1',10+st.day*3);return base*1.6+(15+10*Q.hall+st.day*2)*25}
function aiEco(st,p){
 const P=st.pl[p];if(!P.alive)return;
 for(const w of(st.day<4?['hall',1,2,3,4,5]:[1,2,3,4,5,'hall']))if(!canBuild(st,p,w)){build(st,p,w);break}
 if(P.heroes.length<2&&!canHire(st,p)&&P.g>=HIRE+1200)hire(st,p);
 for(let i=5;i>=0;i--)recruit(st,p,i,1e9);
 const h=heroInTown(st,p);if(h)mergeGar(st,h);
 P.aiDay=st.day;P.aiMv={};
}
function aiGoal(st,h){
 const P=st.pl[h.p],team=teamOf(h.p),pow=armyPow(h.army),D=distMap(st,h);let best=null;
 const consider=(x,y,val,trim)=>{if(val<=0)return;let p=pathFrom(D,x,y);if(!p)return;if(trim){p=p.slice(0,Math.max(1,p.length-trim))}const last=p[p.length-1];const sc=val/(last.c/MP+.6);if(!best||sc>best.sc)best={sc,p}};
 for(const o of st.objs){
  if(o.k==='pile')consider(o.x,o.y,o.r==='g'?o.n/90:o.r==='c'?16:o.n*1.4);
  else if(o.k==='art')consider(o.x,o.y,22);
  else if(o.k==='mine'){if(o.o>=0&&teamOf(o.o)===team)continue;if(heroAt(st,o.x,o.y))continue;consider(o.x,o.y,o.r==='g'?26:13)}
  else if(o.k==='shrine'){if(!h.vis.includes(o.id))consider(o.x,o.y,11)}
  else if(o.k==='monster'){const mp=unitPow(o.u,o.n);if(pow>mp*1.5)consider(o.x,o.y,7+Math.min(14,mp/400))}
 }
 for(const e of allHeroes(st)){if(teamOf(e.p)===team)continue;if(castleAt(st,e.x,e.y)>=0)continue;if(pow>armyPow(e.army)*1.35)consider(e.x,e.y,30)}
 for(let q=0;q<st.n;q++){if(!st.pl[q].alive||teamOf(q)===team)continue;if(pow>townPow(st,q)*1.15)consider(CAST[q][0],CAST[q][1],70)}
 const gp=P.gar.length?armyPow(P.gar):0;if(P.alive&&gp>0&&gp>pow*.3&&!heroAt(st,CAST[h.p][0],CAST[h.p][1]))consider(CAST[h.p][0],CAST[h.p][1],14+gp/Math.max(1,pow)*10);
 if(!best&&st.day>=8){for(let q=0;q<st.n;q++)if(st.pl[q].alive&&teamOf(q)!==team)consider(CAST[q][0],CAST[q][1],2,4)}
 return best&&best.p;
}
function aiPlan(st,p){
 const P=st.pl[p];if(st.status!=='playing'||st.turn!==p||st.bt||!P)return null;
 if(P.aiDay!==st.day)return{t:'eco'};P.aiMv=P.aiMv||{};
 for(const h of P.heroes){const k=P.aiMv[h.id]||0;if(h.mp<2||k>=6)continue;P.aiMv[h.id]=k+1;const path=aiGoal(st,h);if(path&&planMove(st,h,path).ok)return{t:'move',hid:h.id,path};P.aiMv[h.id]=99}
 return{t:'end'};
}
if(typeof module!=='undefined')module.exports={ART,artTxt,hAtk,hDef,hMP,updFog,visSet,aiPlan,aiEco,aiGoal,armyPow,townPow,W,H,MP,BW,BH,U,FAC,CAST,genMap,newGame,mapPath,planMove,commitMove,endTurn,startTurn,build,canBuild,recruit,maxRecruit,hire,canHire,bAct,aiAct,cur,heroAt,heroById,objAt,targetKind,allHeroes,idx,COST,teamOf,castleAt,heroInTown};
