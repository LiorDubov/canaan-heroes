/* גיבורי כנען — ממשק. המנוע ב-v2/engine.js */
{
const $=s=>document.querySelector(s);
const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const DPR=Math.min(1.5,window.devicePixelRatio||1);
const SB_URL='https://ccnyldvhnfmeopydhikq.supabase.co',SB_KEY='sb_publishable_Q4MmBRW8JxO470OXUd4aRA_p5wKgE59',TB='canaan_games';
let sb=null,poll=null,lobbyTimer=null,token=null;
let pendingJoin=null,createSize='m',createType='mix';
const mapOpts=(sz,ty,attr)=>`<select ${attr}size aria-label="גודל המפה">${Object.entries(SIZES).map(([k,v])=>`<option value="${k}" ${k===sz?'selected':''}>מפה ${v.n}</option>`).join('')}</select><select ${attr}type aria-label="סוג המפה">${Object.entries(MAPT).map(([k,v])=>`<option value="${k}" ${k===ty?'selected':''}>${v.n}</option>`).join('')}</select>`;const nameOf=u=>u&&u.startsWith('n:')?u.slice(2):(u?'אורח':'פנוי');
let ovDwell=null;
let st=null,mode=null,role=0,code=null,me=null,lobbyDocs=null,preview=null,anim=null,queued=null,seenLb=null,pumping=false,ovKind=null;
let T=36,zoomSet=false,terrKey='',terrCache=null,lastTurnMine=null,selHeroId=null,createN=2,joinPick=null,lastCenter='';
try{const z=+localStorage.getItem('hk_zoom');if(z>=28&&z<=52){T=z;zoomSet=true}}catch(e){}
const ICON={g:'<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="7" fill="#e8b923" stroke="#8a6410"/><circle cx="8" cy="8" r="3.5" fill="none" stroke="#8a6410"/></svg>',
 m:'<svg viewBox="0 0 16 16"><path d="M6 1h4v3l2 3v7a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7l2-3z" fill="#f7f3ea" stroke="#8d8576"/><path d="M4 9h8" stroke="#8d8576"/></svg>',
 h:'<svg viewBox="0 0 16 16"><path d="M3 6h10l-1 8H4z" fill="#e9a21a" stroke="#7a4f06"/><rect x="2" y="3" width="12" height="3" rx="1" fill="#b77a10"/></svg>',
 b:'<svg viewBox="0 0 16 16"><path d="M2 12 L4 7 H12 L14 12Z" fill="#c07a3a" stroke="#6b3d14"/><path d="M5 7 L6.5 3 H11.5 L13 7" fill="#d9965a" stroke="#6b3d14"/></svg>'};
const toastEl=$('#toast');let tt;function toast(m){toastEl.textContent=m;toastEl.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>toastEl.classList.remove('on'),2600)}
const humanSeat=()=>{const i=st.pl.findIndex(P=>!P.ai&&P.alive);return i<0?0:i};
const actor=()=>{if(!st)return 0;if(mode==='hot'&&st.pl[st.turn].ai)return humanSeat();if(mode==='hot'||role<0)return st.turn;if(st.pl[role]&&st.pl[role].alive)return role;return st.turn};
const myTurn=()=>!!st&&st.status==='playing'&&!st.bt&&!anim&&!BA&&(mode==='hot'?!st.pl[st.turn].ai:st.turn===role);
function viewTeam(){if(!st)return -1;if(mode==='net')return role>=0?teamOf(role):-1;if(st.pl.some(P=>P.ai))return teamOf(humanSeat());return teamOf(st.turn)}
function fogInfo(){const t=viewTeam();if(t<0||!st.fog||!st.fog[t])return null;return{seen:st.fog[t],vis:visSet(st,t),team:t}}
const canSee=(F,x,y)=>!F||!!F.vis[idx(x,y)],explored=(F,x,y)=>!F||F.seen[idx(x,y)]==='1';
const costTxt=c=>c?RES.filter(k=>c[k]).map(k=>c[k]+' '+RN[k]).join(' · '):'';
const seatLabel=p=>FAC[teamOf(p)].n+' '+( (p>>1)+1 )+' · '+townName(p);
const isV2=s=>!!(s&&s.v===2&&s.pl&&s.pl[0]&&Array.isArray(s.pl[0].heroes));
function vsText(u){const keys=Object.keys(u.vs||{});return keys.length?'חזק נגד: '+keys.map(k=>U[k].n).join(', '):''}
function selectedHero(){
 if(!st)return null;const p=actor();const P=st.pl[p];if(!P)return null;
 let h=heroById(st,selHeroId);if(!h||h.p!==p){h=P.heroes[0]||null;selHeroId=h?h.id:null}return h;
}
function hash(a,b,c=0){let h=(a*374761393+b*668265263+c*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296}

/* ---------- sounds ---------- */
let AC=null,muted=false,lastTurnKey=null;try{muted=localStorage.getItem('hk_mute')==='1'}catch(e){}
function ac(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return null}}if(AC.state==='suspended')AC.resume().catch(()=>{});return AC}
document.addEventListener('pointerdown',()=>ac(),{passive:true});
function noiseBuf(a,sec){const b=a.createBuffer(1,a.sampleRate*sec,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;return b}
function fart(){if(muted)return;const a=ac();if(!a||a.state!=='running')return;const t=a.currentTime,dur=.55+Math.random()*.35;
 const o=a.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(95+Math.random()*30,t);
 for(let i=1;i<14;i++)o.frequency.linearRampToValueAtTime(70+Math.random()*60,t+dur*i/14);
 const n=a.createBufferSource();n.buffer=noiseBuf(a,dur);const nf=a.createBiquadFilter();nf.type='lowpass';nf.frequency.value=380;const ng=a.createGain();ng.gain.value=.5;
 const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(900,t);lp.frequency.linearRampToValueAtTime(260,t+dur);lp.Q.value=6;
 const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.55,t+.03);
 for(let i=1;i<10;i++)g.gain.linearRampToValueAtTime(.25+Math.random()*.35,t+dur*i/10);g.gain.linearRampToValueAtTime(0,t+dur);
 o.connect(lp);n.connect(nf).connect(ng).connect(lp);lp.connect(g).connect(a.destination);o.start(t);n.start(t);o.stop(t+dur+.05);n.stop(t+dur+.05)}
function groan(){if(muted)return;const a=ac();if(!a||a.state!=='running')return;const t=a.currentTime,dur=1.05;
 const o=a.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(175,t);o.frequency.linearRampToValueAtTime(205,t+.18);o.frequency.exponentialRampToValueAtTime(95,t+dur);
 const vib=a.createOscillator(),vg=a.createGain();vib.frequency.value=6;vg.gain.value=5;vib.connect(vg).connect(o.frequency);
 const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.35,t+.08);g.gain.linearRampToValueAtTime(.28,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur);
 const mix=a.createGain();mix.gain.value=1;
 [[600,8],[1050,10],[2400,12]].forEach(([f,q],i)=>{const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(f,t);bp.frequency.linearRampToValueAtTime(f*.75,t+dur);bp.Q.value=q;const bg=a.createGain();bg.gain.value=[1,.6,.25][i];o.connect(bp).connect(bg).connect(mix)});
 mix.connect(g).connect(a.destination);o.start(t);vib.start(t);o.stop(t+dur+.05);vib.stop(t+dur+.05)}
function okA(){if(muted)return null;const a=ac();return a&&a.state==='running'?a:null}
function tone(a,type,f0,f1,t,dur,peak,filt){const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f0,t);if(f1)o.frequency.exponentialRampToValueAtTime(f1,t+dur);const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(peak,t+.01);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 let n=o;if(filt){const f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=filt;n=o.connect(f)}n.connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.02)}
function noise(a,t,dur,peak,type,f0,f1,q){const n=a.createBufferSource();n.buffer=noiseBuf(a,dur);const f=a.createBiquadFilter();f.type=type||'lowpass';f.frequency.setValueAtTime(f0,t);if(f1)f.frequency.linearRampToValueAtTime(f1,t+dur);f.Q.value=q||1;const g=a.createGain();g.gain.setValueAtTime(peak,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);n.connect(f).connect(g).connect(a.destination);n.start(t);n.stop(t+dur)}
function shofar(short){const a=okA();if(!a)return;const t=a.currentTime,dur=short?.7:1.7;const o=a.createOscillator();o.type='sawtooth';
 o.frequency.setValueAtTime(220,t);o.frequency.linearRampToValueAtTime(232,t+dur*.4);if(!short){o.frequency.setValueAtTime(330,t+.78);o.frequency.linearRampToValueAtTime(345,t+1.45)}
 const bp=a.createBiquadFilter();bp.type='bandpass';bp.frequency.value=850;bp.Q.value=1.3;const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=2400;
 const g=a.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34,t+.07);g.gain.linearRampToValueAtTime(.24,t+dur*.38);
 if(!short){g.gain.linearRampToValueAtTime(.04,t+.72);g.gain.linearRampToValueAtTime(.36,t+.84);g.gain.linearRampToValueAtTime(.26,t+1.45)}g.gain.linearRampToValueAtTime(0,t+dur);
 o.connect(bp).connect(lp).connect(g).connect(a.destination);o.start(t);o.stop(t+dur+.05)}
function clink(){const a=okA();if(!a)return;const t=a.currentTime;[0,.16].forEach(d=>[2093,2637,3520].forEach((f,i)=>tone(a,'sine',f,0,t+d,.9-i*.2,.12/(i+1))))}
function pour(){const a=okA();if(!a)return;const t=a.currentTime;noise(a,t,1.3,.35,'bandpass',500,1700,4);noise(a,t+.15,1,.15,'bandpass',1200,2600,8)}
function drums(){const a=okA();if(!a)return;const t=a.currentTime;[0,.26,.52,.66,.92].forEach((d,i)=>{tone(a,'sine',i===4?75:95,40,t+d,.4,.6);noise(a,t+d,.08,.25,'lowpass',900)})}
function horn(){const a=okA();if(!a)return;const t=a.currentTime+1;tone(a,'sawtooth',98,92,t,1.3,.3,650);tone(a,'sawtooth',147,140,t+.1,1.1,.15,700)}
function thud(){const a=okA();if(!a)return;noise(a,a.currentTime,.14,.4,'lowpass',500)}
function whoosh(){const a=okA();if(!a)return;noise(a,a.currentTime,.25,.18,'bandpass',800,2600,3)}
function chime(){const a=okA();if(!a)return;const t=a.currentTime;[523,659,784,1047].forEach((f,i)=>tone(a,'triangle',f,0,t+i*.08,.6,.12))}
let heVoice=null;function pickVoice(){try{const v=speechSynthesis.getVoices();heVoice=v.find(v=>/^(he|iw)/i.test(v.lang))||null}catch(e){}}
if('speechSynthesis'in window){pickVoice();try{speechSynthesis.addEventListener('voiceschanged',pickVoice)}catch(e){}}
function say(txt,pitch,delay){if(muted||!heVoice)return;setTimeout(()=>{try{const u=new SpeechSynthesisUtterance(txt);u.voice=heVoice;u.lang=heVoice.lang;u.rate=.9;u.pitch=pitch||1;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}},delay||0)}
function turnSound(){if(!st||st.status!=='playing')return;const k=st.day+':'+st.turn;if(lastTurnKey!==null&&k!==lastTurnKey)fart();lastTurnKey=k}

/* ---------- saving & sync ---------- */
let saving=false,again=false,pollN=0;
function turnAlert(){chime();if(document.hidden){document.title='⚔ התור שלך! · גיבורי כנען';try{if('Notification'in window&&Notification.permission==='granted'){const n=new Notification('גיבורי כנען',{body:'התור שלך!',tag:'canaan-turn',lang:'he',dir:'rtl'});n.onclick=()=>{window.focus();n.close()}}}catch(e){}}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)document.title='גיבורי כנען'});
function saveLocal(){if(mode==='hot')try{localStorage.setItem('hk_hot',JSON.stringify(st))}catch(e){}}
function netErr(data){
 if(!data||!data.err)return false;
 if(data.err==='auth')toast('ההתחברות פגה. היכנסו שוב');
 else if(data.err==='full')toast('המשחק מלא');
 else if(data.err==='taken')toast('המושב נתפס');
 else if(data.err==='missing')toast('לא נמצא משחק עם הקוד הזה');
 else if(data.err==='seats')toast('אי אפשר לתפוס מושב של מישהו אחר');
 else if(data.err==='rev'&&data.state){applyRemote(data.state,true);toast('המהלך לא נשמר, המצב התעדכן')}
 else toast('השמירה נכשלה');
 return true;
}
async function save(){
 if(mode==='hot'){st.rev=(st.rev||0)+1;saveLocal();flashSaved();return}
 if(mode!=='net'||!sb||!token||role<0)return;
 if(saving){again=true;return}saving=true;
 const base=st.rev||0;st.rev=base+1;let ok=false;
 try{do{again=false;st.rev=base+1;const snap=JSON.parse(JSON.stringify(st));const{data,error}=await sb.rpc('canaan_save_game',{p_token:token,p_code:code,p_state:snap});if(error)throw error;if(data&&data.err){if(data.err!=='rev')st.rev=base;netErr(data);break}ok=true}while(again)}catch(e){st.rev=base;toast('השמירה נכשלה, בודק חיבור…')}
 saving=false;if(ok)flashSaved();
}
function flashSaved(){const e=document.getElementById('saved');if(e){e.textContent='נשמר ✓';e.style.opacity=1;clearTimeout(e._t);e._t=setTimeout(()=>e.style.opacity=.55,1200)}}
function applyRemote(ns,force){if(!ns||!isV2(ns))return;if(st&&Array.isArray(ns.chat)&&JSON.stringify(ns.chat)!==JSON.stringify(st.chat||[])){st.chat=JSON.parse(JSON.stringify(ns.chat));renderChat()}if(saving&&!force)return;if(!st||ns.rev>st.rev||force){ns=JSON.parse(JSON.stringify(ns));if((anim||BA)&&!force){queued=ns;return}st=ns;onState()}}
function stopListen(){clearInterval(poll);poll=null}
function listen(){
 stopListen();
 poll=setInterval(async()=>{if(!st||saving||!token)return;if(document.hidden&&(pollN++%3))return;try{const{data,error}=await sb.rpc('canaan_open_game',{p_token:token,p_code:code});if(error||!data||!data.state)return;applyRemote(data.state)}catch(e){}},4000);
}
function onState(){
 if(mode==='net'&&role<0&&me){const r=st.pl.findIndex(p=>p.uid===me);if(r>=0)role=r}
 const mine=myTurn();if(mode==='net'&&mine&&lastTurnMine===false){toast('התור שלך!');turnAlert()}lastTurnMine=mine;
 if(!mine)preview=null;render();pump();
}

/* ---------- lobby ---------- */
function genCode(){const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let s='';for(let i=0;i<5;i++)s+=a[Math.floor(Math.random()*a.length)];return s}
function setBox(box,html){if(box._h===html)return;const keep={};['lgName','lgPin','joinCode'].forEach(id=>{const e=document.getElementById(id);if(e)keep[id]=e.value});const f=document.activeElement&&document.activeElement.id;box._h=html;box.innerHTML=html;for(const id in keep){const e=document.getElementById(id);if(e)e.value=keep[id]}if(f){const e=document.getElementById(f);if(e)e.focus()}}
function seatIds(g){const n=+g.n===4?4:2;return [g.s0,g.s1,g.s2,g.s3].slice(0,n)}
function gameLine(g){const ids=seatIds(g);return ids.map(id=>'<b>'+esc(nameOf(id))+'</b>').join(' <small>·</small> ')+' <small>· '+esc(g.id)+' · '+(g.status==='waiting'?'מחכה':'במשחק')+' · '+(ids.length===4?'2 נגד 2':'1 נגד 1')+'</small>'}
function renderNet(){
 const box=$('#netbox');
 if(!sb){setBox(box,'<p class="mute">אין חיבור לשרת כרגע. אפשר לשחק על מחשב אחד.</p>');return}
 if(!me){setBox(box,`<p>כדי לשחק ברשת מתחברים עם כינוי וקוד סודי (4 עד 8 ספרות). בכניסה הראשונה החשבון נוצר לבד, ואחר כך נכנסים עם אותם פרטים מכל מחשב.</p>
  <form id="loginForm" style="display:grid;gap:8px"><input id="lgName" placeholder="כינוי" maxlength="20" autocomplete="username" aria-label="כינוי"><input id="lgPin" placeholder="קוד סודי (ספרות)" inputmode="numeric" type="password" maxlength="8" autocomplete="current-password" aria-label="קוד סודי"><button class="gold">כניסה</button></form>
  <p class="mute" style="font-size:13px;margin-bottom:0">זה לא בנק: אל תשתמשו בסיסמה אמיתית.</p>`);return}
 const rows=lobbyDocs||[];
 const open=rows.filter(g=>g.status==='waiting'&&!seatIds(g).includes(me)&&seatIds(g).some(s=>!s));
 const mineG=rows.filter(g=>seatIds(g).includes(me));
 const li=(g,label,cls)=>`<li><span>${gameLine(g)}</span><button class="sm ${cls}" data-join="${esc(g.id)}">${label}</button></li>`;
 const seats=[];for(let i=0;i<createN;i++)seats.push(`<button class="${teamOf(i)?'phi':'isr'}" data-new="${i}">${esc(seatLabel(i))}</button>`);
 const pick=joinPick?`<div class="box" style="margin:10px 0"><p style="margin-top:0">בחרו מושב במשחק <b class="code" style="font-size:18px">${esc(joinPick.code)}</b></p><div class="row">${joinPick.free.map(i=>`<button class="${teamOf(i)?'phi':'isr'}" data-seat-join="${i}" data-code="${esc(joinPick.code)}">${esc(seatLabel(i))}</button>`).join('')}</div></div>`:'';
 setBox(box,`<p>מחובר בתור <b>${esc(nameOf(me))}</b> · <button class="sm ghost" data-logout>התנתק</button></p>
  <p>בוחרים מצב ומושב. החברים רואים את המשחק ברשימה ומצטרפים למושב פנוי, או שולחים להם לינק.</p>
  <p style="margin-bottom:6px">מצב</p>
  <div class="row"><button class="${createN===2?'gold':''}" data-players="2">1 נגד 1</button><button class="${createN===4?'gold':''}" data-players="4">2 נגד 2</button></div>
  <p style="margin:10px 0 6px">מפה</p><div class="row">${mapOpts(createSize,createType,'data-opt=')}</div>
  <p style="margin:10px 0 6px">מושב</p><div class="row">${seats.join('')}</div>
  ${pick}
  ${lobbyDocs===null?'<p class="mute">טוען משחקים…</p>':''}
  ${open.length?'<h3 style="margin-top:16px">משחקים פתוחים</h3><ul class="games">'+open.slice(0,8).map(g=>li(g,'הצטרף','gold')).join('')+'</ul>':''}
  ${mineG.length?'<h3 style="margin-top:16px">המשחקים שלי</h3><ul class="games">'+mineG.slice(0,8).map(g=>li(g,'המשך','')).join('')+'</ul>':''}
  <form class="row" id="joinForm" style="margin-top:14px"><input id="joinCode" placeholder="קוד משחק" maxlength="5" style="flex:1;direction:ltr;text-transform:uppercase" aria-label="קוד משחק"><button>הצטרף</button></form>`);
}
$('#netbox').addEventListener('click',e=>{
 if(e.target.closest('[data-logout]')){me=null;token=null;joinPick=null;try{localStorage.removeItem('hk_user');localStorage.removeItem('hk_token')}catch(x){}renderNet();return}
 const players=e.target.closest('[data-players]');if(players){createN=+players.dataset.players;renderNet();return}
 const n=e.target.closest('[data-new]');if(n){create(+n.dataset.new,createN);return}
 const sj=e.target.closest('[data-seat-join]');if(sj){join(sj.dataset.code,+sj.dataset.seatJoin);return}
 const j=e.target.closest('[data-join]');if(j)join(j.dataset.join);
});
$('#netbox').addEventListener('change',e=>{const o=e.target.getAttribute('data-opt');if(o==='size')createSize=e.target.value;if(o==='type')createType=e.target.value});
$('#netbox').addEventListener('submit',async e=>{e.preventDefault();if(e.target.id==='loginForm'){await login($('#lgName').value,$('#lgPin').value);return}const v=$('#joinCode').value;if(v)join(v)});
async function create(seat,n){
 if(!me||!token)return toast('צריך להתחבר קודם');
 n=n===4?4:2;if(seat<0||seat>=n)return;
 try{code=genCode();const s=newGame(Math.floor(Math.random()*2**31),n,{size:createSize,type:createType});
  const{data,error}=await sb.rpc('canaan_create_game',{p_token:token,p_code:code,p_state:s,p_seat:seat});
  if(error)throw error;if(netErr(data)||!data.state){code=null;return}
  st=data.state;mode='net';role=data.seat;seenLb=null;selHeroId=null;joinPick=null;
  try{history.replaceState(null,'','#'+code)}catch(e){}enterGame();listen()}catch(e){toast('לא הצלחתי לפתוח משחק');leave()}
}
async function join(c,seat){
 if(!me||!token){pendingJoin=String(c).toUpperCase();renderNet();return toast('צריך להתחבר קודם')}
 c=String(c).toUpperCase().trim();if(!/^[A-Z0-9]{5}$/.test(c))return toast('קוד לא תקין');
 try{const{data,error}=await sb.rpc('canaan_join_game',{p_token:token,p_code:c,p_seat:seat==null?null:seat});
  if(error)throw error;
  if(data&&data.err==='pick'){joinPick={code:c,free:data.free||[]};renderNet();toast('בחרו מושב פנוי');return}
  if(netErr(data)||!data.state||!isV2(data.state))return;
  code=c;st=data.state;mode='net';role=data.seat;seenLb=st.lb&&st.lb.id;selHeroId=null;joinPick=null;
  try{history.replaceState(null,'','#'+c)}catch(e){}enterGame();listen()}catch(e){toast('ההצטרפות נכשלה')}
}
function enterGame(){const sb0=st.bt||st.lastB;fxSeen={id:sb0?sb0.id:null,n:sb0?sb0.fxn:0};BA=null;{const c=st.chat||[];chatSeen=c.length?c[c.length-1].t:1;$('#chat')._k=null}lastTurnKey=st.day+':'+st.turn;lastCenter='';$('#lobby').hidden=true;$('#game').hidden=false;ovKind=null;preview=null;lastTurnMine=myTurn();render();pump()}
function leave(){stopListen();try{history.replaceState(null,'',location.pathname)}catch(e){}st=null;mode=null;joinPick=null;$('#game').hidden=true;$('#bov').hidden=true;$('#ov').hidden=true;$('#lobby').hidden=false;checkHot();renderNet()}
$('#lobbyBtn').onclick=leave;
const muteLbl=()=>$('#muteBtn').textContent=muted?'קול: כבוי':'קול: פועל';muteLbl();
$('#muteBtn').onclick=()=>{muted=!muted;try{localStorage.setItem('hk_mute',muted?'1':'0')}catch(e){}muteLbl();if(muted){try{speechSynthesis.cancel()}catch(e){}}else{ac();setTimeout(fart,50)}};
function checkHot(){let h=null;try{h=localStorage.getItem('hk_hot')}catch(e){}$('#hotResume').hidden=!h}
function startHot(n){st=newGame(Math.floor(Math.random()*2**31),n,{size:$('#hotSize').value,type:$('#hotType').value});st.status='playing';for(let p=1;p<n;p++){const c=document.getElementById('cpu'+p);if(c&&c.checked)st.pl[p].ai=1}mode='hot';role=0;seenLb=null;selHeroId=null;saveLocal();enterGame()}
$('#hot2').onclick=()=>startHot(2);
$('#hot4').onclick=()=>startHot(4);
$('#hotResume').onclick=()=>{try{st=JSON.parse(localStorage.getItem('hk_hot'));if(!isV2(st))throw 0;mode='hot';role=0;seenLb=st.lb&&st.lb.id;selHeroId=null;enterGame()}catch(e){toast('לא נמצא משחק שמור מהגרסה החדשה')}};
checkHot();
function setZoom(d){zoomSet=true;T=Math.max(28,Math.min(52,T+d));try{localStorage.setItem('hk_zoom',String(T))}catch(e){}terrKey='';if(st){drawMap();centerSelected()}}
$('#zoomIn').onclick=()=>setZoom(4);
$('#zoomOut').onclick=()=>setZoom(-4);

/* ---------- rendering ---------- */
function render(){if(!st)return;useGame(st);turnSound();syncFx();renderTop();renderSide();drawMap();maybeCenter();renderBattle();renderOv();renderChat()}
function renderTop(){
 const p=actor(),P=st.pl[p],inc=income(st,p);
 $('#res').innerHTML=RES.map(k=>`<span class="chip" title="${RN[k]}">${ICON[k]}${P[k]}<small style="color:#d9c9a5">+${inc[k]}</small></span>`).join('')+`<span class="chip">יום ${(st.day-1)%7+1} · שבוע ${Math.floor((st.day-1)/7)+1}</span>`;
 let t;
 if(st.status==='waiting'){const open=st.pl.map((Q,i)=>Q.uid?'':seatLabel(i)).filter(Boolean).join(' · ');t='מחכים: '+esc(open)+' · קוד <span class="code" style="font-size:18px">'+esc(code||'')+'</span> <button class="sm gold" id="copyInv">העתק לינק לחבר</button>'}
 else if(st.status==='over')t='המשחק נגמר';
 else if(role<0)t='צופים · התור של '+esc(seatLabel(st.turn));
 else if(mode==='hot')t='תור: <span style="color:'+FAC[teamOf(st.turn)].col+';background:#f6ead2;border-radius:6px;padding:0 6px">'+esc(seatLabel(st.turn))+(st.pl[st.turn].ai?' · מחשב':'')+'</span>'+(st.pl[st.turn].ai?' <small style="color:#d9c9a5">המחשב משחק…</small>':'');
 else t=st.turn===role?'התור שלך':'התור של '+esc(seatLabel(st.turn))+'…';
 if(mode==='net'&&'Notification'in window&&Notification.permission==='default')t+=' <button class="sm gold" id="notifBtn">🔔 הודיעו לי כשתורי</button>';
 $('#turn').innerHTML=t;if($('#notifBtn'))$('#notifBtn').onclick=()=>{try{Notification.requestPermission().then(p=>{toast(p==='granted'?'נשלח התראה כשיגיע תורך':'ההתראות חסומות בדפדפן');renderTop()})}catch(e){}};if($('#copyInv'))$('#copyInv').onclick=()=>{const url=location.origin+location.pathname+'#'+code;navigator.clipboard.writeText(url).then(()=>toast('הלינק הועתק, שלח לחבר בוואטסאפ'),()=>toast(url))};
}
function crest(col){return`<svg class="crest" viewBox="0 0 46 52"><path d="M3 3 H43 V24 C43 38 32 46 23 50 C14 46 3 38 3 24Z" fill="${col}" stroke="#2a1d10" stroke-width="2"/><path d="M12 14 H34 M23 8 V40" stroke="#f7efdc" stroke-width="4" opacity=".85"/></svg>`}
function renderSide(){
 const p=actor(),P=st.pl[p],F=FAC[teamOf(p)],can=myTurn(),h=selectedHero();
 const heroes=P.heroes.length?P.heroes.map(x=>`<button type="button" class="herorow${h&&x.id===h.id?' on':''}" data-hero="${x.id}"><span><b>${esc(x.nm)}</b> <small>רמה ${x.lvl}</small></span><span>צעדים ${x.mp}/${hMP(x)}</span></button>`).join(''):'<p class="mute" style="margin:0">אין גיבור. בתחילת התור יגיע אחד, או ששוכרים בפונדק.</p>';
 const arts=h&&h.arts&&h.arts.length?h.arts.map(a=>`<span class="art" title="${esc(artTxt(a))}">${ARTICON(a)} ${esc(ART[a].n)}</span>`).join(''):'';
 const FG=fogInfo();
 const sks=h&&h.sk?Object.entries(h.sk).filter(([k,v])=>v>0).map(([k,v])=>`<span class="art" title="${esc(SK[k].d)} לכל רמה">${esc(SK[k].n)} ${'I'.repeat(v)}</span>`).join(''):'';
 const onO=h&&objAt(st,h.x,h.y),dwB=can&&onO&&onO.k==='dwell'?`<button class="sm gold" id="dwellBtn" style="margin-top:8px">גיוס ב${esc(DWELLN[onO.u])} (${onO.av})</button>`:'';
 const pkB=can&&h&&h.picks&&h.picks.length?`<button class="sm gold pulse" id="pickBtn" style="margin-top:8px">בחר מיומנות חדשה</button>`:'';
 const army=h&&h.army.length?h.army.map(a=>`<div class="unit">${esc(U[a.u].n)}<b>${a.n}</b></div>`).join(''):'<p class="mute" style="margin:0">אין צבא</p>';
 const pv=preview&&h?`<p style="margin:8px 0 0">${preview.path[preview.path.length-1].c<=h.mp?'לחץ שוב כדי לזוז':'רחוק מדי להיום, תגיע חלקית'} · עלות ${preview.path[preview.path.length-1].c} מתוך ${h.mp}</p><div class="ptip">${mapTip(preview.x,preview.y)}</div>`:'';
 const others=st.pl.map((Q,q)=>{if(q===p)return'';const hidden=FG&&teamOf(q)!==FG.team;const hs=hidden?(Q.heroes.length?Q.heroes.length+' גיבורים · הצבא מוסתר בערפל':''):Q.heroes.map(x=>esc(x.nm)+' · ר'+x.lvl+' · '+x.army.reduce((t,a)=>t+a.n,0)+' חיילים').join('<br>')||'בלי גיבור';
  return `<div style="margin-top:6px"><small style="color:${FAC[teamOf(q)].col}">${esc(seatLabel(q))}</small> ${mode==='net'?'<b>'+esc(nameOf(Q.uid))+'</b>':Q.ai?'<b>מחשב</b>':''}<br><small>${hs}${Q.alive?'':' · הובס'}</small></div>`}).join('');
 $('#side').innerHTML=`<div class="box" style="--c:${F.col}">
  <div class="hcard">${crest(F.col)}<div><h3 style="margin:0">${esc(h?h.nm:townName(p))}</h3><small>${esc(seatLabel(p))}${h?' · רמה '+h.lvl:''}</small></div></div>
  ${h?`<p style="margin:10px 0 0">התקפה <b>${hAtk(h)}</b> · הגנה <b>${hDef(h)}</b></p>${arts?`<div class="arts">${arts}</div>`:''}${sks?`<div class="arts">${sks}</div>`:''}${pkB}${dwB}
  <small>צעדים ${h.mp}/${hMP(h)}</small><div class="meter"><i style="width:${Math.max(0,Math.min(100,h.mp/hMP(h)*100))}%"></i></div>
  <small>מאנה ${h.mana}/${hMana(h)}</small><div class="meter" style="--c:#7a5bc4"><i style="width:${Math.min(100,h.mana/hMana(h)*100)}%"></i></div>
  <small>ניסיון ${h.xp}/${need(h.lvl)}</small><div class="meter" style="--c:var(--gold)"><i style="width:${Math.min(100,h.xp/need(h.lvl)*100)}%"></i></div>`:'<p class="mute">אין גיבור נבחר</p>'}
  ${pv}
  <h3 style="margin-top:12px">הגיבורים שלי</h3><div class="herolist">${heroes}</div></div>
  <div class="box"><h3>צבא</h3><div class="army">${army}</div></div>
  <div class="btns"><button id="castleBtn" class="ghost">ל${esc(townName(p))}</button><button id="endBtn" class="gold ${can&&P.heroes.length&&P.heroes.every(x=>x.mp<4)?'pulse':''}" ${can?'':'disabled'}>סיים תור</button></div>
  <div class="box"><h3>האחרים</h3>${others||'<p class="mute" style="margin:0">—</p>'}</div>
  <div class="box"><h3>יומן</h3><ul class="log">${st.log.slice().reverse().map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div>`;
 $('#side').querySelectorAll('[data-hero]').forEach(b=>b.onclick=()=>{selHeroId=+b.dataset.hero;preview=null;renderSide();drawMap();centerSelected()});
 $('#castleBtn').onclick=()=>{(townView='hall',ovKind='castle');renderOv()};
 if($('#dwellBtn'))$('#dwellBtn').onclick=()=>{ovKind='dwell';ovDwell=onO.id;renderOv()};
 if($('#pickBtn'))$('#pickBtn').onclick=()=>{ovKind='skill';renderOv()};
 $('#drawerEnd').disabled=!can;
 $('#endBtn').onclick=()=>{if(!myTurn())return;preview=null;if(endTurn(st)){toast(mode==='hot'?'תור '+seatLabel(st.turn):'התור עבר');save();lastTurnMine=myTurn();render();pump()}};
}

/* map drawing */
function paintTerrain(){
 const c=document.createElement('canvas');c.width=Math.round(W*T*DPR);c.height=Math.round(H*T*DPR);const x=c.getContext('2d');x.scale(DPR,DPR);
 const base={g:'#9fae5a',s:'#ddc48e',f:'#8aa24e',h:'#c2a66c',w:'#3f86ad',m:'#a8a296',r:'#a8b060'};
 for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){const k=st.t[idx(tx,ty)],px=tx*T,py=ty*T;x.fillStyle=base[k];x.fillRect(px,py,T,T);
  if(k==='g'||k==='s'){x.fillStyle=k==='g'?'rgba(55,80,20,.28)':'rgba(140,100,40,.25)';for(let i=0;i<5;i++)x.fillRect(px+hash(tx,ty,i)*T,py+hash(tx,ty,i+9)*T,2,2)}
  if(k==='w'){x.strokeStyle='rgba(255,255,255,.4)';x.lineWidth=1.3;for(let i=0;i<2;i++){const yy=py+T*(.35+i*.33),xx=px+T*(.15+hash(tx,ty,i)*.3);x.beginPath();x.moveTo(xx,yy);x.quadraticCurveTo(xx+T*.12,yy-T*.08,xx+T*.24,yy);x.quadraticCurveTo(xx+T*.36,yy+T*.08,xx+T*.48,yy);x.stroke()}}
  if(k==='f')for(let i=0;i<3;i++){const cx=px+T*(.22+i*.28+(hash(tx,ty,i)-.5)*.1),by=py+T*(.78-(i%2)*.18);x.fillStyle='#5a3d22';x.fillRect(cx-1.5,by-T*.1,3,T*.12);x.fillStyle=i%2?'#3d5a26':'#4d6e30';x.beginPath();x.moveTo(cx,by-T*.48);x.lineTo(cx+T*.15,by-T*.08);x.lineTo(cx-T*.15,by-T*.08);x.fill()}
  if(k==='h'){x.fillStyle='#a08450';for(let i=0;i<2;i++){const cx=px+T*(.32+i*.36),cy=py+T*(.62+i*.1);x.beginPath();x.ellipse(cx,cy,T*.22,T*.16,0,Math.PI,0);x.fill()}}
  if(k==='r'){x.fillStyle='#d4ba86';x.fillRect(px,py+T*.22,T,T*.56);x.fillStyle='#c4a873';for(let i=0;i<4;i++)x.fillRect(px+hash(tx,ty,i)*T*.85,py+T*(.3+hash(tx,ty,i+5)*.4),T*.12,T*.08);x.fillStyle='rgba(90,60,30,.18)';x.fillRect(px,py+T*.22,T,1.5);x.fillRect(px,py+T*.76,T,1.5)}
  if(k==='m'){x.fillStyle='#7d776d';x.beginPath();x.moveTo(px+T*.08,py+T*.9);x.lineTo(px+T*.5,py+T*.12);x.lineTo(px+T*.92,py+T*.9);x.fill();x.fillStyle='#bdb7ab';x.beginPath();x.moveTo(px+T*.5,py+T*.12);x.lineTo(px+T*.92,py+T*.9);x.lineTo(px+T*.6,py+T*.9);x.fill();x.fillStyle='#f1eee6';x.beginPath();x.moveTo(px+T*.5,py+T*.12);x.lineTo(px+T*.62,py+T*.34);x.lineTo(px+T*.4,py+T*.32);x.fill()}
 }
 x.strokeStyle='rgba(0,0,0,.07)';x.lineWidth=1;for(let i=0;i<=W;i++){x.beginPath();x.moveTo(i*T,0);x.lineTo(i*T,H*T);x.stroke()}for(let i=0;i<=H;i++){x.beginPath();x.moveTo(0,i*T);x.lineTo(W*T,i*T);x.stroke()}
 return c;
}
function shadow(x,px,py,r){x.fillStyle='rgba(0,0,0,.22)';x.beginPath();x.ellipse(px+T/2,py+T*.86,T*r,T*.1,0,0,7);x.fill()}
function flag(x,px,py,col,s=1){x.fillStyle='#3a2814';x.fillRect(px,py,2,T*.42*s);x.fillStyle=col;x.beginPath();x.moveTo(px+2,py);x.lineTo(px+2+T*.28*s,py+T*.08*s);x.lineTo(px+2,py+T*.17*s);x.fill()}
function drawCastle(x,p){const[tx,ty]=CAST[p],px=tx*T,py=ty*T,col=FAC[teamOf(p)].col;shadow(x,px,py,.48);
 x.fillStyle='#d6c294';x.strokeStyle='#5a4426';x.lineWidth=1.2;x.fillRect(px+T*.12,py+T*.38,T*.76,T*.48);x.strokeRect(px+T*.12,py+T*.38,T*.76,T*.48);
 for(const cx of[.12,.68]){x.fillRect(px+T*cx,py+T*.18,T*.2,T*.68);x.strokeRect(px+T*cx,py+T*.18,T*.2,T*.68)}
 x.fillStyle='#5a4426';for(let i=0;i<4;i++)x.fillRect(px+T*(.33+i*.1),py+T*.32,T*.05,T*.06);
 x.fillStyle='#3a2814';x.beginPath();x.moveTo(px+T*.42,py+T*.86);x.lineTo(px+T*.42,py+T*.64);x.arc(px+T*.5,py+T*.64,T*.08,Math.PI,0);x.lineTo(px+T*.58,py+T*.86);x.fill();
 flag(x,px+T*.48,py-T*.08,col,1.1);if(!st.pl[p].alive){x.fillStyle='rgba(20,12,8,.45)';x.fillRect(px,py,T,T)}}
function drawHero(x,px,py,col){shadow(x,px,py,.32);const c='#c99a5b';x.fillStyle=c;
 [.3,.4,.58,.68].forEach(l=>x.fillRect(px+T*l,py+T*.62,T*.05,T*.24));
 x.beginPath();x.ellipse(px+T*.5,py+T*.6,T*.25,T*.1,0,0,7);x.fill();
 x.beginPath();x.ellipse(px+T*.46,py+T*.5,T*.11,T*.09,0,0,7);x.fill();
 x.lineWidth=T*.07;x.strokeStyle=c;x.lineCap='round';x.beginPath();x.moveTo(px+T*.72,py+T*.58);x.quadraticCurveTo(px+T*.82,py+T*.42,px+T*.8,py+T*.3);x.stroke();
 x.beginPath();x.ellipse(px+T*.85,py+T*.29,T*.07,T*.045,0,0,7);x.fill();x.lineCap='butt';
 x.fillStyle=col;x.fillRect(px+T*.36,py+T*.46,T*.2,T*.07);
 x.fillStyle=col;x.strokeStyle='#f7efdc';x.lineWidth=1.5;x.beginPath();x.arc(px+T*.46,py+T*.33,T*.1,0,7);x.fill();x.stroke();
 x.fillStyle='#e9c79a';x.beginPath();x.arc(px+T*.46,py+T*.17,T*.065,0,7);x.fill();flag(x,px+T*.26,py+T*.0,col,.9)}
const DWELLN={m1:'מאורת זאבים',m2:'מחנה שודדים',m3:'מערת דובים',m4:'גוב אריות'};
const ARTSVG={sling:'<path d="M3 3 Q8 12 13 3" fill="none" stroke="#7a5230" stroke-width="1.6"/><circle cx="8" cy="11" r="2.6" fill="#9a958a"/>',
 shield:'<circle cx="8" cy="8" r="6.3" fill="#c99a4e" stroke="#6b4a1e"/><circle cx="8" cy="8" r="2" fill="#e8c27a"/>',
 boots:'<path d="M4 3 h4 v7 l5 2 v2 H4z" fill="#a8743f" stroke="#5a3d22"/>',
 horn:'<path d="M2 12 Q8 13 12 5 L14 3 L13 7 Q9 15 2 14z" fill="#e2c99a" stroke="#8a6a3a"/>'};
const ARTICON=a=>`<svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">${ARTSVG[a]||''}</svg>`;
const artImg={};function artImage(a){if(!artImg[a]){const i=new Image();i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16">${ARTSVG[a]}</svg>`);i.onload=()=>{if(st)drawMap()};artImg[a]=i}return artImg[a]}
function drawObj(x,o){const px=o.x*T,py=o.y*T,h=selectedHero();
 if(o.k==='art'){const g=x.createRadialGradient(px+T/2,py+T*.55,0,px+T/2,py+T*.55,T*.45);g.addColorStop(0,'rgba(255,232,140,.95)');g.addColorStop(1,'rgba(255,232,140,0)');x.fillStyle=g;x.fillRect(px,py,T,T);
  x.fillStyle='#6b4a1e';x.fillRect(px+T*.22,py+T*.72,T*.56,T*.14);const im=artImage(o.a);if(im.complete&&im.naturalWidth)x.drawImage(im,px+T*.2,py+T*.14,T*.6,T*.6)}
 if(o.k==='mine'){shadow(x,px,py,.4);x.fillStyle='#7b5a37';x.beginPath();x.ellipse(px+T*.5,py+T*.8,T*.4,T*.42,0,Math.PI,0);x.fill();x.fillStyle='#2a1c10';x.beginPath();x.ellipse(px+T*.5,py+T*.8,T*.13,T*.18,0,Math.PI,0);x.fill();
  x.fillStyle={g:'#f0c330',m:'#f7f3ea',h:'#e9a21a',b:'#c07a3a'}[o.r];x.beginPath();x.arc(px+T*.5,py+T*.36,T*.1,0,7);x.fill();x.strokeStyle='#2a1c10';x.lineWidth=1;x.stroke();if(o.o>=0)flag(x,px+T*.74,py+T*.18,FAC[teamOf(o.o)].col,.8)}
 if(o.k==='pile'){shadow(x,px,py,.28);if(o.r==='g'||o.r==='c'){if(o.r==='c'){x.fillStyle='#7a4b22';x.fillRect(px+T*.24,py+T*.46,T*.52,T*.34);x.fillStyle='#e8b923';x.fillRect(px+T*.24,py+T*.56,T*.52,T*.06);x.fillRect(px+T*.46,py+T*.46,T*.08,T*.34)}else for(let i=0;i<3;i++){x.fillStyle='#e8b923';x.strokeStyle='#8a6410';x.beginPath();x.ellipse(px+T*(.36+i*.14),py+T*(.72-(i%2)*.1),T*.11,T*.07,0,0,7);x.fill();x.stroke()}}
  if(o.r==='m'){x.fillStyle='#f7f3ea';x.strokeStyle='#8d8576';x.lineWidth=1;x.beginPath();x.moveTo(px+T*.42,py+T*.3);x.lineTo(px+T*.58,py+T*.3);x.lineTo(px+T*.58,py+T*.4);x.quadraticCurveTo(px+T*.74,py+T*.55,px+T*.64,py+T*.82);x.lineTo(px+T*.36,py+T*.82);x.quadraticCurveTo(px+T*.26,py+T*.55,px+T*.42,py+T*.4);x.closePath();x.fill();x.stroke()}
  if(o.r==='h'){x.fillStyle='#e9a21a';x.strokeStyle='#7a4f06';x.lineWidth=1;x.beginPath();x.ellipse(px+T*.5,py+T*.62,T*.2,T*.2,0,0,7);x.fill();x.stroke();x.fillStyle='#b77a10';x.fillRect(px+T*.34,py+T*.36,T*.32,T*.08);x.fillStyle='#ffd25a';x.beginPath();x.arc(px+T*.44,py+T*.58,T*.05,0,7);x.fill()}
  if(o.r==='b')for(let i=0;i<3;i++){x.fillStyle=i===1?'#d9965a':'#c07a3a';x.strokeStyle='#6b3d14';x.lineWidth=1;const bx=px+T*(.2+i*.2),by=py+T*(.62-(i===1?.14:0));x.beginPath();x.moveTo(bx,by+T*.18);x.lineTo(bx+T*.04,by);x.lineTo(bx+T*.2,by);x.lineTo(bx+T*.24,by+T*.18);x.closePath();x.fill();x.stroke()}}
 if(o.k==='oasis'){x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.ellipse(px+T*.5,py+T*.78,T*.4,T*.12,0,0,7);x.fill();x.fillStyle='#3f86ad';x.beginPath();x.ellipse(px+T*.42,py+T*.72,T*.3,T*.12,0,0,7);x.fill();x.fillStyle='rgba(255,255,255,.5)';x.fillRect(px+T*.3,py+T*.7,T*.14,2);
  x.strokeStyle='#6b4a2a';x.lineWidth=T*.06;x.beginPath();x.moveTo(px+T*.66,py+T*.76);x.quadraticCurveTo(px+T*.72,py+T*.45,px+T*.62,py+T*.24);x.stroke();x.fillStyle='#3d6e2a';for(let i=0;i<5;i++){const a=-Math.PI*.95+i*Math.PI*.45;x.beginPath();x.ellipse(px+T*.62+Math.cos(a)*T*.14,py+T*.24+Math.sin(a)*T*.07,T*.16,T*.05,a,0,7);x.fill()}}
 if(o.k==='tower'){shadow(x,px,py,.3);const g=x.createLinearGradient(px+T*.32,0,px+T*.68,0);g.addColorStop(0,'#d8c494');g.addColorStop(1,'#8a744a');x.fillStyle=g;x.fillRect(px+T*.34,py+T*.2,T*.32,T*.66);x.fillStyle='#bba676';for(let i=0;i<3;i++)x.fillRect(px+T*(.32+i*.13),py+T*.1,T*.1,T*.12);x.fillStyle='#2a1c10';x.fillRect(px+T*.45,py+T*.36,T*.1,T*.14);
  const F=fogInfo();if(F&&(o.vt||[]).includes(F.team))flag(x,px+T*.5,py-T*.1,FAC[F.team].col,.8)}
 if(o.k==='market'){shadow(x,px,py,.4);x.fillStyle='#8a5a2b';x.fillRect(px+T*.18,py+T*.45,T*.64,T*.38);for(let i=0;i<4;i++){x.fillStyle=i%2?'#f2e6c8':'#c0392b';x.beginPath();x.moveTo(px+T*(.12+i*.19),py+T*.45);x.lineTo(px+T*(.31+i*.19),py+T*.45);x.lineTo(px+T*(.26+i*.19),py+T*.28);x.lineTo(px+T*(.17+i*.19),py+T*.28);x.fill()}
  x.fillStyle='#e8b923';x.beginPath();x.arc(px+T*.36,py+T*.62,T*.07,0,7);x.fill();x.fillStyle='#c07a3a';x.fillRect(px+T*.52,py+T*.56,T*.14,T*.12);if(o.o>=0)flag(x,px+T*.78,py+T*.05,FAC[teamOf(o.o)].col,.8)}
 if(o.k==='dwell'){shadow(x,px,py,.42);x.fillStyle='#8f7350';x.beginPath();x.ellipse(px+T*.42,py+T*.84,T*.36,T*.42,0,Math.PI,0);x.fill();x.fillStyle='#2a1c10';x.beginPath();x.ellipse(px+T*.42,py+T*.84,T*.12,T*.18,0,Math.PI,0);x.fill();
  drawUnit(x,px+T*.76,py+T*.86,T*.5,o.u,'#777',{flip:true});if(o.av>0){const l=String(o.av);x.font=`700 ${Math.max(9,T*.24)}px Heebo,sans-serif`;x.textAlign='center';const tw=x.measureText(l).width+6;x.fillStyle='#2e8b3a';x.fillRect(px+T*.08,py+T*.04,tw,T*.26);x.fillStyle='#fff';x.fillText(l,px+T*.08+tw/2,py+T*.24)}}
 if(o.k==='shrine'){const used=h&&h.vis.includes(o.id);shadow(x,px,py,.34);x.globalAlpha=used?.5:1;
  if(o.r==='atk'){x.fillStyle='#b9ad93';x.fillRect(px+T*.26,py+T*.5,T*.48,T*.32);x.fillStyle='#e8742a';x.beginPath();x.moveTo(px+T*.5,py+T*.14);x.quadraticCurveTo(px+T*.7,py+T*.4,px+T*.5,py+T*.5);x.quadraticCurveTo(px+T*.3,py+T*.4,px+T*.5,py+T*.14);x.fill()}
  else{x.fillStyle='#9d978b';x.fillRect(px+T*.32,py+T*.22,T*.36,T*.62);x.fillStyle='#6f6a62';for(let i=0;i<3;i++)x.fillRect(px+T*(.32+i*.13),py+T*.14,T*.08,T*.1);x.fillStyle='#3a2814';x.fillRect(px+T*.45,py+T*.62,T*.1,T*.22)}x.globalAlpha=1}
 if(o.k==='monster'){drawUnit(x,px+T*.5,py+T*.8,T*.86,o.u,'#777',{flip:true});
  const lbl=String(o.n);x.font=`700 ${Math.max(10,T*.3)}px Heebo,sans-serif`;x.textAlign='center';const tw=x.measureText(lbl).width+8;x.fillStyle='rgba(30,20,10,.82)';x.fillRect(px+T/2-tw/2,py+T*.74,tw,T*.28);x.fillStyle='#fff';x.fillText(lbl,px+T/2,py+T*.96)}
}
function drawMap(){
 const cv=$('#map'),wrap=$('#mapwrap');
 if(!zoomSet)T=Math.max(28,Math.min(52,Math.floor((wrap.clientWidth-16)/W)||36));
 T=Math.max(28,Math.min(52,T|0));
 const w=W*T,h=H*T;
 if(cv.width!==Math.round(w*DPR)||cv.height!==Math.round(h*DPR)){cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);cv.style.width=w+'px';cv.style.height=h+'px'}
 const x=cv.getContext('2d');x.setTransform(DPR,0,0,DPR,0,0);const key=st.t+'|'+T;if(key!==terrKey){terrCache=paintTerrain();terrKey=key}x.drawImage(terrCache,0,0,w,h);
 const F=fogInfo();
 st.objs.forEach(o=>{if(explored(F,o.x,o.y))drawObj(x,o)});
 for(let q=0;q<st.n;q++)if(explored(F,CAST[q][0],CAST[q][1]))drawCastle(x,q);
 const sel=selectedHero();
 for(const hh of allHeroes(st)){let hx=hh.x,hy=hh.y;if(anim&&anim.id===hh.id){hx=anim.x;hy=anim.y}
  if(F&&teamOf(hh.p)!==F.team&&!canSee(F,Math.round(hx),Math.round(hy)))continue;
  if(sel&&hh.id===sel.id){x.strokeStyle='#ffe37a';x.lineWidth=2;x.strokeRect(hx*T+1,hy*T+1,T-2,T-2)}
  drawHero(x,hx*T,hy*T,FAC[teamOf(hh.p)].col)}
 if(F)for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){const i=idx(tx,ty);if(F.seen[i]!=='1'){x.fillStyle='#16110a';x.fillRect(tx*T,ty*T,T+.5,T+.5)}else if(!F.vis[i]){x.fillStyle='rgba(22,17,10,.42)';x.fillRect(tx*T,ty*T,T+.5,T+.5)}}
 if(preview){const ph=heroById(st,preview.id),mp=ph?ph.mp:0;preview.path.forEach((s,i)=>{const ok=s.c<=mp,last=i===preview.path.length-1;x.fillStyle=ok?'#2e8b3a':'#c0392b';x.strokeStyle='#fff';x.lineWidth=1.5;x.beginPath();x.arc(s.x*T+T/2,s.y*T+T/2,last?T*.18:T*.1,0,7);x.fill();x.stroke()})}
}
function centerSelected(){const h=selectedHero();if(!h)return;const wrap=$('#mapwrap');wrap.scrollTo({left:Math.max(0,h.x*T+T/2-wrap.clientWidth/2),top:Math.max(0,h.y*T+T/2-wrap.clientHeight/2)})}
function maybeCenter(){const h=selectedHero();const ck=st.day+':'+st.turn+':'+(h?h.id:'')+':'+(mode||'');if(ck===lastCenter)return;if(!(mode==='hot'||myTurn()||st.status==='waiting')){lastCenter=ck;return}lastCenter=ck;requestAnimationFrame(centerSelected)}
$('#map').addEventListener('click',e=>{
 if(!st||st.status==='over')return;const r=e.currentTarget.getBoundingClientRect(),tx=Math.floor((e.clientX-r.left)/T),ty=Math.floor((e.clientY-r.top)/T);
 if(!inb(tx,ty))return;const p=actor(),mine=st.pl[p]&&st.pl[p].heroes.find(h=>h.x===tx&&h.y===ty);
 if(mine){const was=selHeroId===mine.id;selHeroId=mine.id;preview=null;if(was&&myTurn()&&mine.x===CAST[p][0]&&mine.y===CAST[p][1]){(townView='hall',ovKind='castle');renderOv();return}renderSide();drawMap();return}
 if(!myTurn()){if(st.status==='playing'&&mode==='net')toast('לא התור שלך');return}
 const h=selectedHero();if(!h)return toast('אין גיבור לזוז');
 const kind=targetKind(st,h,tx,ty);if(kind==='ally'){preview=null;render();return toast('שם עומד בעל ברית')}if(kind==='friend'){preview=null;render();return toast('שם עומד גיבור שלך')}
 if(preview&&preview.x===tx&&preview.y===ty&&preview.id===h.id)return go();
 const path=mapPath(st,h,tx,ty);if(!path){preview=null;render();return toast('אי אפשר להגיע לשם')}
 preview={x:tx,y:ty,id:h.id,path};renderSide();drawMap();
});
/* ---------- chat (online games only; the server owns st.chat) ---------- */
let chatSeen=0;
function renderChat(){const box=$('#chat');if(!st||mode!=='net'){box.hidden=true;return}box.hidden=false;const c=st.chat||[];const key=c.length+':'+(c.length?c[c.length-1].t:0);if(box._k===key)return;box._k=key;
 const log=$('#chatLog');log.innerHTML=c.length?c.map(m=>`<li><b style="color:${FAC[teamOf(m.p|0)].col}">${esc(nameOf(m.u))}:</b> ${esc(m.m)}</li>`).join(''):'<li class="mute">עוד אין הודעות. כתבו משהו ליריב.</li>';log.scrollTop=log.scrollHeight;
 const last=c[c.length-1];if(last&&last.t>chatSeen){if(chatSeen&&last.u!==me)toast('💬 '+nameOf(last.u)+': '+last.m);chatSeen=last.t}}
$('#chatForm').addEventListener('submit',async e=>{e.preventDefault();const i=$('#chatIn'),m=i.value.trim();if(!m||mode!=='net'||!sb||!token)return;i.value='';
 try{const{data,error}=await sb.rpc('canaan_chat',{p_token:token,p_code:code,p_msg:m});if(error)throw error;if(data&&Array.isArray(data.chat)){st.chat=data.chat;chatSeen=Date.now();renderChat()}else{netErr(data);i.value=m}}catch(x){toast('ההודעה לא נשלחה');i.value=m}});
/* ---------- mobile: drawer, long press for tooltips, pinch to zoom ---------- */
$('#drawerBtn').onclick=()=>{const o=$('#sidecol').classList.toggle('open');$('#drawerBtn').setAttribute('aria-expanded',o);$('#drawerBtn').textContent=(o?'▼':'▲')+' הגיבור, הצבא והעיר'};
$('#drawerEnd').onclick=()=>{const b=$('#endBtn');if(b&&!b.disabled)b.click()};
function longPress(el,tipFn){let tm=null,sx=0,sy=0;
 el.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;hideTip();sx=e.clientX;sy=e.clientY;clearTimeout(tm);tm=setTimeout(()=>{const h=tipFn(sx,sy);if(h){showTip(h,sx,sy);el._noClick=Date.now()}},450)});
 const cancel=e=>{if(e.type==='pointermove'&&Math.hypot(e.clientX-sx,e.clientY-sy)<10)return;clearTimeout(tm)};
 ['pointerup','pointercancel','pointermove','pointerleave'].forEach(t=>el.addEventListener(t,cancel));
 el.addEventListener('contextmenu',e=>{if(el._noClick)e.preventDefault()});
 el.addEventListener('click',e=>{if(el._noClick&&Date.now()-el._noClick<900){e.stopImmediatePropagation();e.preventDefault();el._noClick=0}},true)}
document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!e.target.closest('canvas'))hideTip()},{passive:true});
{const pts=new Map(),mw=$('#mapwrap');let p0=0;const dist=()=>{const[a,b]=[...pts.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])};
 mw.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2)p0=dist()});
 mw.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,[e.clientX,e.clientY]);if(pts.size===2&&p0){const d=dist();if(d/p0>1.18){setZoom(4);p0=d}else if(d/p0<.85){setZoom(-4);p0=d}}});
 ['pointerup','pointercancel','pointerleave'].forEach(t=>mw.addEventListener(t,e=>{pts.delete(e.pointerId);if(pts.size<2)p0=0}))}
/* ---------- tooltips ---------- */
const tipEl=document.createElement('div');tipEl.className='tip';tipEl.hidden=true;tipEl.setAttribute('role','tooltip');document.body.appendChild(tipEl);
function showTip(html,cx,cy){tipEl.innerHTML=html;tipEl.hidden=false;const w=tipEl.offsetWidth,h=tipEl.offsetHeight;let l=cx+16,t=cy+16;if(l+w>innerWidth-8)l=cx-w-16;if(t+h>innerHeight-8)t=cy-h-16;tipEl.style.left=Math.max(8,l)+'px';tipEl.style.top=Math.max(8,t)+'px'}
function hideTip(){tipEl.hidden=true}
const ownerTxt=p=>p>=0?esc(seatLabel(p))+(mode==='net'&&st.pl[p].uid?' ('+esc(nameOf(st.pl[p].uid))+')':''):'ללא בעלים';
const armyTxt=a=>a.length?a.map(q=>esc(U[q.u].n)+' '+q.n).join(' · '):'בלי צבא';
function mapTip(tx,ty){
 if(!st||!inb(tx,ty))return'';const h=selectedHero(),k=st.t[idx(tx,ty)],F=fogInfo();if(!explored(F,tx,ty))return'<b>לא נחקר</b><br><small>שלחו גיבור לגלות מה יש שם</small>';
 const terr=`<small>${TERN[k]}${COST[k]?' · עלות צעד '+COST[k]:' · לא עביר'}</small>`;
 const c=castleAt(st,tx,ty);
 if(c>=0||CAST.slice(0,st.n).some(q=>q[0]===tx&&q[1]===ty)){const q=CAST.findIndex(z=>z[0]===tx&&z[1]===ty),P=st.pl[q];const teamLeft=st.pl.filter((Q,i)=>Q.alive&&Q.team===P.team&&i!==q).length;
  return`<b>${esc(townName(q))}</b> · ${HALL[P.hall].n}<br>בעלים: ${ownerTxt(q)}${P.alive?'':' · נפלה'}<br><small>${P.alive?(teamLeft?'כיבוש = חיסול השחקן':'כיבוש = ניצחון'):''}</small>`}
 const e=heroAt(st,tx,ty);
 if(e&&(!F||teamOf(e.p)===F.team||canSee(F,tx,ty)))return`<b>${esc(e.nm)}</b> · רמה ${e.lvl}<br>${ownerTxt(e.p)}<br>התקפה ${e.atk} · הגנה ${e.def}<br><small>${armyTxt(e.army)}</small>`;
 const o=objAt(st,tx,ty);
 if(o){
  if(o.k==='mine')return`<b>${MINEN[o.r]}</b><br>הכנסה: +${MINC[o.r]} ${RN[o.r]} ליום<br>בעלים: ${ownerTxt(o.o)}<br>${terr}`;
  if(o.k==='pile')return o.r==='c'?`<b>תיבת אוצר</b><br>${o.n} זהב`:`<b>ערמת ${RN[o.r]}</b><br>${o.n} ${RN[o.r]}`;
  if(o.k==='shrine')return`<b>${o.r==='atk'?'מזבח':'מצודה'}</b><br>${o.r==='atk'?'+1 התקפה':'+1 הגנה'} לגיבור שמבקר<br><small>${h?(h.vis.includes(o.id)?esc(h.nm)+' כבר ביקר כאן':esc(h.nm)+' עוד לא ביקר כאן'):''}</small>`;
  if(o.k==='monster'){const u=U[o.u],th=h&&h.army.length?threat(armyPow(h.army),unitPow(o.u,o.n)):'';const vs=vsText(u);
   return`<b>${esc(u.n)}</b> · ${o.n}<br>חיים ${u.hp} · התקפה ${u.a} · הגנה ${u.d}<br>נזק ${rngT(u.mn,u.mx)} · מהירות ${u.sp}${vs?'<br><small>'+esc(vs)+'</small>':''}${th?`<br><b>מול הצבא שלך: <span class="th th-${th===`קל מאוד`||th===`קל`?'ok':th===`שקול`?'mid':'bad'}">${th}</span></b>`:''}`}
  if(o.k==='oasis')return`<b>נווה מדבר</b><br>+8 צעדים, פעם ביום לכל גיבור${h&&h.oas===st.day?'<br><small>'+esc(h.nm)+' כבר שתה היום</small>':''}`;
  if(o.k==='tower'){const F=fogInfo();return`<b>מגדל תצפית</b><br>גיבור שמגיע חושף את כל מה שבטווח 10 משבצות, לתמיד${F&&(o.vt||[]).includes(F.team)?'<br><small>כבר שלכם</small>':''}`}
  if(o.k==='market'){const own=o.o>=0;let pr='';if(own&&o.o===actor()){const m=mktPrice(st,actor());pr=`<br><small>קנייה ${m.buy} זהב · מכירה ${m.sell} זהב ליחידה</small>`}return`<b>שוק</b><br>בעלים: ${ownerTxt(o.o)}<br><small>מי שמחזיק שוק קונה ומוכר חלב, דבש וארד מחלון העיר</small>${pr}`}
  if(o.k==='dwell'){const u=U[o.u];return`<b>${DWELLN[o.u]}</b><br>זמינים לגיוס: ${o.av} ${esc(u.n)}<br>${u.c} זהב ליחידה · כל שבוע מגיעים ${u.g}<br><small>חיים ${u.hp} · התקפה ${u.a} · הגנה ${u.d}. עומדים על המאורה כדי לגייס</small>`}
  if(o.k==='art'&&typeof ART!=='undefined'){const A=ART[o.a];return`<b>${esc(A.n)}</b><br>${esc(artTxt(o.a))}<br><small>חפץ. הגיבור שדורך עליו לוקח אותו</small>`}
 }
 return`<b>${TERN[k]}</b><br>${terr}`;
}
let tipLast='';
$('#map').addEventListener('mousemove',e=>{if(!st)return;const r=e.currentTarget.getBoundingClientRect(),tx=Math.floor((e.clientX-r.left)/T),ty=Math.floor((e.clientY-r.top)/T);const h=mapTip(tx,ty);if(h){showTip(h,e.clientX,e.clientY)}else hideTip()});
$('#map').addEventListener('mouseleave',hideTip);
longPress($('#map'),(cx,cy)=>{const r=$('#map').getBoundingClientRect();return mapTip(Math.floor((cx-r.left)/T),Math.floor((cy-r.top)/T))});
function walk(h,path,plan,done){
 const steps=path.slice(0,plan.steps);anim={id:h.id,x:h.x,y:h.y};let i=0;const F=fogInfo();
 const tick=()=>{if(!st){anim=null;return}if(i<steps.length){anim.x=steps[i].x;anim.y=steps[i].y;i++;drawMap();setTimeout(tick,F&&teamOf(h.p)!==F.team&&!canSee(F,anim.x,anim.y)?10:75)}
  else{anim=null;const na=(h.arts||[]).length;const r=commitMove(st,h,path);if((h.arts||[]).length>na)chime();done(r)}};
 tick();
}
function go(){
 const h=selectedHero();if(!h||!preview)return;const path=preview.path,plan=planMove(st,h,path);if(!plan.ok){toast(plan.msg);return}
 preview=null;hideTip();
 walk(h,path,plan,r=>{if(r.msg)toast(r.msg);if(!r.battle&&st.pl[h.p]&&st.pl[h.p].heroes.includes(h)&&h.mp<2)groan();if(r.castle)(townView='hall',ovKind='castle');if(r.dwell){ovKind='dwell';ovDwell=r.dwell}save();queued=null;render();pump()});
}
/* computer player in "one computer" mode: one step at a time, so moves and battles animate */
let aiBusy=false;
function aiPump(){
 if(aiBusy||mode!=='hot'||!st||st.status!=='playing'||st.bt||BA||anim)return;const p=st.turn;if(!st.pl[p]||!st.pl[p].ai)return;
 aiBusy=true;setTimeout(()=>{aiBusy=false;if(!st||st.status!=='playing'||st.bt||BA||anim||st.turn!==p||!st.pl[p].ai)return;
  const a=aiPlan(st,p);if(!a)return;
  if(a.t==='eco'){aiEco(st,p);save();render();pump();return}
  if(a.t==='dwell'){const h=heroById(st,a.hid);if(h)recruitDwell(st,h,a.oid,1e9);save();render();pump();return}
  if(a.t==='end'){endTurn(st);save();lastTurnMine=myTurn();if(lastTurnMine){toast('התור שלך: '+seatLabel(st.turn));chime()}render();pump();return}
  const h=heroById(st,a.hid),plan=h&&planMove(st,h,a.path);if(!h||!plan||!plan.ok){if(h)st.pl[p].aiMv[h.id]=99;pump();return}
  walk(h,a.path,plan,r=>{save();render();pump()})},280);
}

/* ---------- castle & modals ---------- */
function renderOv(){$('#sheet').classList.remove('town');
 const ov=$('#ov'),sh=$('#sheet');
 if(st&&st.status==='over'){ov.hidden=false;const w=st.winner,fn=w>=0?FAC[w]:null;
  sh.innerHTML=`<div style="text-align:center;padding:10px">${fn?crest(fn.col).replace('class="crest"','class="crest" style="width:90px;height:100px"'):''}<h1>${fn?esc(fn.n)+' ניצחו!':'המשחק נגמר'}</h1><p>ביום ${st.day}.</p><button class="gold" id="ovLobby">חזרה ללובי</button></div>`;
  $('#ovLobby').onclick=()=>{try{if(mode==='hot')localStorage.removeItem('hk_hot')}catch(e){}leave()};return}
 const lb=st&&st.lb;const humanP=q=>q>=0&&st.pl[q]&&!st.pl[q].ai;const involved=lb&&(mode==='hot'?(humanP(lb.A)||humanP(lb.Dp)):(lb.A===role||lb.Dp===role));
 if(lb&&lb.id!==seenLb&&!involved&&mode==='hot'&&!st.bt&&!BA)seenLb=lb.id;
 if(lb&&lb.id!==seenLb&&involved&&!st.bt&&!BA){ov.hidden=false;const me2=mode==='hot'?(humanP(lb.A)?lb.A:lb.Dp):role,iAmA=lb.A===me2,won=(lb.win==='a')===iAmA;
  const L=arr=>arr.length?arr.map(([n,c])=>`<li>${esc(n)}: ${c}</li>`).join(''):'<li>בלי אבדות</li>';
  sh.innerHTML=`<h1 style="color:${won?'#2e8b3a':'#b3342b'}">${won?'ניצחון!':'הפסד'}</h1><p>${esc(lb.An)} נגד ${esc(lb.Dn)}${lb.xp?' · +'+lb.xp+' ניסיון למנצח':''}</p>
  <div class="cards" style="margin-top:8px"><div class="card"><h3>אבדות ${esc(lb.An)}</h3><ul>${L(lb.la)}</ul></div><div class="card"><h3>אבדות ${esc(lb.Dn)}</h3><ul>${L(lb.ld)}</ul></div></div>
  ${!won&&iAmA?'<p class="mute">הגיבור הובס. אם לא נשאר אף גיבור, אחד חדש מגיע לעיר בתחילת התור.</p>':''}<button class="gold" id="ovOk" style="margin-top:12px">המשך</button>`;
  $('#ovOk').onclick=()=>{seenLb=lb.id;renderOv()};return}
 const pk=st&&myTurn()&&st.pl[actor()]&&st.pl[actor()].heroes.find(x=>x.picks&&x.picks.length);
 if(pk){ov.hidden=false;const o=pk.picks[0];
  $('#sheet').innerHTML=`<h2>${esc(pk.nm)} עלה לרמה ${pk.lvl}!</h2><p>בחרו מיומנות אחת. כל מיומנות עולה עד רמה 3, ולגיבור יש עד 5 מיומנויות.</p><div class="bld">${o.map((k,i)=>`<div><b>${esc(SK[k].n)} · רמה ${skl(pk,k)+1}</b><small>${esc(SK[k].d)} לכל רמה</small><button class="gold" data-skill="${i}">בחר</button></div>`).join('')}</div>`;
  $('#sheet').querySelectorAll('[data-skill]').forEach(b=>b.onclick=()=>{const k=pickSkill(st,pk,+b.dataset.skill);if(k)toast(pk.nm+' למד '+SK[k].n);if(ovKind==='skill')ovKind=null;save();render()});return}
 if(ovKind==='skill')ovKind=null;
 if(ovKind==='dwell'&&st){const o=st.objs.find(q=>q.id===ovDwell),h=selectedHero();if(!o||!h){ovKind=null}else{ov.hidden=false;const u=U[o.u],mx=dwellMax(st,h,o),can=myTurn();
  $('#sheet').innerHTML=`<div class="bhead"><h2 style="margin:0">${esc(DWELLN[o.u])}</h2><button class="ghost sm" id="ovClose">סגור</button></div>
  <p>${o.av} ${esc(u.n)} מוכנים להצטרף ל${esc(h.nm)}. ${u.c} זהב ליחידה. יש לך ${st.pl[h.p].g} זהב.</p>
  <p><small>חיים ${u.hp} · התקפה ${u.a} · הגנה ${u.d} · נזק ${rngT(u.mn,u.mx)} · מהירות ${u.sp}</small></p>
  ${h.x===o.x&&h.y===o.y?`<div class="row"><input type="number" id="dwN" min="0" max="${mx}" value="${mx}" style="width:90px" aria-label="כמות" ${can&&mx?'':'disabled'}><button class="gold" id="dwGo" ${can&&mx?'':'disabled'}>גייס</button></div>`:'<p class="mute">הגיבור צריך לעמוד על המאורה.</p>'}`;
  $('#ovClose').onclick=()=>{ovKind=null;renderOv()};if($('#dwGo'))$('#dwGo').onclick=()=>{const n=recruitDwell(st,h,o.id,+$('#dwN').value);if(n){toast('גויסו '+n+' '+u.n);save()}else toast('אי אפשר לגייס (זהב או מקום בצבא)');ovKind=null;render()};return}}
 if(ovKind==='castle'&&st){ov.hidden=false;castleHtml();return}
 ov.hidden=true;
}
/* ---------- town screen: a drawn town; click a building to enter it ---------- */
let townView='hall';
const TOWN_SLOTS={hall:[500,318,1.25],d0:[128,452,.95],d1:[318,446,1],d2:[236,268,.78],d3:[772,266,.82],d4:[84,312,.74],d5:[926,316,.82],tavern:[680,450,.95],mk:[870,458,.95]};
const ART_H={plot:90,tents:100,houses:118,palace:175,pen:82,armory:100,range:92,tabernacle:86,caravan:112,pillars:150,temple:140,featherTent:112,giantTower:216,tavern:116,market:72};
function svgGrad(id,a,b,v){return`<linearGradient id="${id}" x1="0" y1="0" x2="${v?0:1}" y2="${v?1:0}"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`}
/* each drawer returns SVG centered at x=0, ground y=0, about 160 wide */
const BART={
 plot:()=>`<ellipse cx="0" cy="-6" rx="70" ry="18" fill="rgba(80,55,25,.25)" stroke="#6b4f2a" stroke-width="3" stroke-dasharray="10 8"/><g transform="translate(0,-40)"><rect x="-3" y="-30" width="6" height="40" fill="#6b4a2a"/><rect x="-30" y="-36" width="60" height="22" rx="4" fill="#e9dcc0" stroke="#6b4f2a" stroke-width="2"/><path d="M-12 -28 l10 8 M-12 -20 l14 -6" stroke="#6b4a2a" stroke-width="3"/></g>`,
 tents:(c)=>`${[-60,0,58].map((x,i)=>`<path d="M${x-34} 0 L${x} -${58+i%2*14} L${x+34} 0Z" fill="${i===1?c:'#e8dcc2'}" stroke="#5a4426" stroke-width="2"/><path d="M${x-6} 0 L${x} -24 L${x+6} 0Z" fill="#3a2814"/>`).join('')}<circle cx="-92" cy="-10" r="10" fill="#8a7a5c" stroke="#4d3b20" stroke-width="2"/>`,
 houses:(c)=>`${[[-70,-56,52],[-14,-80,60],[46,-60,58]].map(([x,h,w])=>`<rect x="${x}" y="${h}" width="${w}" height="${-h}" fill="url(#mud)" stroke="#6b4f2a" stroke-width="2"/><rect x="${x-3}" y="${h-6}" width="${w+6}" height="8" fill="#b59766"/><rect x="${x+w/2-6}" y="-22" width="12" height="22" fill="#3a2814"/><rect x="${x+8}" y="${h+14}" width="9" height="9" fill="#3a2814"/>`).join('')}<path d="M16 -80 v-34" stroke="#4a331d" stroke-width="3"/><path d="M16 -114 h26 l-6 8 l6 8 h-26z" fill="${c}"/>`,
 palace:(c)=>`<rect x="-100" y="-78" width="200" height="78" fill="url(#stone)" stroke="#5a4426" stroke-width="2"/>${[-100,-66,-32,2,36,70].map(x=>`<rect x="${x}" y="-90" width="22" height="14" fill="#cdb88a" stroke="#5a4426" stroke-width="1.5"/>`).join('')}
  <rect x="-130" y="-122" width="40" height="122" fill="url(#stone)" stroke="#5a4426" stroke-width="2"/><rect x="90" y="-122" width="40" height="122" fill="url(#stone)" stroke="#5a4426" stroke-width="2"/>
  <rect x="-44" y="-146" width="88" height="70" fill="url(#stone)" stroke="#5a4426" stroke-width="2"/><path d="M-50 -146 h100 l-50 -26z" fill="${c}" stroke="#3a2814" stroke-width="2"/>
  <path d="M-20 0 v-40 a20 20 0 0 1 40 0 v40z" fill="#3a2814"/><rect x="-14" y="-124" width="10" height="16" fill="#3a2814"/><rect x="4" y="-124" width="10" height="16" fill="#3a2814"/>
  <path d="M-110 -122 v-40" stroke="#4a331d" stroke-width="3"/><path d="M-110 -162 h30 l-7 9 l7 9 h-30z" fill="${c}"/><path d="M110 -122 v-40" stroke="#4a331d" stroke-width="3"/><path d="M110 -162 h30 l-7 9 l7 9 h-30z" fill="${c}"/>`,
 pen:(c)=>`<rect x="20" y="-56" width="52" height="56" fill="url(#mud)" stroke="#6b4f2a" stroke-width="2"/><path d="M14 -56 L46 -78 L78 -56z" fill="#8a6a3e"/><rect x="38" y="-24" width="14" height="24" fill="#3a2814"/>
  ${[-80,-60,-40,-20,0].map(x=>`<rect x="${x}" y="-30" width="5" height="30" fill="#7a5230"/>`).join('')}<rect x="-82" y="-26" width="88" height="4" fill="#7a5230"/><rect x="-82" y="-14" width="88" height="4" fill="#7a5230"/>
  ${[[-62,-8],[-36,-6],[-50,-2]].map(([x,y])=>`<ellipse cx="${x}" cy="${y-6}" rx="10" ry="7" fill="#f2ece0" stroke="#8a826f"/><circle cx="${x+9}" cy="${y-9}" r="3.5" fill="#3a2814"/>`).join('')}`,
 armory:(c)=>`<rect x="-62" y="-80" width="124" height="80" fill="url(#stone)" stroke="#5a4426" stroke-width="2"/><path d="M-70 -80 h140 l-14 -18 h-112z" fill="#8a6a3e"/><rect x="-14" y="-38" width="28" height="38" fill="#3a2814"/>
  ${[-48,-36,36,48].map(x=>`<path d="M${x} 0 v-64" stroke="#7a5230" stroke-width="3"/><path d="M${x-4} -64 l4 -12 l4 12z" fill="#c99a4e"/>`).join('')}<circle cx="0" cy="-60" r="12" fill="${c}" stroke="#c99a4e" stroke-width="3"/>`,
 range:(c)=>`<rect x="-80" y="-48" width="62" height="48" fill="url(#mud)" stroke="#6b4f2a" stroke-width="2"/><path d="M-86 -48 h74 l-37 -22z" fill="#8a6a3e"/>
  ${[20,62].map(x=>`<path d="M${x} 0 l8 -40 l8 40" stroke="#7a5230" stroke-width="3" fill="none"/><circle cx="${x+8}" cy="-48" r="16" fill="#f2ece0" stroke="#8a2a20" stroke-width="3"/><circle cx="${x+8}" cy="-48" r="9" fill="none" stroke="#8a2a20" stroke-width="3"/><circle cx="${x+8}" cy="-48" r="3" fill="#8a2a20"/>`).join('')}<path d="M-50 -70 v-20" stroke="#4a331d" stroke-width="2.5"/><path d="M-50 -90 h20 l-5 6 l5 6 h-20z" fill="${c}"/>`,
 tabernacle:(c)=>`${Array.from({length:13},(_,i)=>`<rect x="${-96+i*16}" y="-34" width="3" height="34" fill="#c9b58a"/>`).join('')}<rect x="-96" y="-32" width="195" height="24" fill="#f4efe2" stroke="#b8a982"/>
  <rect x="-40" y="-82" width="80" height="58" fill="#f4efe2" stroke="#8a7a5c" stroke-width="2"/><rect x="-40" y="-82" width="80" height="10" fill="${c}"/><rect x="-40" y="-64" width="80" height="5" fill="#7a3a8a"/><rect x="-40" y="-54" width="80" height="5" fill="#a5302a"/><rect x="-10" y="-46" width="20" height="22" fill="#3a2814"/>`,
 caravan:(c)=>`<rect x="-84" y="-74" width="168" height="74" fill="url(#mud)" stroke="#6b4f2a" stroke-width="2"/><rect x="-88" y="-82" width="176" height="10" fill="#b59766"/><path d="M-24 0 v-36 a24 24 0 0 1 48 0 v36z" fill="#3a2814"/>
  ${[-64,48].map(x=>`<rect x="${x}" y="-56" width="14" height="14" fill="#3a2814"/>`).join('')}<path d="M-84 -82 v-26" stroke="#4a331d" stroke-width="2.5"/><path d="M-84 -108 h22 l-5 6 l5 6 h-22z" fill="${c}"/>
  <g transform="translate(110,0)"><ellipse cx="0" cy="-26" rx="22" ry="10" fill="#c79a5c"/><ellipse cx="-2" cy="-34" rx="10" ry="9" fill="#c79a5c"/><path d="M16 -30 q10 -4 8 -22" stroke="#c79a5c" stroke-width="7" fill="none"/>${[-14,-6,8,14].map(x=>`<path d="M${x} -18 v18" stroke="#a87c44" stroke-width="4"/>`).join('')}</g>`,
 pillars:(c)=>`<rect x="-70" y="-14" width="140" height="14" fill="#cdb88a" stroke="#5a4426"/>${[-50,-16,18,52].map(x=>`<rect x="${x-8}" y="-104" width="16" height="90" fill="url(#col)" stroke="#5a4426" stroke-width="1.5"/>`).join('')}<rect x="-74" y="-118" width="148" height="16" fill="#cdb88a" stroke="#5a4426" stroke-width="2"/><path d="M-74 -118 L0 -146 L74 -118z" fill="${c}" stroke="#3a2814" stroke-width="2"/>`,
 temple:(c)=>`<rect x="-84" y="-12" width="168" height="12" fill="#cdb88a" stroke="#5a4426"/>${[-66,-38,-10,18,46,70].map(x=>`<rect x="${x-6}" y="-92" width="12" height="80" fill="url(#col)" stroke="#5a4426" stroke-width="1.2"/>`).join('')}<rect x="-90" y="-104" width="180" height="14" fill="#cdb88a" stroke="#5a4426" stroke-width="2"/><path d="M-90 -104 L0 -136 L90 -104z" fill="${c}" stroke="#3a2814" stroke-width="2"/><path d="M-12 -118 q12 -12 24 0 q-12 8 -24 0z M12 -118 l8 -5 v10z" fill="#e3c26a"/>`,
 featherTent:(c)=>`<path d="M-70 0 L0 -84 L70 0Z" fill="${c}" stroke="#5a4426" stroke-width="2"/><path d="M-10 0 L0 -30 L10 0Z" fill="#3a2814"/>${[-3,-2,-1,0,1,2,3].map(i=>`<ellipse cx="${i*7}" cy="-96" rx="3" ry="14" transform="rotate(${i*12} ${i*7} -84)" fill="${i%2?'#f4efe2':'#e8c27a'}"/>`).join('')}`,
 giantTower:(c)=>`<rect x="-34" y="-170" width="68" height="170" fill="url(#stone)" stroke="#5a4426" stroke-width="2"/>${[-34,-14,6,26].map(x=>`<rect x="${x}" y="-184" width="12" height="16" fill="#cdb88a" stroke="#5a4426"/>`).join('')}<rect x="-10" y="-130" width="20" height="30" fill="#3a2814"/><rect x="-14" y="-44" width="28" height="44" fill="#3a2814"/><path d="M0 -184 v-30" stroke="#4a331d" stroke-width="3"/><path d="M0 -214 h28 l-7 8 l7 8 h-28z" fill="${c}"/>`,
 tavern:(c)=>`<rect x="-66" y="-70" width="132" height="70" fill="url(#mud)" stroke="#6b4f2a" stroke-width="2"/><path d="M-74 -70 L0 -112 L74 -70z" fill="#8a5a2b" stroke="#4d3b20" stroke-width="2"/><rect x="-14" y="-40" width="28" height="40" fill="#3a2814"/>
  <rect x="-52" y="-52" width="20" height="16" fill="#f6c85f"/><rect x="32" y="-52" width="20" height="16" fill="#f6c85f"/><path d="M66 -60 h22" stroke="#4a331d" stroke-width="3"/><rect x="72" y="-58" width="26" height="22" rx="3" fill="#e9dcc0" stroke="#4d3b20" stroke-width="2"/><path d="M80 -52 h10 v10 h-10z M90 -49 h3 v5 h-3" fill="#c07a3a"/>`,
 market:(c)=>`${[-70,0,70].map((x,i)=>`<rect x="${x-30}" y="-46" width="60" height="46" fill="#a8743f" stroke="#5a3d22" stroke-width="2"/><path d="M${x-36} -46 h72 l-8 -22 h-56z" fill="${i===1?c:i?'#c0392b':'#e8b923'}" stroke="#5a3d22" stroke-width="2"/>${[0,1,2,3].map(k=>`<path d="M${x-28+k*14} -68 l-2 22" stroke="rgba(255,255,255,.45)" stroke-width="5"/>`).join('')}`).join('')}
  <circle cx="-80" cy="-28" r="8" fill="#e8b923" stroke="#8a6410"/><circle cx="-62" cy="-30" r="7" fill="#e8b923" stroke="#8a6410"/><rect x="-14" y="-34" width="28" height="20" fill="#c07a3a"/><path d="M58 -30 h24 l-4 16 h-16z" fill="#d6c7a6"/><ellipse cx="70" cy="-30" rx="12" ry="4" fill="#8e1f2a"/>`
};
const DWART={i:['pen','armory','range','tabernacle','caravan','pillars'],p:['tents','range','featherTent','temple','caravan','giantTower']};
function townBuildings(p){
 const P=st.pl[p],F=FAC[teamOf(p)];const out=[];
 out.push({key:'hall',name:HALL[P.hall].n,built:true,art:P.hall===0?'tents':P.hall===1?'houses':'palace'});
 for(let i=0;i<6;i++)out.push({key:'d'+i,name:DWN[F.k][i],built:!!P.dw[i],up:!!(P.up&&P.up[i]),art:DWART[F.k][i],i});
 out.push({key:'tavern',name:'הפונדק',built:true,art:'tavern'});
 out.push({key:'mk',name:'בית המסחר',built:!!P.mk,art:'market'});
 return out;
}
function townSVG(p){
 const F=FAC[teamOf(p)],col=F.col,isr=teamOf(p)===0;
 const sky=isr?['#9fc8e8','#f6e3b0']:['#e8a46a','#f6d9a0'];
 const bs=townBuildings(p).sort((a,b)=>TOWN_SLOTS[a.key][1]-TOWN_SLOTS[b.key][1]);
 const g=bs.map(b=>{const[x,y,s]=TOWN_SLOTS[b.key];const sel=townView===b.key;const art=b.built?BART[b.art](col):BART.plot();
  return`<g class="tb${sel?' sel':''}${b.built?'':' plot'}" data-tb="${b.key}" role="button" tabindex="0" aria-label="${esc(b.name)}${b.built?'':' (לא נבנה)'}" transform="translate(${x},${y}) scale(${s})">
   <rect x="${b.key==='hall'?-140:-100}" y="${b.key==='hall'?-190:-160}" width="${b.key==='hall'?280:200}" height="${b.key==='hall'?220:190}" fill="transparent" pointer-events="all"/><ellipse cx="0" cy="2" rx="${b.key==='hall'?120:90}" ry="14" fill="rgba(0,0,0,.18)"/>${art}${b.up?`<path d="M0 -${(ART_H[b.art]||120)+30} l6 12 l13 2 l-10 9 l3 13 l-12 -7 l-12 7 l3 -13 l-10 -9 l13 -2z" fill="#f2c230" stroke="#7a5a10" stroke-width="1.5"/>`:''}
   <g class="tl" transform="translate(0,26) scale(${1/s})"><rect x="-${b.name.length*6.2+12}" y="-15" width="${b.name.length*12.4+24}" height="26" rx="13" fill="${sel?'#ffe37a':'rgba(30,20,10,.72)'}"/><text x="0" y="4" text-anchor="middle" font-size="16" font-weight="700" fill="${sel?'#2a1c10':'#f6ead2'}">${esc(b.name)}</text></g></g>`}).join('');
 return`<svg class="townsvg" viewBox="0 0 1000 520" xmlns="http://www.w3.org/2000/svg" direction="ltr"><defs>${svgGrad('sky',sky[0],sky[1],1)}${svgGrad('mud','#d9bf8e','#a8875a')}${svgGrad('stone','#ddd0b0','#9a8964')}${svgGrad('col','#f2ead6','#b8a982')}${svgGrad('gr','#c8b27c','#a48a58',1)}</defs>
  <rect width="1000" height="520" fill="url(#sky)"/><circle cx="${isr?820:180}" cy="90" r="44" fill="#fff4cf" opacity=".9"/>
  <path d="M0 210 Q140 150 300 196 T620 176 T1000 190 V520 H0Z" fill="#c9a86a" opacity=".8"/><path d="M0 240 Q220 200 460 232 T1000 226 V520 H0Z" fill="#b59a62"/>
  <path d="M0 270 H1000 V520 H0Z" fill="url(#gr)"/><path d="M60 520 Q300 360 500 350 T940 520Z" fill="#d6c08a" opacity=".55"/>
  ${g}
  <path d="M0 506 h1000 v14 h-1000z" fill="#8f7a52"/>${Array.from({length:25},(_,i)=>`<rect x="${i*42}" y="496" width="26" height="12" fill="#a8916a"/>`).join('')}
 </svg>`;
}
const resChips=P=>RES.map(k=>`<span class="chip"><span class="ico">${ICON[k]}</span>${P[k]}</span>`).join('');
function buildBtn(p,w,can,label){const why=canBuild(st,p,w);return`<button class="gold" data-build="${w}" ${can&&!why?'':'disabled'} title="${esc(why)}">${why&&can?esc(why):label||'בנה'}</button>`}
function unitCard(k){const u=U[k],vs=vsText(u);return`<div class="ucard"><canvas class="ucv" data-unit="${k}" width="110" height="110" aria-hidden="true"></canvas><div><b>${esc(u.n)}</b><br><small>חיים ${u.hp} · התקפה ${u.a} · הגנה ${u.d}<br>נזק ${rngT(u.mn,u.mx)} · מהירות ${u.sp}${u.r?' · יורה':''}${u.mor?' · מעלה מורל':''}${vs?'<br>'+esc(vs):''}</small></div></div>`}
let mkFrom='b',mkTo='m',mkLots=1;
function townPanel(p){
 const P=st.pl[p],F=FAC[teamOf(p)],can=myTurn(),v=townView,inTown=heroInTown(st,p);
 if(v==='hall'){
  const list=[{w:'hall',n:P.hall<2?HALL[P.hall+1].n:null,c:P.hall<2?HALL[P.hall+1].c:null,info:P.hall<2?'הכנסה '+HALL[P.hall+1].inc+' זהב ליום':''},
   ...[1,2,3,4,5].map(i=>({w:i,n:DWN[F.k][i],c:DWC[i],info:'מגייס '+U[F.k+(i+1)].n,done:P.dw[i]})),
   {w:'mk',n:'בית המסחר',c:MKC,info:'מסחר במשאבים',done:P.mk},
   ...[0,1,2,3,4,5].filter(i=>P.dw[i]).map(i=>({w:'u'+i,n:'שדרוג: '+U[F.k+(i+1)+'u'].n,c:UPC[i],info:'משדרג את '+DWN[F.k][i],done:P.up&&P.up[i]}))].filter(b=>b.n&&!b.done);
  const gar=P.gar.length?P.gar.map(a=>`${esc(U[a.u].n)} ${a.n}`).join(' · '):'ריק';
  return`<h3>${HALL[P.hall].n} · הכנסה ${income(st,p).g} זהב ליום</h3>
  <p class="mute">אפשר לבנות מבנה אחד ביום.${P.built?' <b>היום כבר בנית.</b>':''} לחיצה על מבנה בציור נכנסת אליו.</p>
  <div class="bld">${list.map(b=>`<div><b>${esc(b.n)}</b><small>${esc(b.info)}</small><small>${costTxt(b.c)}</small>${buildBtn(p,b.w,can)}</div>`).join('')||'<div><small>הכל נבנה!</small></div>'}</div>
  <div class="row" style="gap:8px"><button class="gold sm" id="recAll" ${can?'':'disabled'}>גייס כמה שאפשר מכל המבנים</button>${upgradeCost(st,p)?`<button class="sm gold" id="upTroops" ${can?'':'disabled'}>שדרג את החיילים שבעיר (עד ${upgradeCost(st,p)} זהב)</button>`:''}</div>
  <p style="margin-top:12px"><b>חיל מצב:</b> ${gar} ${inTown&&P.gar.length?'<button class="sm ghost" id="mergeBtn">העבר לגיבור שבעיר</button>':''}</p>
  <p class="mute" style="margin:0">${inTown?'יש גיבור בעיר, החיילים מצטרפים ישר לצבא שלו.':'אין גיבור בעיר, החיילים נשארים בחיל המצב ויצטרפו כשהוא יחזור. חיל המצב גם מגן על העיר.'}</p>`}
 if(v[0]==='d'){const i=+v[1],base=F.k+(i+1);
  if(!P.dw[i])return`<h3>${esc(DWN[F.k][i])} <small>(עוד לא נבנה)</small></h3>${unitCard(base)}<p>עלות: ${costTxt(DWC[i])}</p>${buildBtn(p,i,can)}`;
  const k=unitKey(st,p,i),mx=maxRecruit(st,p,i);
  return`<h3>${esc(DWN[F.k][i])}${P.up&&P.up[i]?' <small>(משודרג)</small>':''}</h3>${unitCard(k)}
  <p>${P.av[i]} זמינים לגיוס · ${U[k].c} זהב ליחידה · כל שבוע מגיעים ${U[base].g}</p>
  <div class="row"><input type="number" min="0" max="${mx}" value="${mx}" id="rq${i}" aria-label="כמות" ${can&&mx?'':'disabled'}><button class="gold" data-rec="${i}" ${can&&mx?'':'disabled'}>גייס</button></div>
  ${P.up&&P.up[i]?'':`<h3 style="margin-top:16px">שדרוג: ${esc(U[base+'u'].n)}</h3>${unitCard(base+'u')}<p>עלות: ${costTxt(UPC[i])}</p>${buildBtn(p,'u'+i,can,'בנה שדרוג')}`}`}
 if(v==='tavern'){const whyHire=canHire(st,p),names=freeName(st,p);
  return`<h3>הפונדק <small>(${P.heroes.length}/${MAXHEROES} גיבורים · ${HIRE} זהב)</small></h3><p class="mute">גיבור חדש מגיע עם 8 ${esc(U[F.k+'1'].n)}.</p>
  <div class="bld">${names.length?names.map((nm,j)=>`<div><b>${esc(nm)}</b><button class="sm gold" data-hire="${j}" ${can&&!whyHire?'':'disabled'} title="${esc(whyHire)}">${whyHire&&can?esc(whyHire):'שכור'}</button></div>`).join(''):`<div><small>${esc(whyHire||'אין גיבורים פנויים')}</small></div>`}</div>`}
 if(v==='mk'){
  const mkBuild=`<p>בבית המסחר מחליפים משאבים: זהב, חלב, דבש וארד. כל שוק שכבשתם במפה משפר את השערים.</p><p>עלות: ${costTxt(MKC)}</p>${buildBtn(p,'mk',can)}`;
  if(!P.mk&&!markets(st,p))return`<h3>בית המסחר <small>(עוד לא נבנה)</small></h3>${mkBuild}`;
  const r=rate(st,p,mkFrom,mkTo),mxL=r?Math.floor(P[mkFrom]/r.give):0,lots=Math.max(0,Math.min(mkLots,mxL));
  const pick=(side,cur)=>RES.map(k=>`<button class="rbtn${k===cur?' on':''}" data-mk="${side}:${k}" aria-pressed="${k===cur}"><span class="ico">${ICON[k]}</span>${RN[k]}<small>${P[k]}</small></button>`).join('');
  return`${P.mk?'':`<div class="note"><b>בית המסחר בעיר עוד לא נבנה.</b> בינתיים סוחרים דרך השוק שכבשתם במפה.${mkBuild}</div>`}<h3>בית המסחר <small>(${markets(st,p)} מקומות מסחר: השערים משתפרים עם כל שוק במפה)</small></h3>
  <div class="mkgrid"><div><b>נותנים</b><div class="rrow">${pick('from',mkFrom)}</div></div><div><b>מקבלים</b><div class="rrow">${pick('to',mkTo)}</div></div></div>
  ${r?`<p class="mkrate">שער: ${r.give} ${RN[mkFrom]} ← ${r.get} ${RN[mkTo]}</p>
  <div class="row"><input type="range" id="mkL" min="0" max="${mxL}" value="${lots}" aria-label="כמות" style="flex:1" ${can&&mxL?'':'disabled'}><b id="mkSum">${lots*r.give} ${RN[mkFrom]} ← ${lots*r.get} ${RN[mkTo]}</b></div>
  <div class="row" style="margin-top:8px"><button class="gold" id="mkGo" ${can&&lots?'':'disabled'}>החלף</button><button class="ghost sm" id="mkMax" ${can&&mxL?'':'disabled'}>הכל</button></div>`:'<p class="mute">בחרו שני משאבים שונים.</p>'}`}
 return'';
}
function castleHtml(){
 const p=actor(),P=st.pl[p],F=FAC[teamOf(p)],can=myTurn();
 if(!townBuildings(p).some(b=>b.key===townView))townView='hall';
 $('#sheet').classList.add('town');
 $('#sheet').innerHTML=`<div class="bhead"><div class="hcard">${crest(F.col)}<div><h2 style="margin:0">${esc(townName(p))}</h2><div class="rrow">${resChips(P)}</div></div></div><button class="ghost sm" id="ovClose">סגור</button></div>
 ${can?'':'<p class="mute" style="margin:4px 0">אפשר להסתכל, אבל לבנות, לגייס ולסחור רק בתור שלך.</p>'}
 <div class="townwrap">${townSVG(p)}</div><div class="tpanel" id="tpanel">${townPanel(p)}</div>`;
 {const tw=$('#sheet').querySelector('.townwrap');if(tw&&tw.scrollWidth>tw.clientWidth&&!tw._c){tw.scrollLeft=(tw.scrollWidth-tw.clientWidth)/2*(getComputedStyle(tw).direction==='rtl'?-1:1)}}
 $('#sheet').querySelectorAll('canvas.ucv').forEach(c=>{const x=c.getContext('2d');x.clearRect(0,0,110,110);drawUnit(x,55,96,90,c.dataset.unit,F.col,{})});
 const go=k=>{townView=k;castleHtml();const tp=$('#tpanel');if(tp&&innerWidth<900)tp.scrollIntoView({behavior:'smooth',block:'start'})};
 $('#sheet').querySelectorAll('[data-tb]').forEach(g=>{g.onclick=()=>go(g.dataset.tb);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go(g.dataset.tb)}}});
 $('#ovClose').onclick=()=>{ovKind=null;$('#sheet').classList.remove('town');renderOv()};
 const done=m=>{if(m)toast(m);save();render()};
 if($('#mergeBtn'))$('#mergeBtn').onclick=()=>{const h=heroInTown(st,p);if(h)mergeGar(st,h);done()};
 if($('#recAll'))$('#recAll').onclick=()=>{let t=0;for(let i=5;i>=0;i--)t+=recruit(st,p,i,999999);t?done('גויסו '+t+' חיילים'):(toast('אין מה לגייס'),render())};
 if($('#upTroops'))$('#upTroops').onclick=()=>{const n=upgradeTroops(st,p);n?done('שודרגו '+n+' חיילים'):(toast('אין מספיק זהב'),render())};
 $('#sheet').querySelectorAll('[data-build]').forEach(b=>b.onclick=()=>{const v=b.dataset.build,w=v==='hall'||v==='mk'||v[0]==='u'?v:+v;if(build(st,p,w))done('נבנה!');else render()});
 $('#sheet').querySelectorAll('[data-rec]').forEach(b=>b.onclick=()=>{const i=+b.dataset.rec,n=+$('#rq'+i).value;const r=recruit(st,p,i,n);r?done('גויסו '+r+' '+U[unitKey(st,p,i)].n):render()});
 $('#sheet').querySelectorAll('[data-hire]').forEach(b=>b.onclick=()=>{const nm=freeName(st,p)[+b.dataset.hire];const h=hire(st,p,nm);if(!h)return toast(canHire(st,p)||'אי אפשר לשכור');selHeroId=h.id;done(h.nm+' הצטרף')});
 $('#sheet').querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const[s2,k]=b.dataset.mk.split(':');if(s2==='from')mkFrom=k;else mkTo=k;if(mkFrom===mkTo){if(s2==='from')mkTo=RES.find(r=>r!==k);else mkFrom=RES.find(r=>r!==k)}mkLots=1;castleHtml()});
 const L=$('#mkL');if(L){const r=rate(st,p,mkFrom,mkTo);L.oninput=()=>{mkLots=+L.value;$('#mkSum').textContent=`${mkLots*r.give} ${RN[mkFrom]} ← ${mkLots*r.get} ${RN[mkTo]}`;$('#mkGo').disabled=!can||!mkLots};
  $('#mkMax').onclick=()=>{L.value=L.max;L.oninput()};$('#mkGo').onclick=()=>{const n=exch(st,p,mkFrom,mkTo,mkLots);n?done('הוחלפו '+n*r.give+' '+RN[mkFrom]+' ב-'+n*r.get+' '+RN[mkTo]):(toast('אין מספיק '+RN[mkFrom]),render())}}
}

/* ---------- battle UI ---------- */
let BT=48,fxSeen={id:null,n:0},BA=null;
const sideCol=(b,s)=>s.side==='a'?FAC[teamOf(b.A.p)].col:(b.D.p>=0?FAC[teamOf(b.D.p)].col:'#6b5a43');
const battleView=()=>st&&(st.bt||(BA&&BA.b))||null;
function humanNow(){const b=st&&st.bt;if(!b||BA)return null;const s=cur(b);if(!s)return null;const c=controller(b,s);if(!(mode==='hot'||c===role)||isAI(b,s))return null;return s}
function renderBattle(){
 const b=battleView(),bov=$('#bov');if(!b){bov.hidden=true;return}bov.hidden=false;
 if(!st.bt){$('#bhead').innerHTML=`<h2 style="margin:0">${esc(b.A.name)} <small>נגד</small> ${esc(b.D.name)}</h2><span>הקרב מסתיים…</span>`;$('#bctl').innerHTML='';$('#blog').innerHTML=(b.log||[]).slice().reverse().map(l=>`<li>${esc(l)}</li>`).join('');drawBattle();return}
 const s=cur(b),hs=humanNow(),ctrl=controller(b,s);
 const involved=mode==='hot'||b.A.p===role||b.D.p===role;
 const who=BA?'…':hs?`תורך: <b>${esc(U[s.u].n)}</b> (${s.n})${U[s.u].r?' · יורה':''}`:(isAI(b,s)?'המחשב משחק…':(involved?'מחכים ליריב…':'צופים בקרב…'));
 const sdm=heroSide(b,s.side)&&sideOf(b,s).mana!=null?' · מאנה '+sideOf(b,s).mana:'';
 $('#bhead').innerHTML=`<h2 style="margin:0">${esc(b.A.name)} <small>נגד</small> ${esc(b.D.name)}</h2><span>סיבוב ${b.round}${sdm}${b.wall?' · '+(b.gate?'השער פרוץ':'השער סגור עד סיבוב 3'):''} · ${who}</span>`;
 const autoP=mode==='hot'?ctrl:role,aOn=autoP>=0&&b.auto[autoP];
 const fp=sideFac(b,s.side),dfn=fp>=0?FAC[fp].dfn:'מגננה';
 $('#bctl').innerHTML=`<button class="sm" id="bWait" ${hs&&!s.wt?'':'disabled'}>המתן</button><button class="sm" id="bDef" ${hs?'':'disabled'} title="+50% הגנה עד התור הבא">${dfn}</button>
  ${fp>=0&&heroSide(b,s.side)?`<button class="sm" style="background:${FAC[fp].col}" id="bCast" ${hs&&canCast(b,s)?'':'disabled'} title="פעם אחת בקרב: +30% נזק">${b.cast&&b.cast[s.side]?FAC[fp].spell+' ✓':FAC[fp].spell}</button>`:''}
  ${fp>=0&&heroSide(b,s.side)?Object.entries(SPL).filter(([k,v])=>v.t===fp).map(([k,v])=>`<button class="sm spell" data-spell="${k}" ${hs&&canSpell(b,s,k)?'':'disabled'} title="${esc(v.d)}">${esc(v.n)} <small>${v.c}</small></button>`).join(''):''}
  ${involved&&!(mode==='hot'&&st.pl[ctrl]&&st.pl[ctrl].ai)?`<button class="sm ${aOn?'':'gold'}" id="bAuto" ${!BA&&(hs||aOn&&(mode==='hot'||ctrl===role))?'':'disabled'}>${aOn?'עצור אוטומטי':'קרב אוטומטי'}</button>`:''}
  <small class="mute">לחץ על משבצת מסומנת כדי לזוז, ועל אויב כדי לתקוף${hs&&canShoot(b,s)?' (או לירות)':''}. ריחוף מעל יחידה מציג נתונים.</small>`;
 $('#blog').innerHTML=b.log.slice().reverse().map(l=>`<li>${esc(l)}</li>`).join('');
 if($('#bWait'))$('#bWait').onclick=()=>doAct({t:'wait'});
 if($('#bDef'))$('#bDef').onclick=()=>doAct({t:'def'});
 if($('#bCast'))$('#bCast').onclick=()=>doAct({t:'cast'});
 $('#bctl').querySelectorAll('[data-spell]').forEach(x=>x.onclick=()=>doAct({t:'spell',k:x.dataset.spell}));
 if($('#bAuto'))$('#bAuto').onclick=()=>{b.auto[autoP]=b.auto[autoP]?0:1;save();renderBattle();pump()};
 if(!BA)drawBattle();
}
/* --- battle animation: plays b.fx events in order (mv, hit, cast, def, mor, tower, gate) --- */
function syncFx(){
 if(!st||BA)return;const b=st.bt,lb=st.lastB;let src=null;
 if(b){if(b.id!==fxSeen.id)fxSeen={id:b.id,n:0};if(b.fxn>fxSeen.n)src=b}
 else if(lb&&lb.id&&!(lb.id===fxSeen.id&&lb.fxn<=fxSeen.n)){
  const involved=mode==='hot'||lb.A.p===role||lb.D.p===role||lb.id===fxSeen.id;
  if(lb.id!==fxSeen.id)fxSeen={id:lb.id,n:involved?0:lb.fxn};if(involved&&lb.fxn>fxSeen.n)src=lb}
 if(!src)return;const evs=(src.fx||[]).filter(e=>e.n>fxSeen.n);fxSeen.n=src.fxn;if(!evs.length)return;startBA(src,evs);
}
function startBA(b,evs){
 const disp={};b.st.forEach(s=>disp[s.id]={x:s.x,y:s.y,n:s.n,a:s.n>0?1:0,dx:0,dy:0,fl:0});
 for(const e of evs.slice().reverse()){const d=disp[e.id];if(e.k==='mv'&&d){d.x=e.fx;d.y=e.fy}const t=disp[e.d];if((e.k==='hit'||e.k==='tower')&&t){t.n+=e.kill;t.a=1}if(e.k==='spell'){(e.hits||[]).forEach(q=>{const z=disp[q.d];if(z){z.n+=q.kill;z.a=1}});if(e.heal&&disp[e.heal.d])disp[e.heal.d].n-=e.heal.rev}}
 const cpuOnly=mode==='hot'&&[b.A.p,b.D.p].every(q=>q<0||st.pl[q].ai);
 BA={b,evs,i:0,t0:0,disp,parts:[],sp:(evs.length>14?2.2:evs.length>7?1.5:1)*(cpuOnly?2.5:1),cast:null,item:null,gateShut:evs.some(e=>e.k==='gate'),end:0};
 hideTip();$('#bov').hidden=false;requestAnimationFrame(baTick);
}
const DUR={spell:1400,mv:230,hit:700,tower:750,cast:1400,def:1050,mor:750,gate:800};
const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
function stackOf(b,id){return b.st.find(s=>s.id===id)}
function baTick(now){
 const ba=BA;if(!ba)return;if(!st){BA=null;return}
 const e=ba.evs[ba.i];
 if(!e){if(!ba.end)ba.end=now;drawBattle(ba,now);if(now-ba.end<450&&ba.parts.length){requestAnimationFrame(baTick);return}finishBA();return}
 if(!ba.t0){ba.t0=now;ba.hitDone=false;beginEv(ba,e)}
 const p=Math.min(1,(now-ba.t0)/((DUR[e.k]||400)/ba.sp));stepEv(ba,e,p,now);drawBattle(ba,now);
 if(p>=1){endEv(ba,e);ba.i++;ba.t0=0}requestAnimationFrame(baTick);
}
function part(ba,now,o){ba.parts.push({t0:now,dur:1100/ba.sp,...o})}
function beginEv(ba,e){
 const b=ba.b;
 if(e.k==='cast'){ba.cast={side:e.side,team:e.team};if(e.team===0){shofar();say('ברוך אתה ה׳',1,900)}else{drums();horn();say('הו דגון!',.7,500)}}
 if(e.k==='def'){ba.item={id:e.id,team:e.team};if(e.team===0)clink();else if(e.team===1)pour();else thud()}
 if(e.k==='mor'){shofar(true);const d=ba.disp[e.id];if(d)part(ba,performance.now(),{x:d.x+.5,y:d.y,txt:'מורל!',col:'#ffe37a',big:1})}
 if(e.k==='spell'){ba.cast={side:e.side,team:e.team,txt:SPL[e.sp].n};ba.spDone=false;({sun:()=>shofar(true),jericho:()=>{shofar();thud()},bless:chime,dbless:chime,curse:horn,plague:drums})[e.sp]()}
 if(e.k==='gate'){thud();part(ba,performance.now(),{x:9.5,y:3.2,txt:'השער נפרץ!',col:'#ffd0a0',big:1.4})}
 if(e.k==='hit'||e.k==='tower'){const a=stackOf(b,e.a);if(e.k==='tower'||e.r)whoosh()}
}
function stepEv(ba,e,p,now){
 const b=ba.b;
 if(e.k==='mv'){const d=ba.disp[e.id];if(d){const q=ease(p);d.x=e.fx+(e.tx-e.fx)*q;d.y=e.fy+(e.ty-e.fy)*q}}
 if(e.k==='hit'||e.k==='tower'){
  const t=ba.disp[e.d],a=e.k==='tower'?{x:9,y:0}:ba.disp[e.a],ti=.42;if(!t)return;
  if(p<ti){const q=p/ti;
   if(e.k==='tower'||e.r){ba.proj={x0:a.x+.5,y0:a.y+.35,x1:t.x+.5,y1:t.y+.45,q,stone:e.k!=='tower'&&stackOf(b,e.a)&&/1$/.test(stackOf(b,e.a).u)&&stackOf(b,e.a).u[0]==='i'}}
   else if(a){const dx=t.x-a.x,dy=t.y-a.y,L=Math.hypot(dx,dy)||1,k=Math.sin(q*Math.PI)*.38;a.dx=dx/L*k;a.dy=dy/L*k}}
  else{ba.proj=null;if(a&&a.dx!=null){a.dx=0;a.dy=0}
   if(!ba.hitDone){ba.hitDone=true;t.n=Math.max(0,t.n-e.kill);thud();
    part(ba,now,{x:t.x+.5,y:t.y+.05,txt:'-'+e.dmg+(e.kill?' ('+e.kill+')':''),col:'#ff6b5b'});
    if(e.bonus)part(ba,now,{x:t.x+.5,y:t.y-.35,txt:'יתרון!',col:'#ffe37a'});
    if(e.ret)part(ba,now,{x:t.x+.5,y:t.y+.4,txt:'מכת נגד',col:'#f6ead2',small:1})}
   const r=(p-ti)/(1-ti);t.fl=1-r;t.dx=Math.sin(r*Math.PI*6)*.05*(1-r);if(e.dead)t.a=Math.max(0,1-r*1.1)}}
 if(e.k==='cast')ba.cast.p=p;
 if(e.k==='spell'){ba.cast.p=p;if(p>=.45&&!ba.spDone){ba.spDone=true;
   (e.hits||[]).forEach(q=>{const z=ba.disp[q.d];if(z){z.n=Math.max(0,z.n-q.kill);part(ba,now,{x:z.x+.5,y:z.y+.05,txt:'-'+q.dmg+(q.kill?' ('+q.kill+')':''),col:'#c39bff'})}});
   if(e.heal){const z=ba.disp[e.heal.d];if(z){z.n+=e.heal.rev;part(ba,now,{x:z.x+.5,y:z.y+.05,txt:'+'+e.heal.hp+(e.heal.rev?' ('+e.heal.rev+' קמו)':''),col:'#7dff9a'})}}
   if(e.sp==='curse'&&ba.disp[e.d])part(ba,now,{x:ba.disp[e.d].x+.5,y:ba.disp[e.d].y,txt:'קללה!',col:'#c39bff'});
   if(e.sp==='sun'&&ba.disp[e.id])part(ba,now,{x:ba.disp[e.id].x+.5,y:ba.disp[e.id].y,txt:'שוב!',col:'#ffe37a'});
   if(e.sp==='jericho')ba.gateShut=false}
  if(p>=.45)(e.hits||[]).forEach(q=>{const z=ba.disp[q.d];if(z){const r=(p-.45)/.55;z.fl=1-r;if(q.dead)z.a=Math.max(0,1-r*1.1)}})}
 if(e.k==='def'&&ba.item)ba.item.p=p;
 if(e.k==='gate'&&p>.3)ba.gateShut=false;
}
function endEv(ba,e){
 if(e.k==='mv'){const d=ba.disp[e.id];if(d){d.x=e.tx;d.y=e.ty}}
 if(e.k==='hit'||e.k==='tower'){const t=ba.disp[e.d];if(t){t.fl=0;t.dx=0;if(e.dead)t.a=0}ba.proj=null}
 if(e.k==='cast'||e.k==='spell')ba.cast=null;if(e.k==='spell')(e.hits||[]).forEach(q=>{const z=ba.disp[q.d];if(z){z.fl=0;if(q.dead)z.a=0}});if(e.k==='def')ba.item=null;
}
function finishBA(){BA=null;if(queued){const q=queued;queued=null;st=q}render();pump()}
function staticDisp(b){const d={};b.st.forEach(s=>d[s.id]={x:s.x,y:s.y,n:s.n,a:s.n>0?1:0,dx:0,dy:0,fl:0});return d}
function drawGoblet(x,cx,cy,s,glow){if(glow){const g=x.createRadialGradient(cx,cy,0,cx,cy,s*1.4);g.addColorStop(0,'rgba(255,230,140,.85)');g.addColorStop(1,'rgba(255,230,140,0)');x.fillStyle=g;x.fillRect(cx-s*1.4,cy-s*1.4,s*2.8,s*2.8)}
 x.fillStyle='#e7d9b0';x.strokeStyle='#8a6a2a';x.lineWidth=1.2;x.beginPath();x.moveTo(cx-s*.5,cy-s*.5);x.quadraticCurveTo(cx-s*.5,cy+s*.15,cx,cy+s*.2);x.quadraticCurveTo(cx+s*.5,cy+s*.15,cx+s*.5,cy-s*.5);x.closePath();x.fill();x.stroke();
 x.fillStyle='#8e1f2a';x.beginPath();x.ellipse(cx,cy-s*.48,s*.46,s*.1,0,0,7);x.fill();x.fillStyle='#e7d9b0';x.fillRect(cx-s*.06,cy+s*.2,s*.12,s*.4);x.beginPath();x.ellipse(cx,cy+s*.62,s*.3,s*.08,0,0,7);x.fill();x.stroke()}
function drawPitcher(x,cx,cy,s,p){x.save();x.translate(cx,cy);x.rotate(.9*Math.min(1,p*2));x.fillStyle='#b5653a';x.strokeStyle='#5e2f15';x.lineWidth=1.2;x.beginPath();x.moveTo(-s*.3,-s*.5);x.quadraticCurveTo(-s*.6,s*.1,-s*.2,s*.5);x.lineTo(s*.2,s*.5);x.quadraticCurveTo(s*.6,s*.1,s*.3,-s*.5);x.lineTo(s*.5,-s*.62);x.lineTo(-s*.3,-s*.6);x.closePath();x.fill();x.stroke();x.restore();
 if(p>.25){x.strokeStyle='rgba(142,31,42,.85)';x.lineWidth=s*.12;x.beginPath();x.moveTo(cx+s*.55,cy-s*.15);x.quadraticCurveTo(cx+s*.75,cy+s*.3,cx+s*.7,cy+s*.3+s*1.2*Math.min(1,(p-.25)*2));x.stroke()}}
function drawShofarIcon(x,cx,cy,s){x.fillStyle='#e2c99a';x.strokeStyle='#8a6a3a';x.lineWidth=1;x.beginPath();x.moveTo(cx-s*.5,cy+s*.1);x.quadraticCurveTo(cx,cy+s*.35,cx+s*.35,cy-s*.2);x.lineTo(cx+s*.55,cy-s*.35);x.lineTo(cx+s*.45,cy-s*.05);x.quadraticCurveTo(cx,cy+s*.5,cx-s*.5,cy+s*.22);x.closePath();x.fill();x.stroke()}
function drawWalls(x,b,gateShut){
 if(!b.wall)return;const shut=gateShut==null?!b.gate:gateShut;
 b.wall.forEach(([wx,wy])=>{const px=wx*BT,py=wy*BT;const g=x.createLinearGradient(px,0,px+BT,0);g.addColorStop(0,'#cdb88a');g.addColorStop(1,'#8f7a52');x.fillStyle=g;x.fillRect(px+BT*.12,py,BT*.76,BT);x.strokeStyle='rgba(60,40,20,.5)';x.lineWidth=1;for(let i=1;i<4;i++){x.beginPath();x.moveTo(px+BT*.12,py+i*BT/4);x.lineTo(px+BT*.88,py+i*BT/4);x.stroke()}
  x.fillStyle='#bba676';for(let i=0;i<3;i++)x.fillRect(px+BT*(.12+i*.28),py-BT*.08,BT*.18,BT*.1)});
 const[gx,gy]=b.gatePos;const px=gx*BT,py=gy*BT;x.fillStyle='#8f7a52';x.fillRect(px+BT*.12,py,BT*.76,BT*.14);x.fillRect(px+BT*.12,py+BT*.86,BT*.76,BT*.14);
 if(shut){x.fillStyle='#5a3d22';x.fillRect(px+BT*.2,py+BT*.14,BT*.6,BT*.72);x.strokeStyle='#2a1c10';x.lineWidth=2;for(let i=1;i<4;i++){x.beginPath();x.moveTo(px+BT*(.2+i*.15),py+BT*.14);x.lineTo(px+BT*(.2+i*.15),py+BT*.86);x.stroke()}}
 else{x.fillStyle='rgba(60,40,20,.35)';x.fillRect(px+BT*.2,py+BT*.14,BT*.1,BT*.72)}
 const tx=b.towerPos[0]*BT,ty=b.towerPos[1]*BT;const tg=x.createLinearGradient(tx,0,tx+BT,0);tg.addColorStop(0,'#d8c494');tg.addColorStop(1,'#866f45');x.fillStyle=tg;x.fillRect(tx+BT*.05,ty,BT*.9,BT*.95);x.fillStyle='#bba676';for(let i=0;i<4;i++)x.fillRect(tx+BT*(.05+i*.24),ty-BT*.12,BT*.16,BT*.14);x.fillStyle='#2a1c10';x.fillRect(tx+BT*.42,ty+BT*.3,BT*.16,BT*.3)}
function drawBattle(ba,now){
 const b=ba&&ba.b||battleView();if(!b)return;const cv=$('#bcv'),wrap=cv.parentElement;BT=Math.max(28,Math.min(72,Math.floor(wrap.clientWidth/BW)));const w=BW*BT,h=BH*BT;
 if(cv.width!==Math.round(w*DPR)){cv.width=Math.round(w*DPR);cv.height=Math.round(h*DPR);cv.style.width=w+'px';cv.style.height=h+'px'}
 const x=cv.getContext('2d');x.setTransform(DPR,0,0,DPR,0,0);x.direction='rtl';
 for(let yy=0;yy<BH;yy++)for(let xx=0;xx<BW;xx++){x.fillStyle=(xx+yy)%2?'#d6bd86':'#cfb47b';x.fillRect(xx*BT,yy*BT,BT,BT)}
 b.ob.forEach(([ox,oy])=>{x.fillStyle='#8c867b';x.beginPath();x.ellipse(ox*BT+BT/2,oy*BT+BT*.6,BT*.36,BT*.26,0,0,7);x.fill();x.fillStyle='#aaa496';x.beginPath();x.ellipse(ox*BT+BT*.44,oy*BT+BT*.5,BT*.2,BT*.13,0,0,7);x.fill()});
 drawWalls(x,b,ba?ba.gateShut:null);
 const live=!ba&&st.bt===b,s=live?cur(b):null,hs=live?humanNow():null,disp=ba?ba.disp:staticDisp(b);
 if(hs){const R=breach(b,s);x.fillStyle='rgba(46,139,58,.28)';for(const[k,d]of R){if(!d)continue;const[a,c]=k.split(',').map(Number);x.fillRect(a*BT+2,c*BT+2,BT-4,BT-4)}
  const sh=canShoot(b,s);alive(b).filter(e=>e.side!==s.side&&(sh||meleeSpots(b,s,e,R).length)).forEach(e=>{x.strokeStyle='#c0392b';x.lineWidth=3;x.strokeRect(e.x*BT+3,e.y*BT+3,BT-6,BT-6)})}
 const order=b.st.filter(t=>disp[t.id]&&disp[t.id].a>0).sort((p,q)=>disp[p.id].y-disp[q.id].y);
 const t=now||0;
 order.forEach(u=>{const d=disp[u.id],px=(d.x+d.dx)*BT,py=(d.y+(d.dy||0))*BT,col=sideCol(b,u);x.save();x.globalAlpha=d.a;
  x.strokeStyle=col;x.lineWidth=3;x.beginPath();x.ellipse(px+BT/2,py+BT*.86,BT*.38,BT*.11,0,0,7);x.stroke();
  if(u===s){x.strokeStyle='#ffe37a';x.lineWidth=3;x.beginPath();x.ellipse(px+BT/2,py+BT*.86,BT*.44,BT*.14,0,0,7);x.stroke()}
  const glow=ba&&ba.cast&&ba.cast.side===u.side?`rgba(255,215,90,${.8*Math.sin(Math.min(1,ba.cast.p||0)*Math.PI)})`:(b.buff&&b.buff[u.side]?'rgba(255,215,90,.28)':null);
  drawUnit(x,px+BT/2,py+BT*.86,BT*.86,u.u,col,{flip:u.side==='d',fl:0,flash:d.fl,glow,t:t/1000});
  const lbl=String(d.n);x.font=`800 ${Math.max(10,BT*.2)}px Heebo,sans-serif`;x.textAlign='center';const tw=x.measureText(lbl).width+8;x.fillStyle='#1e140a';x.fillRect(px+BT*.78-tw/2,py+BT*.72,tw,BT*.22);x.fillStyle='#fff';x.fillText(lbl,px+BT*.78,py+BT*.89);
  if(u.dfd&&!ba){drawGoblet(x,px+BT*.18,py+BT*.2,BT*.16,false)}
  if(u.curse){x.fillStyle='#7a3fc4';x.beginPath();x.arc(px+BT*.8,py+BT*.16,BT*.1,0,7);x.fill();x.fillStyle='#fff';x.font=`800 ${Math.max(9,BT*.14)}px Heebo,sans-serif`;x.textAlign='center';x.fillText('✕',px+BT*.8,py+BT*.21)}
  x.restore()});
 if(ba){
  if(ba.proj){const p=ba.proj,q=p.q,X=(p.x0+(p.x1-p.x0)*q)*BT,Y=(p.y0+(p.y1-p.y0)*q-Math.sin(q*Math.PI)*.6)*BT;
   if(p.stone){x.fillStyle='#8c867b';x.beginPath();x.arc(X,Y,BT*.07,0,7);x.fill()}
   else{const a=Math.atan2((p.y1-p.y0)-Math.cos(q*Math.PI)*.6*Math.PI,p.x1-p.x0);x.save();x.translate(X,Y);x.rotate(a);x.strokeStyle='#5a3d22';x.lineWidth=2;x.beginPath();x.moveTo(-BT*.25,0);x.lineTo(BT*.08,0);x.stroke();x.fillStyle='#ddd';x.beginPath();x.moveTo(BT*.14,0);x.lineTo(BT*.05,-BT*.04);x.lineTo(BT*.05,BT*.04);x.fill();x.restore()}}
  if(ba.item){const d=ba.disp[ba.item.id];if(d){const p=ba.item.p||0,cx=(d.x+.5)*BT,cy=(d.y+.2-p*.45)*BT;if(ba.item.team===0)drawGoblet(x,cx,cy,BT*.3,true);else if(ba.item.team===1)drawPitcher(x,cx,cy,BT*.3,p);else{x.fillStyle='#f7efdc';x.beginPath();x.arc(cx,cy,BT*.16,0,7);x.fill()}}}
  if(ba.cast){const p=ba.cast.p||0,F=FAC[ba.cast.team];if(F){x.save();x.globalAlpha=Math.sin(Math.min(1,p)*Math.PI);x.textAlign='center';x.font=`${Math.round(BT*(.7+p*.2))}px 'Suez One',serif`;x.lineWidth=6;x.strokeStyle='#2a1c10';x.fillStyle='#ffe37a';const cap=(ba.cast.txt||F.spell)+'!';x.strokeText(cap,w/2,h*.45);x.fillText(cap,w/2,h*.45);x.restore()}}
  ba.parts=ba.parts.filter(q=>t-q.t0<q.dur);
  ba.parts.forEach(q=>{const r=(t-q.t0)/q.dur;x.save();x.globalAlpha=1-r*r;x.textAlign='center';x.font=`800 ${Math.round(BT*(q.big?.34*q.big:q.small?.2:.3))}px Heebo,sans-serif`;x.lineWidth=4;x.strokeStyle='#1e140a';const Y=(q.y-r*.7)*BT;x.strokeText(q.txt,q.x*BT,Y);x.fillStyle=q.col;x.fillText(q.txt,q.x*BT,Y);
   if(q.txt==='מורל!')drawShofarIcon(x,q.x*BT,Y-BT*.3,BT*.35);x.restore()})}
}
const rngT=(a,b)=>`<span dir="ltr">${a}–${b}</span>`;
const killEst=(e,d)=>{const hp=U[e.u].hp,pool=(e.n-1)*hp+e.hp-d;return pool<=0?e.n:e.n-Math.ceil(pool/hp)};
function battleTip(tx,ty){
 const b=st&&st.bt;if(!b||BA)return'';const t=alive(b).find(q=>q.x===tx&&q.y===ty);
 if(!t){if(b.wall&&b.wall.some(([a,c])=>a===tx&&c===ty))return'<b>חומת העיר</b><br><small>אי אפשר לעבור</small>';if(b.gatePos&&b.gatePos[0]===tx&&b.gatePos[1]===ty)return'<b>שער העיר</b><br><small>'+(b.gate?'פרוץ, אפשר לעבור':'סגור לתוקפים עד סיבוב 3')+'</small>';return''}
 const u=U[t.u],vs=vsText(u),side=t.side==='a'?b.A:b.D;let h=`<b>${esc(u.n)}</b> · ${t.n}<br><small>${esc(side.name)}</small><br>חיים ${u.hp} (לראשון ${t.hp}) · התקפה ${u.a} · הגנה ${u.d}<br>נזק ${rngT(u.mn,u.mx)} · מהירות ${u.sp}${u.r?' · יורה':''}${u.mor?' · מעלה מורל':''}${t.dfd?'<br>במגננה (+50% הגנה)':''}${t.curse?'<br>מקוללים: 30% פחות נזק':''}${vs?'<br><small>'+esc(vs)+'</small>':''}`;
 const s=humanNow();if(s&&t.side!==s.side){const sh=canShoot(b,s),mult=sh?1:(U[s.u].r?.5:1);const[a,c]=dmgRange(b,s,t,mult,sh?'shoot':'melee');h+=`<hr><b>${sh?'ירי':'התקפה'}: צפי ${rngT(a,c)} נזק, ~${rngT(killEst(t,a),killEst(t,c))} הרוגים</b>`}
 return h;
}
$('#bcv').addEventListener('mousemove',e=>{const r=e.currentTarget.getBoundingClientRect();const h=battleTip(Math.floor((e.clientX-r.left)/BT),Math.floor((e.clientY-r.top)/BT));if(h)showTip(h,e.clientX,e.clientY);else hideTip()});
$('#bcv').addEventListener('mouseleave',hideTip);
longPress($('#bcv'),(cx,cy)=>{const r=$('#bcv').getBoundingClientRect();return battleTip(Math.floor((cx-r.left)/BT),Math.floor((cy-r.top)/BT))});
$('#bcv').addEventListener('click',e=>{
 const s=humanNow();if(!s)return;const b=st.bt,r=e.currentTarget.getBoundingClientRect(),fx=(e.clientX-r.left)/BT,fy=(e.clientY-r.top)/BT,tx=Math.floor(fx),ty=Math.floor(fy);
 const t=alive(b).find(q=>q.x===tx&&q.y===ty),R=breach(b,s);
 if(t&&t.side!==s.side){if(canShoot(b,s))return doAct({t:'shoot',tid:t.id});const sp=meleeSpots(b,s,t,R);if(!sp.length)return toast('אי אפשר להגיע אליהם בתור הזה');
  sp.sort((a,c)=>Math.hypot(a.x+.5-fx,a.y+.5-fy)-Math.hypot(c.x+.5-fx,c.y+.5-fy)||a.d-c.d);return doAct({t:'atk',tid:t.id,x:sp[0].x,y:sp[0].y})}
 if(!t&&R.has(tx+','+ty))doAct({t:'move',x:tx,y:ty});
});
function doAct(a){if(!humanNow())return;if(!bAct(st,a))return toast('פעולה לא חוקית');hideTip();save();render();pump()}
function pump(){
 if(pumping||!st||BA||anim)return;
 if(!st.bt){aiPump();return}
 const b=st.bt,s=cur(b);if(!s||!(mode==='hot'||controller(b,s)===role)||!isAI(b,s))return;
 pumping=true;setTimeout(()=>{pumping=false;if(!st||!st.bt||BA)return;const b2=st.bt,s2=cur(b2);if(!s2||!(mode==='hot'||controller(b2,s2)===role)||!isAI(b2,s2))return;
  if(!bAct(st,aiAct(b2)))bAct(st,{t:'def'});
  const n=st.bt&&cur(st.bt),cont=n&&(mode==='hot'||controller(st.bt,n)===role)&&isAI(st.bt,n);if(!cont)save();render();pump()},120);
}
let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{if(st){if(!zoomSet)terrKey='';drawMap();drawBattle()}},150)});

/* ---------- login ---------- */
async function login(name,pin){
 name=String(name).trim().toLowerCase();if(name.length<2)return toast('כינוי של 2 תווים לפחות');if(!/^[0-9]{4,8}$/.test(pin))return toast('קוד סודי: 4 עד 8 ספרות');
 if(!sb)return toast('אין חיבור לשרת');
 try{const{data,error}=await sb.rpc('canaan_login',{p_name:name,p_pin:pin});if(error)throw error;
  const m=String(data||'').match(/^(ok|created):([0-9a-f]{48})$/);
  if(data==='wrong')return toast('קוד שגוי לכינוי הזה. אם זה לא החשבון שלך, בחר כינוי אחר');if(!m)return toast('פרטים לא תקינים');
  token=m[2];me='n:'+name;try{localStorage.setItem('hk_user',name);localStorage.setItem('hk_token',token)}catch(x){}toast(m[1]==='created'?'נוצר חשבון. ברוך הבא, '+name:'ברוך שובך, '+name);renderNet();loadLobby();
  if(pendingJoin){const c=pendingJoin;pendingJoin=null;join(c)}}catch(x){toast('ההתחברות נכשלה')}
}
async function loadLobby(){if(!sb||st||!me||!token)return;try{
 const{data,error}=await sb.rpc('canaan_list_games',{p_token:token});if(error)throw error;
 if(data&&data.err){lobbyDocs=lobbyDocs||[];if(!st)renderNet();return}
 lobbyDocs=Array.isArray(data)?data.map(d=>({id:d.id,status:d.status,s0:d.s0||'',s1:d.s1||'',s2:d.s2||'',s3:d.s3||'',n:+d.n===4?4:2})):[]}catch(e){lobbyDocs=lobbyDocs||[]}if(!st)renderNet()}
try{const n=localStorage.getItem('hk_user');token=localStorage.getItem('hk_token');me=n&&token?'n:'+n:null;if(!token)me=null}catch(e){me=null;token=null}
try{if(window.supabase)sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:false}})}catch(e){sb=null}
window.CK={get st(){return st},get busy(){return !!(BA||anim||pumping||aiBusy)},render:()=>render()};
renderNet();if(sb){loadLobby();lobbyTimer=setInterval(()=>{if(!st&&!document.hidden)loadLobby()},5000);
 const h=location.hash.slice(1).toUpperCase();if(/^[A-Z0-9]{5}$/.test(h)){if(me)join(h);else{pendingJoin=h;toast('התחבר כדי להצטרף למשחק '+h)}}}
}
