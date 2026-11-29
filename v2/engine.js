/* גיבורי כנען - engine v2 (pure logic, no DOM) */
let W=32,H=22;const MP=22,BW=12,BH=8,MAXHEROES=3,HIRE=2500;
const ISR_DMG=1.01; /* בונוס נזק ליחידות בני ישראל (1.01 = +1%) */
const COST={g:2,s:2,f:3,h:3,r:1};
const TERN={g:'עשב',s:'חול',f:'יער',h:'גבעות',w:'מים',m:'הרים',r:'דרך'};
const SIZES={s:{W:24,H:16,n:'קטנה'},m:{W:32,H:22,n:'בינונית'},l:{W:42,H:28,n:'גדולה'}};
const MAPT={mix:{n:'מעורבת',s:6,f:8,h:5,w:4,m:5},desert:{n:'מדבר',s:15,f:2,h:5,w:2,m:4},hills:{n:'הרים וגבעות',s:4,f:5,h:11,w:3,m:9},forest:{n:'יערות',s:3,f:16,h:4,w:5,m:3}};
const U={
 i1:{n:'קלעים',s:'קלע',hp:7,a:4,d:3,mn:1,mx:3,sp:5,r:1,c:40,g:12,vs:{p6:2,p2:1.5},note:'כמו דוד מול גוליית'},
 i2:{n:'נושאי חנית',ab:['anti','ret2'],s:'חנית',hp:12,a:5,d:6,mn:2,mx:3,sp:4,c:80,g:8,vs:{p3:1.5,p5:1.5,p1:1.5}},
 i3:{n:'קשתי בנימין',s:'קשת',hp:14,a:7,d:4,mn:3,mx:5,sp:5,r:1,c:150,g:5,vs:{p1:1.5,p2:1.5}},
 i4:{n:'כהנים עם שופר',s:'כהנים',hp:12,a:2,d:5,mn:1,mx:2,sp:4,c:140,g:4,mor:1,vs:{}},
 i5:{n:'פרשי גמלים',ab:['charge'],s:'גמלים',hp:35,a:11,d:10,mn:6,mx:9,sp:7,c:350,g:3,vs:{p2:1.5,p4:1.5}},
 i6:{n:'שמשון',ab:['sweep'],s:'שמשון',hp:160,a:20,d:16,mn:25,mx:35,sp:7,c:2500,g:1,vs:{p6:1.5,p5:1.3}},
 p1:{n:'רגלים פלשתים',s:'רגלי',hp:8,a:4,d:3,mn:1,mx:3,sp:5,c:45,g:12,vs:{i4:1.5}},
 p2:{n:'קשתים פלשתים',s:'קשת',hp:10,a:5,d:3,mn:2,mx:4,sp:4,r:1,c:90,g:8,vs:{i2:1.3}},
 p3:{n:'לוחמי נוצות',ab:['noret'],s:'נוצות',hp:18,a:8,d:7,mn:3,mx:6,sp:5,c:160,g:5,vs:{i5:1.5}},
 p4:{n:'כוהני דגון',s:'כוהנים',hp:12,a:3,d:4,mn:1,mx:2,sp:4,c:140,g:4,mor:1,vs:{}},
 p5:{n:'רוכבי גמלים',ab:['charge'],s:'גמלים',hp:40,a:12,d:9,mn:7,mx:10,sp:8,c:380,g:3,vs:{i1:1.5,i3:1.5}},
 p6:{n:'ענקי גת',ab:['pierce'],s:'ענק',hp:180,a:19,d:18,mn:28,mx:36,sp:4,c:2600,g:1,vs:{i2:1.5,i5:1.3}},
 m1:{n:'זאבים',ab:['dbl'],s:'זאבים',hp:8,a:5,d:3,mn:2,mx:3,sp:7,c:70,g:8,vs:{}},
 m2:{n:'שודדים',s:'שודדים',hp:12,a:6,d:5,mn:2,mx:4,sp:5,c:110,g:6,vs:{}},
 m3:{n:'דובים',ab:['retAll'],s:'דובים',hp:30,a:9,d:9,mn:4,mx:7,sp:5,c:260,g:3,vs:{}},
 m4:{n:'אריות',ab:['noret'],s:'אריות',hp:45,a:13,d:11,mn:7,mx:11,sp:8,c:420,g:2,vs:{}}
};
/* upgraded units: key + 'u' (i1u, p3u...) */
const UPN={i1:'קלעי דוד',i2:'שלוש מאות גדעון',i3:'קשתי בנימין המובחרים',i4:'הכהנים הגדולים',i5:'פרשי המלך',i6:'שמשון הנזיר',p1:'משמר הסרנים',p2:'קשתי פלשת המובחרים',p3:'לוחמי הים',p4:'הכוהנים הגדולים של דגון',p5:'רוכבי הגמלים המשוריינים',p6:'ענקי גת המשוריינים'};
for(const k in UPN){const b=U[k];U[k+'u']={...b,ab:[...(b.ab||[]),...(k==='i3'||k==='p2'?['dbl']:[])],n:UPN[k],hp:Math.round(b.hp*1.25),a:b.a+2,d:b.d+2,mn:Math.ceil(b.mn*1.2),mx:Math.ceil(b.mx*1.25),sp:b.sp+1,c:Math.round(b.c*1.45/5)*5,base:k,up:1}}
/* creature abilities (like the specials of Heroes 3 creatures) */
const ABN={dbl:'מכה כפולה',noret:'האויב לא מחזיר מכה',sweep:'פוגע בכל האויבים שסביבו',charge:'הסתערות: +6% נזק לכל משבצת בדרך',anti:'חסין להסתערות',ret2:'מחזיר מכה פעמיים בסיבוב',retAll:'מחזיר מכה על כל התקפה',pierce:'מתעלם מ-40% מההגנה'};
const hasAb=(u,a)=>!!(U[u]&&U[u].ab&&U[u].ab.includes(a));
const baseOf=u=>U[u]&&U[u].base||u;
const vsOf=(u,e)=>{const v=U[u].vs||{};return v[e]||v[baseOf(e)]||1};
const UPC=[{g:700,b:3},{g:1200,m:5},{g:2000,m:5,b:5},{g:2400,h:8},{g:4000,m:10,b:10},{g:8000,h:12,b:15}];
/* hero skills: one choice of two at every level-up, max 3 levels each, max 5 skills */
const SK={archery:{n:'קשתות',d:'+15% נזק ירי'},offense:{n:'התקפה',d:'+10% נזק בקרב צמוד'},armor:{n:'שריון',d:'-7% נזק שהצבא סופג'},logistics:{n:'מסעות',d:'+3 צעדים ביום'},
 leader:{n:'מנהיגות',d:'+6% סיכוי למורל'},estates:{n:'נחלות',d:'+150 זהב ביום'},scout:{n:'ריגול',d:'+2 טווח ראייה'},wisdom:{n:'חוכמה',d:'+10 מאנה ו-+2 התחדשות ביום'},
 luck:{n:'מזל',d:'+8% סיכוי למכת מזל (נזק כפול)'},diplo:{n:'מדיניות',d:'כניעה זולה ב-25% בקרב'}};
const skl=(h,k)=>(h&&h.sk&&h.sk[k])||0;
/* spell book: 3 per side, cost mana, one spell per hero per round */
const SPL={sun:{n:'השמש עומדת',t:0,c:8,d:'היחידה הנוכחית פועלת פעם נוספת'},jericho:{n:'חומות יריחו',t:0,c:10,d:'במצור, כשאתה התוקף: השער והחומה שלידו נופלים מיד'},bless:{n:'ברכת כהנים',t:0,c:6,d:'מרפא את היחידה הפצועה ביותר שלך ומקים נופלים'},
 curse:{n:'קללת דגון',t:1,c:7,d:'היחידה החזקה של האויב עושה 30% פחות נזק'},plague:{n:'מגפה',t:1,c:12,d:'פוגעת בכל יחידות האויב'},dbless:{n:'ברכת דגון',t:1,c:6,d:'מרפאת את היחידה הפצועה ביותר שלך ומקימה נופלים'},
 fire:{n:'אש מן השמים',t:0,c:9,d:'פוגעת קשה ביחידה החזקה של האויב'},net:{n:'רשת דגון',t:1,c:8,d:'היחידה החזקה של האויב מפסידה את התור הבא שלה'}};
const FAC=[
 {k:'i',n:'בני ישראל',col:'#2f5fb3',spell:'הנחת תפילין',dfn:'קידוש',towns:['חברון','בית לחם'],heroes:['דוד','יונתן','גדעון','דבורה','יואב','ברק'],atk:2,def:1},
 {k:'p',n:'פלשתים',col:'#b3342b',spell:'קורבן לדגון',dfn:'ניסוך יין',towns:['גת','עקרון'],heroes:['אכיש מלך גת','סרן עקרון','פיכול','סרן אשקלון','דלילה','סרן עזה'],atk:1,def:2}
];
/* hero specialties (every hero has one, like in Heroes 3) */
const SPEC={'דוד':{t:'u',u:'i1'},'יונתן':{t:'u',u:'i3'},'גדעון':{t:'u',u:'i2'},'דבורה':{t:'spell'},'יואב':{t:'lead'},'ברק':{t:'u',u:'i5'},
 'אכיש מלך גת':{t:'gold'},'סרן עקרון':{t:'u',u:'p1'},'פיכול':{t:'u',u:'p5'},'סרן אשקלון':{t:'u',u:'p2'},'דלילה':{t:'spell'},'סרן עזה':{t:'u',u:'p6'}};
const specOf=nm=>SPEC[nm]||null;
function specTxt(nm){const s=specOf(nm);if(!s)return'';if(s.t==='u')return U[s.u].n+': +1 התקפה והגנה, ועוד +1 כל 3 רמות';if(s.t==='gold')return'+350 זהב ביום';if(s.t==='spell')return'לחשים חזקים ב-50%';if(s.t==='lead')return'+10% סיכוי למורל';return''}
const specB=(sd,u)=>{const s=sd&&sd.spec;return s&&s.t==='u'&&baseOf(u)===s.u?1+Math.floor((sd.lvl||1)/3):0};
const DWC=[null,{g:500,m:5},{g:1200,m:5,b:5},{g:1500,h:8},{g:2500,m:10,b:10},{g:6000,h:10,b:15}];
const DWN={i:['מכלאת הרועים','בית הנשק','מטווח בנימין','משכן הכהנים','חאן הגמלים','בית שמשון'],p:['מחנה הרגלים','המטווח','אוהל הנוצות','מקדש דגון','חאן הגמלים','מגדל הענקים']};
/* fort: more weekly growth and a stronger tower in a siege. smithy: sells war machines to a hero in town */
const FORTC=[null,{g:3000,b:10},{g:6000,b:15,h:5}],FORTN=['','מבצר','מצודה'],SMC={g:1000,b:5};
const WM={bal:{n:'בליסטרה',c:1500,d:'יורה בכל סיבוב ביחידת אויב'},tent:{n:'אוהל מרפא',c:1000,d:'מרפא בכל סיבוב את היחידה הפצועה'}};
/* week events, rolled when a new week starts */
const WEV={grow:{n:'שבוע ה'},plenty:{n:'שבע השנים הטובות',d:'+5 חלב, דבש וארד לכל שחקן'},famine:{n:'שבוע הבצורת',d:'רק חצי מהחיילים החדשים מגיעים'},beasts:{n:'שבוע החיות',d:'המפלצות במפה גדלות ב-25%'},gold:{n:'שבוע המס',d:'+1000 זהב לכל שחקן'},quiet:{n:'שבוע שקט',d:'אין אירוע מיוחד'}};
const WKN=['הרועים','החניתות','הקשתות','הכהנים','הגמלים','הגיבורים'];
const wevTxt=w=>!w?'':w.k==='grow'?'שבוע '+WKN[w.i]+': פי 2 חיילים חדשים בדרגה '+(w.i+1):WEV[w.k].n+': '+WEV[w.k].d;
const HALL=[{inc:500,n:'כפר'},{inc:1000,n:'עיר',c:{g:2000,m:5,b:5}},{inc:2000,n:'עיר מלוכה',c:{g:5000,h:8,b:10}}];
/* player p: team p%2 (0 Israel, 1 Philistines). p1 is mirror of p0, p3 mirror of p2 */
let CAST=[[3,H-5],[W-4,4],[3,4],[W-4,H-5]];
function setDims(w,h){W=w;H=h;CAST=[[3,H-5],[W-4,4],[3,4],[W-4,H-5]]}
const RN={g:'זהב',m:'חלב',h:'דבש',b:'ארד'},RES=['g','m','h','b'];
const MINEN={g:'מכרה זהב',m:'דיר עיזים',h:'כוורת',b:'מכרה ארד'};
const MINC={g:400,m:2,h:2,b:2};
const ART={sling:{n:'קלע דוד',atk:2},shield:{n:'מגן ארד',def:2},boots:{n:'נעלי מדבר',mp:4},horn:{n:'קרן שמן',atk:1,def:1},
 sword:{n:'חרב גוליית',atk:4,far:1},mail:{n:'שריון קשקשים',def:3,far:1},harp:{n:'כינור דוד',mor:1},urim:{n:'אורים ותומים',luck:1},staff:{n:'מטה אהרן',mana:10},crown:{n:'כתר מלכם',atk:2,def:2,luck:1,bank:1}};
const artTxt=a=>{const A=ART[a],t=[];if(A.atk)t.push('+'+A.atk+' התקפה');if(A.def)t.push('+'+A.def+' הגנה');if(A.mp)t.push('+'+A.mp+' צעדים');if(A.mor)t.push('+'+(A.mor*6)+'% מורל');if(A.luck)t.push('+'+(A.luck*8)+'% מזל');if(A.mana)t.push('+'+A.mana+' מאנה');return t.join(', ')};
const artSum=(h,k)=>(h.arts||[]).reduce((t,a)=>t+(ART[a]&&ART[a][k]||0),0);
const hAtk=h=>h.atk+artSum(h,'atk'),hDef=h=>h.def+artSum(h,'def'),hMP=h=>MP+artSum(h,'mp')+3*skl(h,'logistics'),hMana=h=>20+10*skl(h,'wisdom')+artSum(h,'mana');
const hLuck=h=>skl(h,'luck')+artSum(h,'luck'),hMor=h=>artSum(h,'mor');
const FOGR=5;
/* ranged units: beyond FARD tiles their shots lose 40% damage */
const FARD=5,FARM=.6;
function rng(seed){let a=seed>>>0;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
const idx=(x,y)=>y*W+x,inb=(x,y)=>x>=0&&y>=0&&x<W&&y<H,mir=(x,y)=>[W-1-x,H-1-y];
const cheb=(a,b,c,d)=>Math.max(Math.abs(a-c),Math.abs(b-d));
const ri=(R,a,b)=>a+Math.floor(R()*(b-a+1));
const teamOf=p=>p%2;
const townName=p=>FAC[teamOf(p)].towns[p>>1];

function genMap(seed,n,type){
 const R=rng(seed),t=Array(W*H).fill('g'),towns=CAST.slice(0,n),TY=MAPT[type]||MAPT.mix,A=W*H/704,sc=k=>Math.max(1,Math.round(k*A));
 const put=(x,y,c)=>{if(!inb(x,y))return;t[idx(x,y)]=c;const[a,b]=mir(x,y);t[idx(a,b)]=c};
 const blob=(c,k,r0,r1)=>{for(let i=0;i<k;i++){const cx=R()*W,cy=R()*H,r=r0+R()*(r1-r0);for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++){const dx=x-cx,dy=y-cy;if(dx*dx+dy*dy<=r*r*(.7+R()*.5))put(x,y,c)}}};
 blob('s',sc(TY.s),1.5,3.2);blob('f',sc(TY.f),1.2,2.8);blob('h',sc(TY.h),1,2.4);blob('w',sc(TY.w),1.2,2.6);blob('m',sc(TY.m),.8,2);
 for(const[cx,cy]of CAST)for(let y=cy-2;y<=cy+2;y++)for(let x=cx-2;x<=cx+2;x++)if(inb(x,y))t[idx(x,y)]='g';
 const flood=()=>{const seen=new Uint8Array(W*H),q=[idx(...CAST[0])];seen[q[0]]=1;while(q.length){const c=q.pop(),x=c%W,y=(c/W)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy;if(!inb(nx,ny))continue;const k=idx(nx,ny);if(seen[k]||!COST[t[k]])continue;seen[k]=1;q.push(k)}}return seen};
 const carve=(a,b)=>{const[x0,y0]=a,[x1,y1]=b,L=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=L;i++){const x=Math.round(x0+(x1-x0)*i/L),y=Math.round(y0+(y1-y0)*i/L);if(!COST[t[idx(x,y)]])put(x,y,'s')}};
 const road=(a,b)=>{const[x0,y0]=a,[x1,y1]=b,L=Math.max(Math.abs(x1-x0),Math.abs(y1-y0));for(let i=0;i<=L;i++){const x=Math.round(x0+(x1-x0)*i/L),y=Math.round(y0+(y1-y0)*i/L);if(t[idx(x,y)]!=='w'||R()<.5)put(x,y,'r')}};
 const mid=[Math.floor(W/2),Math.floor(H/2)];for(const c of towns)road([c[0]+(c[0]<W/2?2:-2),c[1]],mid);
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
 for(let i=0;i<sc(12);i++){const r=piles[i%piles.length];add({k:'pile',r,n:r==='g'?ri(R,5,10)*100:r==='c'?1500:ri(R,5,10)},pick(()=>true))}
 for(const a of Object.keys(ART))if(!ART[a].bank)add({k:'art',a},pick((x,y)=>dT(x,y)>=(ART[a].far?8:5)));
 add({k:'shrine',r:'atk'},pick((x,y)=>dT(x,y)>=6));add({k:'shrine',r:'def'},pick((x,y)=>dT(x,y)>=6));add({k:'shrine',r:'atk'},pick((x,y)=>Math.abs(x-(W-1)/2)<=5));
 for(let i=0;i<sc(2);i++)add({k:'oasis'},pick((x,y)=>dT(x,y)>=5&&t[idx(x,y)]!=='f'));
 add({k:'tower',vt:[]},pick((x,y)=>dT(x,y)>=7));
 add({k:'market',o:-1},pick((x,y)=>Math.abs(x-(W-1)/2)<=Math.max(4,W/6)));
 /* Heroes 3 style sites: tree of knowledge, learning stone, mill, well, witch, stables, prison, magic well, creature bank */
 add({k:'tree'},pick((x,y)=>dT(x,y)>=8)||pick((x,y)=>dT(x,y)>=5));add({k:'stone'},pick((x,y)=>dT(x,y)>=5));
 add({k:'mill',r:['m','h','b'][ri(R,0,2)],n:ri(R,3,5),wk:0},pick((x,y)=>dT(x,y)>=4&&dT(x,y)<=9));add({k:'well',n:750,wk:0},pick((x,y)=>dT(x,y)>=4&&dT(x,y)<=9));
 {const sks=Object.keys(SK);add({k:'witch',s:sks[ri(R,0,sks.length-1)]},pick((x,y)=>dT(x,y)>=6));add({k:'witch',s:sks[ri(R,0,sks.length-1)]},pick((x,y)=>dT(x,y)>=9))}
 add({k:'stable'},pick((x,y)=>dT(x,y)>=5));add({k:'mwell'},pick((x,y)=>dT(x,y)>=6));
 add({k:'prison'},pick((x,y)=>dT(x,y)>=8)||pick((x,y)=>dT(x,y)>=5));
 add({k:'monster',u:'m2',n:ri(R,26,34),bank:'מערת השודדים',loot:{g:3000,m:4,h:4,b:4},art:'crown'},pick((x,y)=>Math.abs(x-(W-1)/2)<=Math.max(3,W/8)&&dT(x,y)>=8)||pick((x,y)=>dT(x,y)>=6));
 [['m1',4,7],['m2',6,10],['m3',8,13],['m4',10,99]].forEach(([u,a,b])=>add({k:'dwell',u,av:U[u].g},pick((x,y)=>{const d=dT(x,y);return d>=a&&d<=b})));
 for(let i=0;i<sc(15);i++){const c=pick((x,y)=>dT(x,y)>=4);if(!c)continue;const d=dT(c[0],c[1]);let u,k;
   if(d<=5){u='m1';k=ri(R,6,10)}else if(d<=8){if(R()<.5){u='m1';k=ri(R,12,20)}else{u='m2';k=ri(R,8,14)}}else if(d<=11){if(R()<.5){u='m2';k=ri(R,15,25)}else{u='m3';k=ri(R,6,10)}}else{if(R()<.5){u='m3';k=ri(R,10,16)}else{u='m4';k=ri(R,5,9)}}
   add({k:'monster',u,n:k},c)}
 return{t:t.join(''),objs};
}
function mkHero(st,p,name){const f=FAC[teamOf(p)];return{id:++st.hid,p,nm:name,x:CAST[p][0],y:CAST[p][1],atk:f.atk,def:f.def,lvl:1,xp:0,mp:MP,army:[],vis:[],arts:[],sk:{},picks:[],mana:20,wm:{}}}
function newGame(seed,n,o){
 n=n===4?4:2;o=o||{};const sz=SIZES[o.size]||SIZES.m;setDims(sz.W,sz.H);const m=genMap(seed,n,o.type);
 const st={v:2,rev:0,seed,n,W,H,size:SIZES[o.size]?o.size:'m',mapType:MAPT[o.type]?o.type:'mix',t:m.t,objs:m.objs,pl:[],day:1,turn:0,status:'waiting',winner:-1,bt:null,lb:null,lastB:null,log:[],hid:0};
 for(let p=0;p<n;p++){const f=FAC[teamOf(p)].k;const P={uid:null,team:teamOf(p),alive:1,g:2500,m:10,h:5,b:10,hall:0,dw:[1,0,0,0,0,0],av:[U[f+'1'].g,0,0,0,0,0],gar:[],built:0,week:1,heroes:[],up:[0,0,0,0,0,0],fort:0,sm:0};
  st.pl.push(P);const hn=FAC[teamOf(p)].heroes[(p>>1)*3];const h=mkHero(st,p,hn);h.army=[{u:f+'1',n:20},{u:f+'2',n:6}];P.heroes.push(h)}
 startTurn(st,0);st.log=[];st.chat=[];updFog(st);logf(st,'המשחק התחיל. בהצלחה!');return st;
}
/* call before using any state: sets the map size and fills fields that older saves lack */
function useGame(st){if(!st)return st;setDims(st.W||32,st.H||22);
 st.pl.forEach(P=>{if(!P.up)P.up=[0,0,0,0,0,0];if(P.fort==null)P.fort=0;if(P.sm==null)P.sm=0;P.heroes.forEach(h=>{if(!h.wm)h.wm={};if(!h.sk)h.sk={};if(!h.picks)h.picks=[];if(!h.arts)h.arts=[];if(h.mana==null)h.mana=hMana(h)})});
 if(!Array.isArray(st.fog)||!st.fog[0]||st.fog[0].length!==W*H){st.fog=null;updFog(st)}return st}
const need=l=>300*l*(l+1)/2;
const wkOf=st=>Math.floor((st.day-1)/7)+1;
function logf(st,m){st.log.push('יום '+st.day+': '+m);if(st.log.length>10)st.log.shift()}
const allHeroes=st=>st.pl.flatMap(P=>P.heroes);
const heroById=(st,id)=>allHeroes(st).find(h=>h.id===id)||null;
const objAt=(st,x,y)=>st.objs.find(o=>o.x===x&&o.y===y);
const heroAt=(st,x,y)=>allHeroes(st).find(h=>h.x===x&&h.y===y)||null;
const castleAt=(st,x,y)=>{for(let p=0;p<st.n;p++)if(st.pl[p].alive&&CAST[p][0]===x&&CAST[p][1]===y)return p;return -1};
const heroInTown=(st,p)=>st.pl[p].heroes.find(h=>h.x===CAST[p][0]&&h.y===CAST[p][1])||null;
function visSet(st,team){const v=new Uint8Array(W*H);const mark=(cx,cy,r)=>{r=r||FOGR;const R2=r*r+1;for(let y=cy-r;y<=cy+r;y++)for(let x=cx-r;x<=cx+r;x++)if(inb(x,y)&&(x-cx)*(x-cx)+(y-cy)*(y-cy)<=R2)v[idx(x,y)]=1};
 st.objs.forEach(o=>{if(o.k==='tower'&&o.vt&&o.vt.includes(team))mark(o.x,o.y,10)});
 st.pl.forEach((P,p)=>{if(teamOf(p)!==team)return;P.heroes.forEach(h=>mark(h.x,h.y,FOGR+2*skl(h,'scout')));if(P.alive)mark(CAST[p][0],CAST[p][1])});
 st.objs.forEach(o=>{if((o.k==='mine'||o.k==='market')&&o.o>=0&&teamOf(o.o)===team)mark(o.x,o.y)});return v}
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
 if(kind==='oasis'){if(h.oas===st.day)return{ok:true,msg:'כבר שתית מהנווה היום'};h.oas=st.day;h.mp+=8;const m='שתית מהנווה: +8 צעדים';logf(st,h.nm+' '+m);return{ok:true,msg:m}}
 if(kind==='tower'){const tm=teamOf(h.p);o.vt=o.vt||[];if(!o.vt.includes(tm))o.vt.push(tm);updFog(st);return{ok:true,msg:'ממגדל התצפית רואים רחוק'}}
 if(kind==='market'){if(o.o===h.p)return{ok:true,msg:'אפשר לסחור בשוק מחלון העיר'};o.o=h.p;const m='כבשת את השוק. אפשר לסחור מחלון העיר';logf(st,h.nm+' כבש שוק');return{ok:true,msg:m}}
 if(kind==='tree'){if(h.vis.includes(o.id))return{ok:true,msg:'כבר אכלת מעץ הדעת'};h.vis.push(o.id);gainXp(st,h,Math.max(1,need(h.lvl)-h.xp));const m='אכלת מעץ הדעת: עלית לרמה '+h.lvl+'!';logf(st,h.nm+': '+m);return{ok:true,msg:m}}
 if(kind==='stone'){if(h.vis.includes(o.id))return{ok:true,msg:'כבר למדת מאבן העזר'};h.vis.push(o.id);gainXp(st,h,1000);const m='אבן העזר: +1000 ניסיון';logf(st,h.nm+': '+m);return{ok:true,msg:m}}
 if(kind==='mill'||kind==='well'){const wk=wkOf(st);if(o.wk===wk)return{ok:true,msg:(kind==='mill'?'הטחנה':'הבאר')+' ריקה. חזרו בשבוע הבא'};o.wk=wk;const r=kind==='mill'?o.r:'g';P[r]+=o.n;const m=(kind==='mill'?'בטחנה':'בבאר')+' חיכו לך '+o.n+' '+RN[r];logf(st,h.nm+' '+m);return{ok:true,msg:m}}
 if(kind==='witch'){if(skl(h,o.s)>0)return{ok:true,msg:'בעלת האוב: אתה כבר יודע '+SK[o.s].n};if(Object.keys(h.sk||{}).filter(k=>h.sk[k]>0).length>=5)return{ok:true,msg:'בעלת האוב: אין לך מקום למיומנות נוספת'};
  h.sk[o.s]=1;if(o.s==='logistics')h.mp+=3;if(o.s==='wisdom')h.mana+=10;updFog(st);const m='בעלת האוב לימדה אותך '+SK[o.s].n;logf(st,h.nm+': '+m);return{ok:true,msg:m}}
 if(kind==='stable'){const wk=wkOf(st);if(h.stb===wk)return{ok:true,msg:'כבר החלפת גמלים השבוע'};h.stb=wk;h.mp+=6;const m='באורוות קיבלת גמלים רעננים: +6 צעדים';logf(st,h.nm+' '+m);return{ok:true,msg:m}}
 if(kind==='mwell'){if(h.mwl===st.day)return{ok:true,msg:'כבר שתית מבאר מרים היום'};h.mwl=st.day;const full=hMana(h);if(h.mana>=full)return{ok:true,msg:'המאנה שלך כבר מלאה'};h.mana=full;const m='שתית מבאר מרים: המאנה מלאה';logf(st,h.nm+' '+m);return{ok:true,msg:m}}
 if(kind==='prison'){if(P.heroes.length>=MAXHEROES)return{ok:true,msg:'יש לך כבר '+MAXHEROES+' גיבורים. חזור עם מקום פנוי'};const nm=freeName(st,h.p)[0];if(!nm)return{ok:true,msg:'אין גיבור פנוי לשחרר'};
  st.objs=st.objs.filter(q=>q!==o);const nh=mkHero(st,h.p,nm),sp=dropSpot(st,x,y)||[x,y];nh.x=sp[0];nh.y=sp[1];nh.mp=0;const f=FAC[teamOf(h.p)].k;nh.army=[{u:f+'1',n:10},{u:f+'2',n:4}];P.heroes.push(nh);gainXp(st,nh,need(3));updFog(st);
  const m='שחררת את '+nm+' מבית הסוהר (רמה '+nh.lvl+')';logf(st,m);return{ok:true,msg:m,freed:nh.id}}
 if(kind==='dwell'){return{ok:true,dwell:o.id,msg:o.av?'אפשר לגייס כאן '+U[o.u].n:'אין כרגע '+U[o.u].n+' לגיוס. יגיעו בשבוע הבא'}}
 if(kind==='own'){mergeGar(st,h);return{ok:true,castle:true}}
 return{ok:true};
}
function mergeGar(st,h){const P=st.pl[h.p];P.gar=P.gar.filter(a=>!addTo(h.army,a.u,a.n))}
function income(st,p){const P=st.pl[p],r={g:HALL[P.hall].inc,m:0,h:0,b:0};for(const o of st.objs)if(o.k==='mine'&&o.o===p)r[o.r]+=MINC[o.r];P.heroes.forEach(h=>{r.g+=150*skl(h,'estates');const sp=specOf(h.nm);if(sp&&sp.t==='gold')r.g+=350});return r}
/* market: owning one lets you trade from the town */
/* trading: the town's trading house (P.mk) and every market captured on the map each improve the rates */
const MKC={g:1500,b:5};
const markets=(st,p)=>st.objs.filter(o=>o.k==='market'&&o.o===p).length+(st.pl[p].mk?1:0);
const mktPrice=(st,p)=>{const k=Math.min(4,Math.max(1,markets(st,p)));return{buy:Math.round(260*(1-.08*(k-1))),sell:Math.round(70*(1+.15*(k-1))),swap:Math.max(2,5-k)}};
/* one trade "lot": what you give and what you get */
function rate(st,p,from,to){const pr=mktPrice(st,p);if(from===to)return null;if(from==='g')return{give:pr.buy,get:1};if(to==='g')return{give:1,get:pr.sell};return{give:pr.swap,get:1}}
function exch(st,p,from,to,lots){const P=st.pl[p];if(!markets(st,p)||!RES.includes(from)||!RES.includes(to))return 0;const r=rate(st,p,from,to);if(!r)return 0;
 lots=Math.min(lots|0,Math.floor(P[from]/r.give));if(lots<=0)return 0;P[from]-=lots*r.give;P[to]+=lots*r.get;return lots}
function trade(st,p,r,n,sell){if(r==='g')return 0;return sell?exch(st,p,r,'g',n):exch(st,p,'g',r,n)}
/* neutral dwelling: hire monsters standing on it */
function dwellMax(st,h,o){return o&&o.k==='dwell'&&h.x===o.x&&h.y===o.y?Math.max(0,Math.min(o.av,Math.floor(st.pl[h.p].g/U[o.u].c))):0}
function recruitDwell(st,h,oid,n){const o=st.objs.find(q=>q.id===oid);n=Math.min(n|0,dwellMax(st,h,o));if(n<=0||!addTo(h.army,o.u,n))return 0;st.pl[h.p].g-=n*U[o.u].c;o.av-=n;logf(st,h.nm+' גייס '+n+' '+U[o.u].n);return n}
function freeName(st,p){const used=new Set(allHeroes(st).map(h=>h.nm));return FAC[teamOf(p)].heroes.filter(n=>!used.has(n))}
function spawnSpot(st,p){const[cx,cy]=CAST[p];if(!heroAt(st,cx,cy))return[cx,cy];for(let r=1;r<4;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){const x=cx+dx,y=cy+dy;if(inb(x,y)&&COST[st.t[idx(x,y)]]&&!blockedMid(st,x,y))return[x,y]}return[cx,cy]}
function canHire(st,p){const P=st.pl[p];if(!P.alive)return'';if(P.heroes.length>=MAXHEROES)return'מקסימום '+MAXHEROES+' גיבורים';if(P.g<HIRE)return'חסר זהב';if(!freeName(st,p).length)return'אין גיבורים פנויים';return''}
function hire(st,p,name){if(canHire(st,p))return null;const P=st.pl[p];const names=freeName(st,p);const nm=names.includes(name)?name:names[0];P.g-=HIRE;const h=mkHero(st,p,nm);[h.x,h.y]=spawnSpot(st,p);h.army=[{u:FAC[teamOf(p)].k+'1',n:8}];P.heroes.push(h);updFog(st);logf(st,nm+' הצטרף מהפונדק ב'+townName(p));return h}
function growth(st,p,i){const P=st.pl[p],w=st.wev;let g=U[FAC[teamOf(p)].k+(i+1)].g*(1+.5*(P.fort||0));if(w&&w.k==='grow'&&w.i===i)g*=2;if(w&&w.k==='famine')g*=.5;return Math.max(1,Math.round(g))}
function newWeek(st){const R=Math.random(),k=R<.4?'grow':R<.55?'plenty':R<.67?'famine':R<.8?'beasts':R<.9?'gold':'quiet';st.wev={k,wk:wkOf(st)};if(k==='grow')st.wev.i=Math.floor(Math.random()*6);
 st.objs.forEach(o=>{if(o.k==='monster'&&!o.bank)o.n=Math.ceil(o.n*(k==='beasts'?1.35:1.1))});
 st.pl.forEach(P=>{if(!P.alive)return;if(k==='plenty'){P.m+=5;P.h+=5;P.b+=5}if(k==='gold')P.g+=1000});logf(st,'שבוע חדש! '+wevTxt(st.wev))}
function startTurn(st,p){
 const P=st.pl[p];if(!P.alive)return;const inc=income(st,p);RES.forEach(k=>P[k]+=inc[k]);
 const wk=Math.floor((st.day-1)/7)+1;if(wk>P.week){P.week=wk;P.dw.forEach((d,i)=>{if(d)P.av[i]+=growth(st,p,i)});logf(st,'שבוע חדש ב'+townName(p)+': חיילים חדשים מחכים לגיוס')}
 P.built=0;
 if(!P.heroes.length){const nm=freeName(st,p)[0];if(nm){const h=mkHero(st,p,nm);[h.x,h.y]=spawnSpot(st,p);P.heroes.push(h);mergeGar(st,h);logf(st,nm+' הגיע ל'+townName(p)+' להוביל את הצבא')}}
 P.heroes.forEach(h=>{h.mp=hMP(h);h.mana=Math.min(hMana(h),(h.mana==null?hMana(h):h.mana)+4+2*skl(h,'wisdom'))});updFog(st);
}
function nextAlive(st,p){for(let i=1;i<=st.n;i++){const q=(p+i)%st.n;if(st.pl[q].alive)return q}return p}
function endTurn(st){if(st.bt||st.status!=='playing')return false;const nx=nextAlive(st,st.turn);if(nx<=st.turn){st.day++;if((st.day-1)%7===0){st.objs.forEach(o=>{if(o.k==='dwell')o.av=Math.min(o.av+U[o.u].g,U[o.u].g*4)});newWeek(st)}}st.turn=nx;startTurn(st,nx);return true}
function canBuild(st,p,w){const P=st.pl[p];let c;if(w==='mk'){if(P.mk)return'נבנה';c=MKC}else if(w==='sm'){if(P.sm)return'נבנה';c=SMC}else if(w==='fort'){if((P.fort||0)>=2)return'נבנה הכל';if(!P.dw[1])return'דורש את '+DWN[FAC[teamOf(p)].k][1];c=FORTC[(P.fort||0)+1]}else if(w==='hall'){if(P.hall>=2)return'נבנה הכל';c=HALL[P.hall+1].c}else if(typeof w==='string'&&w[0]==='u'){const i=+w[1];if(!P.up)P.up=[0,0,0,0,0,0];if(P.up[i])return'נבנה';if(!P.dw[i])return'דורש את המבנה הבסיסי';c=UPC[i]}else{if(P.dw[w])return'נבנה';if(!P.dw[w-1])return'דורש את המבנה הקודם';c=DWC[w]}if(P.built)return'כבר בנית היום';if(!afford(P,c))return'חסרים משאבים';return''}
function build(st,p,w){if(canBuild(st,p,w))return false;const P=st.pl[p],f=FAC[teamOf(p)].k;if(w==='mk'){pay(P,MKC);P.mk=1;logf(st,'נבנה בית מסחר ב'+townName(p))}else if(w==='sm'){pay(P,SMC);P.sm=1;logf(st,'נבנתה נפחייה ב'+townName(p))}else if(w==='fort'){P.fort=(P.fort||0)+1;pay(P,FORTC[P.fort]);logf(st,'נבנה '+FORTN[P.fort]+' ב'+townName(p))}else if(typeof w==='string'&&w[0]==='u'){const i=+w[1];pay(P,UPC[i]);P.up[i]=1;logf(st,'שודרג: '+U[f+(i+1)+'u'].n+' ב'+townName(p))}else if(w==='hall'){pay(P,HALL[P.hall+1].c);P.hall++;logf(st,townName(p)+' הפכה ל'+HALL[P.hall].n)}else{pay(P,DWC[w]);P.dw[w]=1;P.av[w]+=U[f+(w+1)].g;logf(st,'נבנה '+DWN[f][w]+' ב'+townName(p))}P.built=1;return true}
function canBuyWM(st,p,k){const P=st.pl[p],h=heroInTown(st,p);if(!WM[k])return'?';if(!P.sm)return'צריך לבנות נפחייה';if(!h)return'צריך גיבור בעיר';if(h.wm&&h.wm[k])return'כבר יש לגיבור';if(P.g<WM[k].c)return'חסר זהב';return''}
function buyWM(st,p,k){if(canBuyWM(st,p,k))return false;const P=st.pl[p],h=heroInTown(st,p);h.wm=h.wm||{};h.wm[k]=1;P.g-=WM[k].c;logf(st,h.nm+' קנה '+WM[k].n);return true}
/* move troops between two heroes standing next to each other, or between a hero in town and the garrison (id 'g') */
function canMeet(st,a,b){return!!a&&!!b&&a!==b&&a.p===b.p&&cheb(a.x,a.y,b.x,b.y)<=1}
function moveStack(st,p,fromId,toId,i,n){const P=st.pl[p],get=id=>id==='g'?null:heroById(st,id),A=get(fromId),B=get(toId);
 if(fromId==='g'||toId==='g'){const h=A||B;if(!h||h.p!==p||heroInTown(st,p)!==h)return false}else if(!canMeet(st,A,B)||A.p!==p)return false;
 const src=A?A.army:P.gar,dst=B?B.army:P.gar,a=src[i];if(!a)return false;n=Math.min(a.n,Math.max(1,n|0));
 if(A&&src.length===1&&n>=a.n)return false;
 if(!addTo(dst,a.u,n,B?7:9))return false;a.n-=n;if(a.n<=0)src.splice(i,1);return true}
function giveArt(st,p,fromId,toId,i){const A=heroById(st,fromId),B=heroById(st,toId);if(!canMeet(st,A,B)||A.p!==p||!A.arts[i])return false;B.arts.push(A.arts.splice(i,1)[0]);return true}
const unitKey=(st,p,i)=>FAC[teamOf(p)].k+(i+1)+(st.pl[p].up&&st.pl[p].up[i]?'u':'');
function maxRecruit(st,p,i){const P=st.pl[p],u=U[unitKey(st,p,i)];return P.dw[i]?Math.max(0,Math.min(P.av[i],Math.floor(P.g/u.c))):0}
function recruit(st,p,i,n){
 n=Math.min(n|0,maxRecruit(st,p,i));if(n<=0)return 0;const P=st.pl[p],key=unitKey(st,p,i),u=U[key],h=heroInTown(st,p);
 let ok=!!h&&addTo(h.army,key,n);if(!ok)ok=addTo(P.gar,key,n);if(!ok)return 0;P.g-=n*u.c;P.av[i]-=n;return n;
}
/* pay the difference to turn troops in town (hero in town + garrison) into their upgraded version */
function upgradeCost(st,p){let t=0;const P=st.pl[p],h=heroInTown(st,p);[...(h?h.army:[]),...P.gar].forEach(a=>{const i=+a.u[1]-1;if(!U[a.u].up&&a.u[0]===FAC[teamOf(p)].k&&P.up&&P.up[i])t+=a.n*(U[a.u+'u'].c-U[a.u].c)});return t}
function upgradeTroops(st,p){const P=st.pl[p],h=heroInTown(st,p);let n=0;
 for(const arr of[h?h.army:null,P.gar]){if(!arr)continue;for(const a of[...arr]){const i=+a.u[1]-1;if(U[a.u].up||a.u[0]!==FAC[teamOf(p)].k||!(P.up&&P.up[i]))continue;const d=U[a.u+'u'].c-U[a.u].c,k=Math.min(a.n,Math.floor(P.g/d));if(k<=0)continue;
  P.g-=k*d;n+=k;const uk=a.u+'u',ex=arr.find(q=>q.u===uk);if(k===a.n&&!ex){a.u=uk}else{a.n-=k;if(ex)ex.n+=k;else arr.push({u:uk,n:k});if(a.n<=0)arr.splice(arr.indexOf(a),1)}}}
 if(n)logf(st,'שודרגו '+n+' חיילים ב'+townName(p));return n}

function skillOptions(h){const own=Object.keys(h.sk||{}).filter(k=>h.sk[k]>0),pool=Object.keys(SK).filter(k=>skl(h,k)<3&&(own.length<5||own.includes(k)));const o=[];while(o.length<2&&pool.length)o.push(pool.splice(Math.floor(Math.random()*pool.length),1)[0]);return o}
function gainXp(st,h,xp){h.xp+=xp;while(h.xp>=need(h.lvl)){h.lvl++;const a=Math.random()<.5;if(a)h.atk++;else h.def++;h.picks=h.picks||[];const o=skillOptions(h);if(o.length)h.picks.push(o);logf(st,h.nm+' עלה לרמה '+h.lvl+' (+1 '+(a?'התקפה':'הגנה')+')')}}
function pickSkill(st,h,i){const o=h.picks&&h.picks[0];if(!o)return false;const k=o[i===1&&o[1]?1:0];h.picks.shift();h.sk=h.sk||{};if(skl(h,k)>=3)return false;h.sk[k]=skl(h,k)+1;if(k==='logistics')h.mp+=3;if(k==='wisdom')h.mana+=10;updFog(st);logf(st,h.nm+' למד '+SK[k].n+' (רמה '+h.sk[k]+')');return k}
function killHero(st,h){const P=st.pl[h.p];P.heroes=P.heroes.filter(x=>x!==h);(h.arts||[]).forEach(a=>{const sp=dropSpot(st,h.x,h.y);if(sp){st.objs.push({k:'art',a,id:nextOid(st),x:sp[0],y:sp[1]});logf(st,ART[a].n+' נפל על המפה')}});h.arts=[]}
function eliminate(st,q,by){
 const P=st.pl[q];P.alive=0;P.heroes=[];P.gar=[];st.objs.forEach(o=>{if((o.k==='mine'||o.k==='market')&&o.o===q)o.o=-1});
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
 const b={id:'B'+(++st.hid),kind,hid:h.id,p:h.p,tx:x,ty:y,round:0,auto:[0,0,0,0],log:[],ob:[],q:[],st:[],cast:{a:0,d:0},buff:{a:0,d:0},sr:{a:0,d:0},fx:[],fxn:0};
 const hx=e=>({spec:specOf(e.nm),luck:hLuck(e),mor:hMor(e),wm:{...(e.wm||{})}});
 b.A={p:h.p,hid:h.id,atk:hAtk(h),def:hDef(h),bonus:0,name:h.nm,sk:{...(h.sk||{})},mana:h.mana==null?hMana(h):h.mana,lvl:h.lvl,...hx(h)};let def=[];
 if(kind==='monster'){const o=objAt(st,x,y);b.oid=o.id;const parts=o.n>=6?3:1;let left=o.n;for(let i=0;i<parts;i++){const k=i===parts-1?left:Math.floor(o.n/parts);left-=k;def.push({u:o.u,n:k})}b.D={p:-1,hid:null,atk:0,def:0,bonus:0,name:U[o.u].n}}
 if(kind==='hero'){const e=heroAt(st,x,y);def=e.army.map(a=>({...a}));b.D={p:e.p,hid:e.id,atk:hAtk(e),def:hDef(e),bonus:0,name:e.nm,sk:{...(e.sk||{})},mana:e.mana==null?hMana(e):e.mana,lvl:e.lvl,...hx(e)}}
 if(kind==='siege'){const q=castleAt(st,x,y),Q=st.pl[q],e=heroInTown(st,q);const arr=[];if(e)e.army.forEach(a=>addTo(arr,a.u,a.n,9));Q.gar.forEach(a=>addTo(arr,a.u,a.n,9));
  def=arr.length?arr:[{u:FAC[teamOf(q)].k+'1',n:10+st.day*3,mil:1}];b.D={p:q,hid:e?e.id:null,atk:e?hAtk(e):0,def:e?hDef(e):0,bonus:3,name:townName(q),sk:e?{...(e.sk||{})}:{},mana:e?(e.mana==null?hMana(e):e.mana):0,lvl:e?e.lvl:1,...(e?hx(e):{})};
  const gy=Math.floor(BH/2);b.wall=[];for(let y=0;y<BH;y++)if(y!==gy)b.wall.push([9,y]);b.gatePos=[9,gy];b.towerPos=[9,0];b.gate=0;b.fort=Q.fort||0;b.tower=15+10*Q.hall+st.day*2+15*(Q.fort||0)}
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
function morale(b,s){if(s.mor||s.n<=0)return false;const pr=alive(b,s.side).filter(t=>U[t.u].mor&&t!==s).length,sd=sideOf(b,s),ch=Math.min(.45,(pr?Math.min(.3,.15*pr):0)+.06*(((sd.sk||{}).leader||0)+(sd.mor||0))+(sd.spec&&sd.spec.t==='lead'?.1:0));return ch>0&&Math.random()<ch}
function next(b,s){if(s.extra){s.extra=0;return}if(morale(b,s)){s.mor=1;fx(b,{k:'mor',id:s.id});bLog(b,'המורל עולה! '+U[s.u].n+' פועלים שוב');return}b.q.shift()}
const walled=(b,x,y,side)=>!!b.wall&&(b.wall.some(w=>w[0]===x&&w[1]===y)||(!b.gate&&side==='a'&&b.gatePos[0]===x&&b.gatePos[1]===y));
const occupied=(b,x,y,side)=>b.ob.some(o=>o[0]===x&&o[1]===y)||walled(b,x,y,side)||b.st.some(s=>s.n>0&&s.x===x&&s.y===y);
function breach(b,s){const R=new Map([[s.x+','+s.y,0]]);let fr=[[s.x,s.y]];for(let d=1;d<=U[s.u].sp;d++){const nf=[];for(const[x,y]of fr)for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const nx=x+dx,ny=y+dy,k=nx+','+ny;if(nx<0||ny<0||nx>=BW||ny>=BH||R.has(k)||occupied(b,nx,ny,s.side))continue;R.set(k,d);nf.push([nx,ny])}fr=nf}return R}
const adj=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))===1;
const canShoot=(b,s)=>!!U[s.u].r&&!alive(b).some(e=>e.side!==s.side&&adj(e,s));
const heroSide=(b,side)=>side==='a'||b.D.hid!=null;
const sideFac=(b,side)=>{const p=side==='a'?b.A.p:b.D.p;return p>=0?teamOf(p):-1};
const canCast=(b,s)=>heroSide(b,s.side)&&!b.cast[s.side];
const lossOf=t=>1-((t.n-1)*U[t.u].hp+t.hp)/(t.n0*U[t.u].hp);
function canSpell(b,s,k){const sp=SPL[k];if(!sp||!s||!heroSide(b,s.side)||sp.t!==sideFac(b,s.side))return false;const sd=sideOf(b,s);if((sd.mana||0)<sp.c||(b.sr||{})[s.side]===b.round)return false;
 if(k==='jericho')return!!b.wall&&!b.gate&&s.side==='a';if(k==='bless'||k==='dbless')return alive(b,s.side).some(t=>lossOf(t)>.05);if(k==='net')return alive(b).some(e=>e.side!==s.side&&!e.stun);return alive(b).some(e=>e.side!==s.side)}
function castSpell(b,s,k){const sp=SPL[k],sd=sideOf(b,s),lv=sd.lvl||1,pw=sd.spec&&sd.spec.t==='spell'?1.5:1,en=alive(b).filter(e=>e.side!==s.side),ev={k:'spell',sp:k,side:s.side,team:sp.t,hits:[]};
 sd.mana-=sp.c;b.sr=b.sr||{};b.sr[s.side]=b.round;
 if(k==='sun'){s.extra=1;ev.id=s.id;bLog(b,sd.name+': '+sp.n+'! '+U[s.u].n+' יפעלו שוב')}
 if(k==='jericho'){b.gate=1;const gy=b.gatePos[1];b.wall=b.wall.filter(w=>Math.abs(w[1]-gy)>1||w[1]===0);bLog(b,sd.name+': '+sp.n+'! החומה נפלה')}
 if(k==='bless'||k==='dbless'){const t=alive(b,s.side).sort((p,q)=>lossOf(q)-lossOf(p))[0],hp=U[t.u].hp,amt=Math.round((30+15*lv)*pw),pool=Math.min(t.n0*hp,(t.n-1)*hp+t.hp+amt),nn=Math.ceil(pool/hp),rev=nn-t.n;t.n=nn;t.hp=pool-(nn-1)*hp;ev.heal={d:t.id,hp:amt,rev};bLog(b,sd.name+': '+sp.n+'! '+U[t.u].n+(rev?' ('+rev+' קמו)':' נרפאו'))}
 if(k==='curse'){const t=en.sort((p,q)=>q.n*U[q.u].hp*U[q.u].a-p.n*U[p.u].hp*U[p.u].a)[0];t.curse=1;ev.d=t.id;bLog(b,sd.name+': '+sp.n+' על '+U[t.u].n)}
 if(k==='plague'){const d=Math.round((12+6*lv)*pw);en.forEach(e=>{const kl=applyDmg(e,d);ev.hits.push({d:e.id,dmg:d,kill:kl,dead:e.n<=0?1:0})});bLog(b,sd.name+': '+sp.n+'! '+d+' נזק לכל יחידת אויב')}
 if(k==='fire'){const t=en.sort((p,q)=>q.n*U[q.u].hp*U[q.u].a-p.n*U[p.u].hp*U[p.u].a)[0],d=Math.round((25+12*lv)*pw),kl=applyDmg(t,d);ev.hits.push({d:t.id,dmg:d,kill:kl,dead:t.n<=0?1:0});bLog(b,sd.name+': '+sp.n+' על '+U[t.u].n+': '+d+' נזק, '+kl+' נפלו')}
 if(k==='net'){const t=en.filter(e=>!e.stun).sort((p,q)=>q.n*U[q.u].hp*U[q.u].a-p.n*U[p.u].hp*U[p.u].a)[0];if(b.q.includes(t.id)&&b.q[0]!==t.id)b.q=b.q.filter(id=>id!==t.id);else t.stun=1;ev.d=t.id;bLog(b,sd.name+': '+sp.n+'! '+U[t.u].n+' לכודים ומפסידים תור')}
 fx(b,ev)}
/* retreat (hero goes home without the army) and surrender (pays, keeps the army). Only a hero can do it, and only if its town still stands */
function canFlee(st,b,side){if(!heroSide(b,side))return'אין גיבור';if(side==='d'&&b.kind!=='hero')return'אי אפשר לברוח מהעיר';const p=side==='a'?b.A.p:b.D.p;if(p<0||!st.pl[p].alive)return'אין לאן לברוח';return''}
const surrCost=(b,side)=>{const sd=side==='a'?b.A:b.D;return Math.round(alive(b,side).filter(s=>!s.mil).reduce((t,s)=>t+s.n*U[s.u].c,0)*.5*(1-.25*((sd.sk||{}).diplo||0)))};
function canSurr(st,b,side){const w=canFlee(st,b,side);if(w)return w;if(!heroSide(b,side==='a'?'d':'a'))return'אפשר להיכנע רק לגיבור';const p=side==='a'?b.A.p:b.D.p;if(st.pl[p].g<surrCost(b,side))return'חסר זהב';return''}
const controller=(b,s)=>s.side==='a'?b.A.p:(b.D.p>=0?b.D.p:b.A.p);
const isAI=(b,s)=>(s.side==='d'&&b.D.p<0)||!!b.auto[controller(b,s)];
function meleeSpots(b,s,e,R){const out=[];for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const x=e.x+dx,y=e.y+dy,k=x+','+y;if(R.has(k))out.push({x,y,d:R.get(k)})}return out.sort((a,b)=>a.d-b.d)}
function bLog(b,m){b.log.push(m);if(b.log.length>8)b.log.shift()}
function newRound(b){b.round++;
 if(b.wall){if(b.round>=3+(b.fort||0)&&!b.gate){b.gate=1;fx(b,{k:'gate'});bLog(b,'איל הניגוח פרץ את השער!')}
  const tg=alive(b,'a').sort((p,q)=>q.n*U[q.u].hp-p.n*U[p.u].hp)[0];
  if(tg&&b.tower){const d=b.tower,k=applyDmg(tg,d);fx(b,{k:'tower',d:tg.id,dmg:d,kill:k,dead:tg.n<=0?1:0});bLog(b,'המגדל ירה ב'+U[tg.u].n+': '+d+' נזק, '+k+' נפלו')}}machines(b);const al=alive(b);al.forEach(s=>{s.ret=0;s.wt=0;s.mor=0});b.q=al.sort((x,y)=>U[y.u].sp-U[x.u].sp||(x.side<y.side?-1:x.side>y.side?1:0)).filter(s=>{if(s.stun){s.stun=0;return false}return true}).map(s=>s.id)}
function machines(b){for(const side of['a','d']){const sd=side==='a'?b.A:b.D,wm=sd.wm||{};if(!heroSide(b,side))continue;
 if(wm.bal){const en=alive(b).filter(e=>e.side!==side).sort((p,q)=>q.n*U[q.u].hp*U[q.u].a-p.n*U[p.u].hp*U[p.u].a)[0];
  if(en){const d=Math.max(1,Math.round((8+3*(sd.lvl||1))*(1+.05*(sd.atk||0))*(1+.15*((sd.sk||{}).archery||0))*(.85+Math.random()*.3))),k=applyDmg(en,d);fx(b,{k:'bal',side,d:en.id,dmg:d,kill:k,dead:en.n<=0?1:0});bLog(b,'הבליסטרה של '+sd.name+' פגעה ב'+U[en.u].n+': '+d+' נזק, '+k+' נפלו')}}
 if(wm.tent){const t=alive(b,side).filter(t=>t.hp<U[t.u].hp).sort((p,q)=>(U[q.u].hp-q.hp)-(U[p.u].hp-p.hp))[0];
  if(t){const amt=Math.min(U[t.u].hp-t.hp,10+5*(sd.lvl||1));t.hp+=amt;fx(b,{k:'tent',side,d:t.id,hp:amt});bLog(b,'אוהל המרפא ריפא את '+U[t.u].n+' (+'+amt+' חיים)')}}}}
const farShot=(s,e)=>cheb(s.x,s.y,e.x,e.y)>FARD;
function dmgMod(b,s,e,mult,kind){const ua=U[s.u],ud=U[e.u],A=ua.a+sideOf(b,s).atk+specB(sideOf(b,s),s.u);let D=ud.d+sideOf(b,e).def+sideOf(b,e).bonus+specB(sideOf(b,e),e.u);if(e.dfd)D=Math.round(D*1.5);if(hasAb(s.u,'pierce'))D=Math.round(D*.6);
 if(b.buff[s.side])mult*=1.3;mult*=vsOf(s.u,e.u);if(s.u[0]==='i')mult*=ISR_DMG;const ks=sideOf(b,s).sk||{},kd=sideOf(b,e).sk||{};mult*=kind==='shoot'?1+.15*(ks.archery||0):1+.1*(ks.offense||0);mult*=1-.07*(kd.armor||0);if(s.curse)mult*=.7;if(kind==='shoot'&&farShot(s,e))mult*=FARM;const df=A-D;return mult*(df>0?1+.05*Math.min(df,60):1-.025*Math.min(-df,28))}
function dmgRange(b,s,e,mult,kind){const m=dmgMod(b,s,e,mult,kind),ua=U[s.u];return[Math.max(1,Math.round(s.n*ua.mn*m)),Math.max(1,Math.round(s.n*ua.mx*m))]}
function calcDmg(b,s,e,mult,kind){const ua=U[s.u],m=dmgMod(b,s,e,mult,kind);let base=0;if(s.n<=10)for(let i=0;i<s.n;i++)base+=ua.mn+Math.floor(Math.random()*(ua.mx-ua.mn+1));else base=s.n*(ua.mn+Math.random()*(ua.mx-ua.mn));return Math.max(1,Math.round(base*m))}
function applyDmg(e,d){const hp=U[e.u].hp,pool=(e.n-1)*hp+e.hp-d;if(pool<=0){const k=e.n;e.n=0;return k}const nn=Math.ceil(pool/hp),k=e.n-nn;e.n=nn;e.hp=pool-(nn-1)*hp;return k}
function hit(b,s,e,mult,kind){const lk=Math.random()<.08*(sideOf(b,s).luck||0),d=calcDmg(b,s,e,mult,kind==='shoot'?'shoot':'melee')*(lk?2:1),k=applyDmg(e,d),bonus=vsOf(s.u,e.u);
 fx(b,{k:'hit',a:s.id,d:e.id,dmg:d,kill:k,r:kind==='shoot'?1:0,far:kind==='shoot'&&farShot(s,e)?1:0,ret:kind==='ret'?1:0,dead:e.n<=0?1:0,bonus:bonus>1?1:0,luck:lk?1:0,sw:kind==='sweep'?1:0});
 bLog(b,(lk?'מכת מזל! ':'')+(kind==='ret'?'מכת נגד: ':'')+U[s.u].n+' ('+s.n+') פגעו ב'+U[e.u].n+': '+d+' נזק, '+k+' נפלו'+(bonus>1?' (יתרון!)':'')+(kind==='shoot'&&farShot(s,e)?' (מרחוק -40%)':''))}
function bAct(st,a){
 const b=st.bt;if(!b)return false;const s=cur(b);if(!s)return false;
 if(a.t==='cast'){if(!canCast(b,s))return false;b.cast[s.side]=1;b.buff[s.side]=1;const f=FAC[sideFac(b,s.side)];fx(b,{k:'cast',side:s.side,team:sideFac(b,s.side)});bLog(b,sideOf(b,s).name+': '+f.spell+'! +30% נזק לכל הקרב');return true}
 if(a.t==='spell'){if(!canSpell(b,s,a.k))return false;castSpell(b,s,a.k);return after(st)}
 if(a.t==='flee'||a.t==='surr'){const why=a.t==='flee'?canFlee(st,b,s.side):canSurr(st,b,s.side);if(why)return false;
  if(a.t==='surr'){const c=surrCost(b,s.side),P=st.pl[controller(b,s)];P.g-=c;const o=s.side==='a'?b.D.p:b.A.p;if(o>=0)st.pl[o].g+=c;bLog(b,sideOf(b,s).name+' נכנע ושילם '+c+' זהב')}
  else bLog(b,sideOf(b,s).name+' נסוג מהקרב');b.fled={side:s.side,surr:a.t==='surr'?1:0};endBattle(st);return true}
 if(a.t==='wait'){if(s.wt)return false;s.wt=1;s.dfd=0;b.q.push(b.q.shift());bLog(b,U[s.u].n+' ממתינים');return after(st)}
 if(a.t==='def'){s.dfd=1;b.q.shift();const t=sideFac(b,s.side);fx(b,{k:'def',id:s.id,team:t});bLog(b,U[s.u].n+': '+(t>=0?FAC[t].dfn:'מגננה')+' (+50% הגנה)');return after(st)}
 if(a.t==='move'){const R=breach(b,s),k=a.x+','+a.y;if(!R.has(k)||R.get(k)===0)return false;s.dfd=0;fx(b,{k:'mv',id:s.id,fx:s.x,fy:s.y,tx:a.x,ty:a.y});s.x=a.x;s.y=a.y;next(b,s);return after(st)}
 const e=S(b,a.tid);if(!e||e.n<=0||e.side===s.side)return false;
 if(a.t==='shoot'){if(!canShoot(b,s))return false;s.dfd=0;hit(b,s,e,1,'shoot');if(hasAb(s.u,'dbl')&&e.n>0&&s.n>0)hit(b,s,e,1,'shoot');next(b,s);return after(st)}
 if(a.t==='atk'){const R=breach(b,s),k=a.x+','+a.y;if(!R.has(k)||Math.max(Math.abs(a.x-e.x),Math.abs(a.y-e.y))!==1)return false;s.dfd=0;
  const dist=R.get(k)||0;if(a.x!==s.x||a.y!==s.y){fx(b,{k:'mv',id:s.id,fx:s.x,fy:s.y,tx:a.x,ty:a.y});s.x=a.x;s.y=a.y}
  const m=(U[s.u].r?.5:1)*(hasAb(s.u,'charge')&&!hasAb(e.u,'anti')?1+.06*dist:1);
  const strike=()=>{hit(b,s,e,m,'atk');if(hasAb(s.u,'sweep'))alive(b).filter(o=>o.side!==s.side&&o!==e&&adj(o,s)).forEach(o=>hit(b,s,o,m,'sweep'));
   if(e.n>0&&s.n>0&&!hasAb(s.u,'noret')&&(hasAb(e.u,'retAll')||(e.ret||0)<(hasAb(e.u,'ret2')?2:1))){e.ret=(e.ret||0)+1;hit(b,e,s,U[e.u].r?.5:1,'ret')}};
  strike();if(hasAb(s.u,'dbl')&&e.n>0&&s.n>0)strike();
  if(s.n>0)next(b,s);else b.q.shift();return after(st)}
 return false;
}
function after(st){const b=st.bt;b.q=b.q.filter(id=>{const s=S(b,id);return s&&s.n>0});
 if(b.round>40){bLog(b,'הקרב נמשך יותר מדי, התוקפים נסוגים');alive(b,'a').forEach(s=>s.n=0)}
 if(!alive(b,'a').length||!alive(b,'d').length){endBattle(st);return true}if(!b.q.length){newRound(b);b.q=b.q.filter(id=>{const s=S(b,id);return s&&s.n>0});if(!alive(b,'a').length||!alive(b,'d').length){endBattle(st);return true}if(!b.q.length)return after(st)}return true}
function aiAct(b){
 const s=cur(b),en=alive(b).filter(e=>e.side!==s.side);if(!en.length)return{t:'def'};
 if(canCast(b,s))return{t:'cast'};
 if(canSpell(b,s,'jericho'))return{t:'spell',k:'jericho'};
 for(const k of['bless','dbless'])if(canSpell(b,s,k)&&alive(b,s.side).some(t=>lossOf(t)>.4))return{t:'spell',k};
 if(canSpell(b,s,'plague')&&en.length>=3)return{t:'spell',k:'plague'};
 if(canSpell(b,s,'curse')&&en.some(e=>e.n*U[e.u].hp>150&&!e.curse))return{t:'spell',k:'curse'};
 if(canSpell(b,s,'fire')&&en.some(e=>e.n*U[e.u].hp>60))return{t:'spell',k:'fire'};
 if(canSpell(b,s,'net')&&en.some(e=>e.n*U[e.u].hp*U[e.u].a>1500))return{t:'spell',k:'net'};
 if(canSpell(b,s,'sun')&&U[s.u].hp*s.n>200&&en.length)return{t:'spell',k:'sun'};
 const val=e=>{const[a,c]=dmgRange(b,s,e,1,canShoot(b,s)?'shoot':'melee');return(a+c)/2*(1+U[e.u].a/10)+e.n*U[e.u].hp*.05};
 if(canShoot(b,s)){let best=en[0];for(const e of en)if(val(e)>val(best))best=e;return{t:'shoot',tid:best.id}}
 if(U[s.u].mor&&!en.some(e=>adj(e,s)))return{t:'def'};
 const R=breach(b,s);let opt=null;
 for(const e of en)for(const sp of meleeSpots(b,s,e,R)){const sc=val(e)*10-sp.d;if(!opt||sc>opt.sc)opt={sc,t:'atk',tid:e.id,x:sp.x,y:sp.y}}
 if(opt)return opt;
 let bt=null;for(const[k,d]of R){if(!d)continue;const[x,y]=k.split(',').map(Number),md=Math.min(...en.map(e=>Math.max(Math.abs(e.x-x),Math.abs(e.y-y))));if(!bt||md<bt.md||(md===bt.md&&d<bt.d))bt={md,d,x,y}}
 return bt?{t:'move',x:bt.x,y:bt.y}:{t:'def'};
}
/* a hero that fled or surrendered goes back to its town with no moves left */
function sendHome(st,h,army){const P=st.pl[h.p];if(!P.alive){killHero(st,h);return}h.x=-9;h.y=-9;const[x,y]=spawnSpot(st,h.p);h.x=x;h.y=y;h.mp=0;h.army=army}
function endBattle(st){
 const b=st.bt,fl=b.fled,win=fl?(fl.side==='a'?'d':'a'):alive(b,'a').length?'a':'d',h=heroById(st,b.hid);
 if(h&&b.A.mana!=null)h.mana=Math.max(0,b.A.mana);{const d0=b.D.hid!=null?heroById(st,b.D.hid):null;if(d0&&b.D.mana!=null)d0.mana=Math.max(0,b.D.mana)}
 const surv=side=>{const arr=[];b.st.filter(s=>s.side===side&&s.n>0&&!s.mil).forEach(s=>addTo(arr,s.u,s.n,9));return arr};
 const loss=side=>{const m={};b.st.filter(s=>s.side===side).forEach(s=>{const l=s.n0-s.n;if(l>0)m[U[s.u].n]=(m[U[s.u].n]||0)+l});return Object.entries(m)};
 const khp=side=>b.st.filter(s=>s.side===side).reduce((t,s)=>t+(s.n0-s.n)*U[s.u].hp,0);
 const res={id:b.id,kind:b.kind,A:b.A.p,Dp:b.D.p,An:b.A.name,Dn:b.D.name,win,la:loss('a'),ld:loss('d'),xp:0,fled:fl?fl.side:'',surr:fl&&fl.surr?1:0};
 const dh=b.D.hid!=null?heroById(st,b.D.hid):null;
 if(win==='a'){h.army=surv('a').slice(0,7);res.xp=khp('d');gainXp(st,h,res.xp);
  if(b.kind==='monster'){const o=st.objs.find(o=>o.id===b.oid);if(o&&o.loot){const P=st.pl[h.p];RES.forEach(k=>P[k]+=o.loot[k]||0);res.loot=o.loot;if(o.art){h.arts.push(o.art);res.art=o.art}logf(st,h.nm+' בזז את '+o.bank)}st.objs=st.objs.filter(o=>o.id!==b.oid)}
  if(dh){if(fl){sendHome(st,dh,fl.surr?surv('d').slice(0,7):[]);logf(st,dh.nm+(fl.surr?' נכנע וחזר הביתה':' נסוג הביתה בלי צבא'))}else{dh.x=-9;dh.y=-9;const sp=[b.tx,b.ty];h.x=sp[0];h.y=sp[1];dh.x=sp[0];dh.y=sp[1];killHero(st,dh)}}
  if(b.kind==='siege')eliminate(st,b.D.p,b.A.p);
  else logf(st,b.A.name+' ניצח את '+b.D.name);
  h.x=b.tx;h.y=b.ty;
 }else{if(fl){sendHome(st,h,fl.surr?surv('a').slice(0,7):[]);logf(st,b.A.name+(fl.surr?' נכנע ל':' נסוג מ')+b.D.name)}else{killHero(st,h);logf(st,b.A.name+' הובס על ידי '+b.D.name)}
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
 if(!P.built)for(let i=0;i<6;i++)if(!canBuild(st,p,'u'+i)&&P.g>UPC[i].g+1500){build(st,p,'u'+i);break}
 for(let i=5;i>=0;i--)recruit(st,p,i,1e9);
 const h=heroInTown(st,p);if(h)mergeGar(st,h);
 if(P.g>3000)upgradeTroops(st,p);
 if(!P.built&&!P.mk&&st.day>=6&&P.g>4000)build(st,p,'mk');
 if(!P.built&&st.day>=5&&P.g>FORTC[Math.min(2,(P.fort||0)+1)].g+2500&&!canBuild(st,p,'fort'))build(st,p,'fort');
 if(!P.built&&!P.sm&&st.day>=4&&P.g>3500)build(st,p,'sm');
 for(const k of['bal','tent'])if(P.g>WM[k].c+2500&&!canBuyWM(st,p,k))buyWM(st,p,k);
 if(markets(st,p)){for(const r of['m','h','b'])if(P[r]<6&&P.g>4000)trade(st,p,r,5);
  const rich=['m','h','b'].sort((a,b)=>P[b]-P[a])[0],poor=['m','h','b'].sort((a,b)=>P[a]-P[b])[0];if(P[rich]>25&&P[poor]<6)exch(st,p,rich,poor,3)}
 P.heroes.forEach(x=>{while(x.picks&&x.picks.length)pickSkill(st,x,aiSkillPick(x))});
 P.aiDay=st.day;P.aiMv={};
}
const AISK=['offense','armor','archery','logistics','luck','leader','wisdom','estates','diplo','scout'];
function aiSkillPick(h){const o=h.picks[0];return AISK.indexOf(o[0])<=AISK.indexOf(o[1]||o[0])?0:1}
function aiGoal(st,h){
 const P=st.pl[h.p],team=teamOf(h.p),pow=armyPow(h.army),D=distMap(st,h);let best=null;
 const consider=(x,y,val,trim)=>{if(val<=0)return;let p=pathFrom(D,x,y);if(!p)return;if(trim){p=p.slice(0,Math.max(1,p.length-trim))}const last=p[p.length-1];const sc=val/(last.c/MP+.6);if(!best||sc>best.sc)best={sc,p}};
 for(const o of st.objs){
  if(o.k==='pile')consider(o.x,o.y,o.r==='g'?o.n/90:o.r==='c'?16:o.n*1.4);
  else if(o.k==='art')consider(o.x,o.y,22);
  else if(o.k==='mine'){if(o.o>=0&&teamOf(o.o)===team)continue;if(heroAt(st,o.x,o.y))continue;consider(o.x,o.y,o.r==='g'?26:13)}
  else if(o.k==='shrine'){if(!h.vis.includes(o.id))consider(o.x,o.y,11)}
  else if(o.k==='market'){if(o.o<0||teamOf(o.o)!==team)consider(o.x,o.y,15)}
  else if(o.k==='tower'){if(!(o.vt||[]).includes(team))consider(o.x,o.y,7)}
  else if(o.k==='oasis'){if(h.oas!==st.day&&h.mp>=6)consider(o.x,o.y,4)}
  else if(o.k==='dwell'){if(o.av>0&&P.g>=U[o.u].c*Math.min(o.av,4)&&h.army.length<7||h.army.some(a=>a.u===o.u))consider(o.x,o.y,o.av>0&&P.g>=U[o.u].c*2?9:0)}
  else if(o.k==='monster'){const mp=unitPow(o.u,o.n);if(pow>mp*1.5)consider(o.x,o.y,7+Math.min(14,mp/400)+(o.loot?25:0))}
  else if(o.k==='tree'||o.k==='stone'){if(!h.vis.includes(o.id))consider(o.x,o.y,o.k==='tree'?24:14)}
  else if(o.k==='mill'||o.k==='well'){if(o.wk!==wkOf(st))consider(o.x,o.y,o.k==='well'?8:o.n*1.4)}
  else if(o.k==='witch'){if(!skl(h,o.s)&&Object.keys(h.sk).filter(k=>h.sk[k]>0).length<5)consider(o.x,o.y,9)}
  else if(o.k==='stable'){if(h.stb!==wkOf(st)&&h.mp>=6)consider(o.x,o.y,4)}
  else if(o.k==='mwell'){if(h.mwl!==st.day&&h.mana<hMana(h)*.5)consider(o.x,o.y,4)}
  else if(o.k==='prison'){if(P.heroes.length<MAXHEROES&&freeName(st,h.p).length)consider(o.x,o.y,28)}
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
 for(const h of P.heroes){const o=objAt(st,h.x,h.y);if(o&&o.k==='dwell'&&dwellMax(st,h,o)>0&&P.aiDw!==st.day+':'+h.id){P.aiDw=st.day+':'+h.id;return{t:'dwell',hid:h.id,oid:o.id}}}
 for(const h of P.heroes){const k=P.aiMv[h.id]||0;if(h.mp<2||k>=6)continue;P.aiMv[h.id]=k+1;const path=aiGoal(st,h);if(path&&planMove(st,h,path).ok)return{t:'move',hid:h.id,path};P.aiMv[h.id]=99}
 return{t:'end'};
}
if(typeof module!=='undefined')module.exports={ABN,hasAb,SPEC,specOf,specTxt,WM,canBuyWM,buyWM,moveStack,giveArt,canMeet,canFlee,canSurr,surrCost,FORTC,WEV,wevTxt,wkOf,need,newWeek,FARD,FARM,farShot,dmgRange,MKC,rate,exch,useGame,setDims,SIZES,MAPT,SK,SPL,UPC,pickSkill,canSpell,trade,markets,recruitDwell,dwellMax,upgradeTroops,upgradeCost,hMana,skl,unitKey,get W(){return W},get H(){return H},get CAST(){return CAST},ART,artTxt,hAtk,hDef,hMP,updFog,visSet,aiPlan,aiEco,aiGoal,armyPow,townPow,MP,BW,BH,U,FAC,genMap,newGame,mapPath,planMove,commitMove,endTurn,startTurn,build,canBuild,recruit,maxRecruit,hire,canHire,bAct,aiAct,cur,heroAt,heroById,objAt,targetKind,allHeroes,idx,COST,teamOf,castleAt,heroInTown};
