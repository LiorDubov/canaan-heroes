/* גיבורי כנען — גרפיקת המפה ותגי היחידות. בלי לוגיקת משחק ובלי DOM.
   GFX.terrain(ctx,{t,W,H,T,castles})      כל השטחים, מצויר פעם אחת ונשמר במטמון
   GFX.castle(ctx,T,px,py,col,team,alive)   עיר
   GFX.hero(ctx,T,px,py,col,team)           גיבור רוכב על גמל
   GFX.chip(ctx,cx,top,atk,def,fs,opts)     תג התקפה/הגנה
   GFX.hpBar(ctx,x,y,w,h,frac,segments,txt) מד חיים */
(function(){
const hash=(a,b,c=0)=>{let h=(a*374761393+b*668265263+c*1442695041)|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296};
const hx=h=>{h=String(h).replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[parseInt(h.slice(0,2),16)||0,parseInt(h.slice(2,4),16)||0,parseInt(h.slice(4,6),16)||0]};
const clamp=v=>Math.max(0,Math.min(255,Math.round(v)));
const tone=(c,a)=>{const[r,g,b]=hx(c),f=v=>clamp(a>0?v+(255-v)*a:v*(1+a));return`rgb(${f(r)},${f(g)},${f(b)})`};
const rgba=(c,a)=>{const[r,g,b]=hx(c);return`rgba(${r},${g},${b},${a})`};
const mix=(c1,c2,t)=>{const a=hx(c1),b=hx(c2);return`rgb(${clamp(a[0]+(b[0]-a[0])*t)},${clamp(a[1]+(b[1]-a[1])*t)},${clamp(a[2]+(b[2]-a[2])*t)})`};
const toHex=s=>{const m=/rgb\((\d+),(\d+),(\d+)\)/.exec(s);if(!m)return s;return'#'+[m[1],m[2],m[3]].map(v=>(+v).toString(16).padStart(2,'0')).join('')};
function ell(x,cx,cy,rx,ry,fill,stroke,lw){x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw||1;x.stroke()}}
function poly(x,p,fill,stroke,lw){x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw||1;x.stroke()}}
function seg(x,p,col,w){x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke();x.lineCap='butt'}
function hgrad(x,c,x0,x1){const g=x.createLinearGradient(x0,0,x1,0);g.addColorStop(0,tone(c,.32));g.addColorStop(.55,c);g.addColorStop(1,tone(c,-.4));return g}
function vgrad(x,c0,c1,y0,y1){const g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,c0);g.addColorStop(1,c1);return g}
function rgrad(x,c,cx,cy,r){const g=x.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,tone(c,.4));g.addColorStop(.6,c);g.addColorStop(1,tone(c,-.4));return g}
function rr(x,X,Y,w,h,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()}

/* ---------- trees and plants (ground point = cx,gy; s = height) ---------- */
function shade(x,cx,gy,s,k){ell(x,cx+s*.16,gy+s*.02,s*(k||.3),s*.09,'rgba(20,28,8,.30)')}
function cedar(x,cx,gy,s,r){shade(x,cx,gy,s,.32);x.fillStyle='#4a331d';x.fillRect(cx-s*.04,gy-s*.22,s*.08,s*.22);
 const tiers=3,dark=r>.5?'#2a4a2c':'#2f5232',lite=r>.5?'#5d8c3e':'#4f7f3c';
 for(let i=0;i<tiers;i++){const w=s*(.36-i*.08),y1=gy-s*(.14+i*.27),y0=y1-s*.36;
  const g=x.createLinearGradient(cx-w,0,cx+w,0);g.addColorStop(0,lite);g.addColorStop(.5,tone(lite,-.25));g.addColorStop(1,dark);
  poly(x,[cx,y0,cx+w,y1,cx+w*.2,y1-s*.03,cx-w*.2,y1-s*.03,cx-w,y1],g,'rgba(15,30,10,.5)',.8)}
}
function oak(x,cx,gy,s,r){shade(x,cx,gy,s,.36);seg(x,[cx,gy,cx-s*.02,gy-s*.28],'#5a3d22',s*.1);seg(x,[cx-s*.01,gy-s*.2,cx+s*.12,gy-s*.34],'#5a3d22',s*.045);
 const base=r>.5?'#5e8f3a':'#6a9a3e',cc=[[-.17,-.4,.21],[.17,-.42,.2],[0,-.58,.24],[-.02,-.38,.22]];
 cc.forEach(([dx,dy,rad],i)=>{ell(x,cx+dx*s,gy+dy*s,rad*s,rad*s*.9,rgrad(x,i===2?tone(base,.12):base,cx+dx*s,gy+dy*s,rad*s),'rgba(20,40,10,.35)',.7)})}
function olive(x,cx,gy,s,r){shade(x,cx,gy,s,.3);seg(x,[cx,gy,cx-s*.07,gy-s*.18,cx+s*.02,gy-s*.3],'#6b5b45',s*.1);seg(x,[cx-s*.02,gy-s*.15,cx+s*.1,gy-s*.28],'#6b5b45',s*.05);
 const c=r>.5?'#8fa064':'#7f9358';[[-.14,-.4,.17],[.13,-.38,.16],[0,-.5,.19],[.02,-.34,.16]].forEach(([dx,dy,rad],i)=>ell(x,cx+dx*s,gy+dy*s,rad*s,rad*s*.72,rgrad(x,i===2?tone(c,.15):c,cx+dx*s,gy+dy*s,rad*s),'rgba(40,50,20,.3)',.6))}
function palm(x,cx,gy,s,r){shade(x,cx,gy,s,.3);const lean=(r-.5)*s*.3;
 x.beginPath();x.moveTo(cx-s*.035,gy);x.quadraticCurveTo(cx+lean*.2,gy-s*.4,cx+lean-s*.025,gy-s*.8);x.lineTo(cx+lean+s*.025,gy-s*.8);x.quadraticCurveTo(cx+lean*.2+s*.05,gy-s*.4,cx+s*.035,gy);x.closePath();x.fillStyle=hgrad(x,'#8a6a45',cx-s*.04,cx+s*.04);x.fill();
 x.strokeStyle='rgba(50,30,10,.35)';x.lineWidth=.8;for(let i=1;i<6;i++){const yy=gy-s*.13*i,xx=cx+lean*(i/6)*(i/6)*1.1;x.beginPath();x.moveTo(xx-s*.03,yy);x.lineTo(xx+s*.03,yy-s*.02);x.stroke()}
 const tx=cx+lean,ty=gy-s*.8;
 for(let i=0;i<7;i++){const a=-Math.PI*.95+i*(Math.PI*.9/6),L=s*.4,ex=tx+Math.cos(a)*L,ey=ty+Math.sin(a)*L*.55+L*.28;
  x.beginPath();x.moveTo(tx,ty);x.quadraticCurveTo(tx+Math.cos(a)*L*.5,ty+Math.sin(a)*L*.8-s*.04,ex,ey);x.quadraticCurveTo(tx+Math.cos(a)*L*.5,ty+Math.sin(a)*L*.5,tx,ty+s*.02);x.fillStyle=i%2?'#3e7a2b':'#5a9a38';x.fill()}
 ell(x,tx,ty+s*.03,s*.045,s*.045,'#5a3d22')}
function bush(x,cx,gy,s,col){shade(x,cx,gy,s,.5);[[-.28,-.16,.26],[.26,-.14,.24],[0,-.3,.3]].forEach(([dx,dy,r],i)=>ell(x,cx+dx*s,gy+dy*s,r*s,r*s*.85,rgrad(x,i===2?tone(col,.1):col,cx+dx*s,gy+dy*s,r*s)))}
function rock(x,cx,gy,s,col){col=col||'#8d877b';ell(x,cx+s*.12,gy,s*.5,s*.12,'rgba(0,0,0,.2)');poly(x,[cx-s*.45,gy,cx-s*.3,gy-s*.34,cx+s*.05,gy-s*.5,cx+s*.4,gy-s*.28,cx+s*.5,gy],hgrad(x,col,cx-s*.5,cx+s*.5),'rgba(40,36,28,.5)',.7);
 poly(x,[cx-s*.3,gy-s*.34,cx+s*.05,gy-s*.5,cx+s*.1,gy-s*.34,cx-s*.1,gy-s*.22],'rgba(255,255,255,.22)')}
function dryShrub(x,cx,gy,s){x.strokeStyle='#8a7048';x.lineWidth=Math.max(.8,s*.05);x.lineCap='round';for(let i=0;i<6;i++){const a=-Math.PI/2+(i-2.5)*.38;x.beginPath();x.moveTo(cx,gy);x.quadraticCurveTo(cx+Math.cos(a)*s*.3,gy+Math.sin(a)*s*.35,cx+Math.cos(a)*s*.5,gy+Math.sin(a)*s*.62);x.stroke()}x.lineCap='butt';
 x.fillStyle='#a58a58';for(let i=0;i<5;i++)ell(x,cx+(i-2)*s*.14,gy-s*.5+Math.abs(i-2)*s*.06,s*.05,s*.04,'#a89060')}
function peak(x,cx,by,w,h,r,snow){
 ell(x,cx+w*.28,by+h*.02,w*.55,h*.1,'rgba(20,16,10,.32)');
 const j=(a)=>(hash(Math.round(cx*10),Math.round(by*10),a)-.5);
 const L=[cx-w/2,by,cx-w*.3,by-h*(.42+j(1)*.1),cx-w*.12,by-h*(.7+j(2)*.1),cx,by-h],
  Rg=[cx,by-h,cx+w*.14,by-h*(.74+j(3)*.1),cx+w*.28,by-h*(.46+j(4)*.1),cx+w/2,by];
 const lit=x.createLinearGradient(cx-w/2,by,cx,by-h);lit.addColorStop(0,'#a9a396');lit.addColorStop(1,'#d3cdc0');
 const dk=x.createLinearGradient(cx+w/2,by,cx,by-h);dk.addColorStop(0,'#5f594f');dk.addColorStop(1,'#8a8478');
 poly(x,[...L,cx+w*.04,by],lit,'rgba(40,34,26,.55)',.8);poly(x,[...Rg,cx+w*.04,by],dk,'rgba(40,34,26,.55)',.8);
 x.strokeStyle='rgba(50,44,36,.4)';x.lineWidth=.8;for(let i=0;i<3;i++){const t=.3+i*.2;x.beginPath();x.moveTo(cx+w*(.02+i*.02),by-h*t);x.lineTo(cx+w*(.18+i*.08),by-h*(t-.12));x.stroke()}
 x.strokeStyle='rgba(255,255,255,.25)';x.lineWidth=1;x.beginPath();x.moveTo(cx,by-h);x.lineTo(cx-w*.2,by-h*.35);x.stroke();
 if(snow){const sy=by-h*.66;poly(x,[cx,by-h,cx+w*.14,by-h*.74,cx+w*.09,sy+h*.04,cx+w*.04,by-h*.7,cx-w*.02,sy,cx-w*.08,by-h*.7,cx-w*.12,by-h*.7],'#f6f4ee');
  poly(x,[cx,by-h,cx+w*.14,by-h*.74,cx+w*.09,sy+h*.04,cx+w*.04,by-h*.7],'#cfd8e0')}
}

/* ---------- terrain ---------- */
const B={g:'#9bad58',s:'#dcc48f',f:'#7b9446',h:'#b9a965',w:'#3f86ad',m:'#86876a',r:'#9bad58'};
const PR={r:2,g:2,s:1,f:3,h:4,m:5};
const DIRS=[[0,-1],[1,0],[0,1],[-1,0]],DIAG=[[-1,-1],[1,-1],[1,1],[-1,1]];
function strip(x,px,py,T,d,w,col,a){let g0,g1,rx,ry,rw,rh;
 if(d===0){g0=[0,py];g1=[0,py+w];rx=px;ry=py;rw=T;rh=w}else if(d===1){g0=[px+T,0];g1=[px+T-w,0];rx=px+T-w;ry=py;rw=w;rh=T}
 else if(d===2){g0=[0,py+T];g1=[0,py+T-w];rx=px;ry=py+T-w;rw=T;rh=w}else{g0=[px,0];g1=[px+w,0];rx=px;ry=py;rw=w;rh=T}
 const g=x.createLinearGradient(g0[0],g0[1],g1[0],g1[1]);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));x.fillStyle=g;x.fillRect(rx,ry,rw,rh)}
let x;
function terrain(ctx,o){
 x=ctx;const{t,W,H,T}=o,castles=o.castles||[];
 const at=(i,j)=>i<0||j<0||i>=W||j>=H?null:t[j*W+i];
 const R=(i,j,k)=>hash(i,j,k);
 const wn8=(i,j)=>{let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&at(i+dx,j+dy)==='w')n++;return n};
 const wnO=(i,j)=>DIRS.reduce((n,[dx,dy])=>n+(at(i+dx,j+dy)==='w'?1:0),0);
 const land8=(i,j)=>{let n=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){const k=at(i+dx,j+dy);if((dx||dy)&&k&&k!=='w')n++}return n};
 const bridge=(i,j)=>at(i,j)==='r'&&((at(i,j-1)==='w'&&at(i,j+1)==='w')||(at(i-1,j)==='w'&&at(i+1,j)==='w'));
 /* 1. base colours with per-tile variation, water deepens away from the shore */
 for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){const k=at(tx,ty),px=tx*T,py=ty*T;let c;
  if(k==='w'||bridge(tx,ty))c=mix('#5fb0cf','#2a6894',Math.min(1,wn8(tx,ty)/8)*.9+(R(tx,ty,3)-.5)*.12);else c=tone(B[k],(R(tx,ty,1)-.5)*.045);
  x.fillStyle=c;x.fillRect(px,py,T+.6,T+.6)}
 /* 2. soft blotches that hide the tile grid */
 for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){const k=at(tx,ty);if(k==='w'||k==='m'||bridge(tx,ty))continue;const px=tx*T,py=ty*T;
  for(let i=0;i<2;i++){const cx=px+T*(.25+.5*R(tx,ty,40+i)),cy=py+T*(.25+.5*R(tx,ty,50+i)),rad=T*.62,light=i===0;
   const g=x.createRadialGradient(cx,cy,0,cx,cy,rad);g.addColorStop(0,light?'rgba(255,248,200,.2)':'rgba(40,50,10,.18)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-rad,cy-rad,rad*2,rad*2)}}
 /* 3. soft transitions between neighbouring terrains and shores */
 for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){const k0=at(tx,ty),k=k0==='r'?'g':k0,px=tx*T,py=ty*T;if(bridge(tx,ty))continue;
  DIRS.forEach(([dx,dy],d)=>{const n0=at(tx+dx,ty+dy);if(!n0)return;const n=n0==='r'?'g':n0;if(n===k)return;
   if(k!=='w'&&n==='w')strip(x,px,py,T,d,T*.3,'#cdb98a',.8);
   else if(k==='w'&&n!=='w'){strip(x,px,py,T,d,T*.45,'#8fd0dc',.7);x.strokeStyle='rgba(255,255,255,.55)';x.lineWidth=Math.max(1,T*.03);x.beginPath();
    const e=T*.1,s0=d===0||d===2?px:py;for(let i=0;i<=6;i++){const u=s0+T*i/6,wv=Math.sin(i*1.7+R(tx,ty,d)*6)*T*.025;let X,Y;if(d===0){X=u;Y=py+e+wv}else if(d===2){X=u;Y=py+T-e+wv}else if(d===1){X=px+T-e+wv;Y=u}else{X=px+e+wv;Y=u}if(i)x.lineTo(X,Y);else x.moveTo(X,Y)}x.stroke()}
   else if(k!=='w'&&n!=='w'&&PR[n]>PR[k])strip(x,px,py,T,d,n==='m'?T*.55:T*.36,B[n],.9)});
  DIAG.forEach(([dx,dy])=>{const n0=at(tx+dx,ty+dy);if(!n0)return;const n=n0==='r'?'g':n0;if(n===k)return;const a1=at(tx+dx,ty),a2=at(tx,ty+dy);if(a1&&a2&&(a1==='r'?'g':a1)===k&&(a2==='r'?'g':a2)===k){
   let col=null,a=.8;if(k!=='w'&&n==='w')col='#cdb98a';else if(k==='w'&&n!=='w'){col='#8fd0dc';a=.6}else if(k!=='w'&&n!=='w'&&PR[n]>PR[k])col=B[n];
   if(col){const cx=px+(dx>0?T:0),cy=py+(dy>0?T:0),rad=T*.36,g=x.createRadialGradient(cx,cy,0,cx,cy,rad);g.addColorStop(0,rgba(col,a));g.addColorStop(1,rgba(col,0));x.fillStyle=g;x.fillRect(dx>0?cx-rad:cx,dy>0?cy-rad:cy,rad,rad)}}})}
 /* 4. roads and bridges */
 const isC=(i,j)=>castles.some(c=>c[0]===i&&c[1]===j),arms=[],dots=[];
 for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){if(at(tx,ty)!=='r')continue;const br=bridge(tx,ty);let any=false;dots.push([tx,ty,br]);
  for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dy)continue;const nx=tx+dx,ny=ty+dy;if(at(nx,ny)==='r'||isC(nx,ny)){
   if(dx&&dy&&(at(tx+dx,ty)==='r'||at(tx,ty+dy)==='r'||isC(tx+dx,ty)||isC(tx,ty+dy)))continue;
   any=true;if(dy>0||(dy===0&&dx>0)||isC(nx,ny))arms.push([tx,ty,nx,ny,br||bridge(nx,ny)])}}}
 const C=(i)=>i*T+T/2;
 const pass=(wid,cNorm,cBr)=>{x.lineCap='round';arms.forEach(([a,b,c,d,br])=>{x.strokeStyle=br?cBr:cNorm;x.lineWidth=wid;x.beginPath();x.moveTo(C(a),C(b));x.lineTo(C(c),C(d));x.stroke()});dots.forEach(([a,b,br])=>{x.fillStyle=br?cBr:cNorm;x.beginPath();x.arc(C(a),C(b),wid/2,0,7);x.fill()});x.lineCap='butt'};
 pass(T*.44,'rgba(96,74,40,.45)','#3b2714');pass(T*.34,'#cdb280','#9a6c3c');pass(T*.22,'rgba(240,225,180,.35)','rgba(255,220,160,.18)');
 arms.forEach(([a,b,c,d,br])=>{if(!br)return;const dx=C(c)-C(a),dy=C(d)-C(b),L=Math.hypot(dx,dy),nx=-dy/L,ny=dx/L;x.strokeStyle='rgba(50,30,12,.55)';x.lineWidth=1;for(let i=1;i<6;i++){const u=i/6,X=C(a)+dx*u,Y=C(b)+dy*u;x.beginPath();x.moveTo(X-nx*T*.17,Y-ny*T*.17);x.lineTo(X+nx*T*.17,Y+ny*T*.17);x.stroke()}
  x.strokeStyle='#2a1a0c';x.lineWidth=Math.max(1.4,T*.04);[-1,1].forEach(sd=>{x.beginPath();x.moveTo(C(a)+nx*T*.19*sd,C(b)+ny*T*.19*sd);x.lineTo(C(c)+nx*T*.19*sd,C(d)+ny*T*.19*sd);x.stroke()})});
 dots.forEach(([a,b,br])=>{if(br)return;for(let i=0;i<4;i++){const X=C(a)+(R(a,b,60+i)-.5)*T*.5,Y=C(b)+(R(a,b,70+i)-.5)*T*.5;ell(x,X,Y,T*.035,T*.025,i%2?'#b89d6c':'#e6d3a6')}});
 /* 5. decorations row by row so lower rows overlap upper ones */
 for(let ty=0;ty<H;ty++)for(let tx=0;tx<W;tx++){const k=at(tx,ty),px=tx*T,py=ty*T,r1=R(tx,ty,5),r2=R(tx,ty,6),r3=R(tx,ty,7);if(bridge(tx,ty))continue;
  if(k==='g'||k==='r'){
   if(k==='g'){for(let i=0;i<4;i++){const gx=px+T*(.1+.8*R(tx,ty,80+i)),gy=py+T*(.25+.7*R(tx,ty,90+i));x.strokeStyle=i%2?'rgba(50,80,18,.45)':'rgba(190,210,100,.5)';x.lineWidth=1;x.beginPath();x.moveTo(gx,gy);x.lineTo(gx-1.5,gy-T*.08);x.moveTo(gx+2,gy);x.lineTo(gx+3,gy-T*.07);x.moveTo(gx+4,gy);x.lineTo(gx+6,gy-T*.06);x.stroke()}
    if(r1>.8){const cols=['#f4e27a','#f7f3ea','#e8798a','#a9c0ff'];for(let i=0;i<3;i++)ell(x,px+T*(.2+.6*R(tx,ty,100+i)),py+T*(.35+.5*R(tx,ty,110+i)),T*.028,T*.028,cols[(i+Math.floor(r2*4))%4])}
    if(r2>.9)bush(x,px+T*(.3+.4*r3),py+T*.82,T*.3,'#5e8a3a');else if(r3>.93)olive(x,px+T*(.3+.4*r1),py+T*.88,T*.55,r2);else if(r3>.88)rock(x,px+T*(.3+.4*r2),py+T*.85,T*.2)}
  }
  else if(k==='s'){
   x.lineWidth=Math.max(1,T*.025);for(let i=0;i<2;i++){const cx=px+T*(.1+.5*R(tx,ty,120+i)),cy=py+T*(.35+.5*R(tx,ty,130+i)),L=T*(.3+.25*R(tx,ty,140+i));x.strokeStyle='rgba(255,243,208,.55)';x.beginPath();x.moveTo(cx,cy);x.quadraticCurveTo(cx+L*.5,cy-T*.08,cx+L,cy);x.stroke();x.strokeStyle='rgba(150,110,50,.28)';x.beginPath();x.moveTo(cx,cy+T*.04);x.quadraticCurveTo(cx+L*.5,cy-T*.04,cx+L,cy+T*.04);x.stroke()}
   for(let i=0;i<4;i++)ell(x,px+T*R(tx,ty,150+i),py+T*(.2+.7*R(tx,ty,160+i)),T*.02,T*.015,'rgba(120,85,40,.35)');
   if(land8(tx,ty)<8&&wn8(tx,ty)>0&&r1>.4)palm(x,px+T*(.3+.4*r2),py+T*.9,T*.95,r3);else if(r1>.9)dryShrub(x,px+T*(.3+.4*r2),py+T*.85,T*.3);else if(r2>.93)rock(x,px+T*(.3+.4*r3),py+T*.85,T*.2,'#b9a98a')}
  else if(k==='w'){
   x.strokeStyle='rgba(255,255,255,.42)';x.lineWidth=Math.max(1,T*.03);for(let i=0;i<2;i++){const yy=py+T*(.3+i*.38+R(tx,ty,170+i)*.1),xx=px+T*(.12+R(tx,ty,180+i)*.3);x.beginPath();x.moveTo(xx,yy);x.quadraticCurveTo(xx+T*.12,yy-T*.07,xx+T*.24,yy);x.quadraticCurveTo(xx+T*.36,yy+T*.07,xx+T*.48,yy);x.stroke()}
   if(r1>.65){x.fillStyle='rgba(255,255,255,.7)';x.fillRect(px+T*(.2+.6*r2),py+T*(.2+.6*r3),2,2)}
   DIRS.forEach(([dx,dy],d)=>{const n=at(tx+dx,ty+dy);if(n&&n!=='w'&&n!=='m'&&R(tx,ty,190+d)>.72){const bx=d===1?px+T*.86:d===3?px+T*.14:px+T*(.3+.4*r2),by=d===0?py+T*.2:d===2?py+T*.92:py+T*(.5+.4*r3);
     for(let i=0;i<4;i++){const rx=bx+(i-1.5)*T*.045,h=T*(.2+.12*R(tx,ty,200+i));seg(x,[rx,by,rx+(i-1.5)*1.2,by-h],'#6f8a2e',Math.max(1,T*.025));if(i%2)ell(x,rx+(i-1.5)*1.2,by-h,T*.025,T*.05,'#6b4a26')}}})}
  else if(k==='f'){
   const n=T>=44?5:4,list=[];for(let i=0;i<n;i++)list.push({cx:px+T*(.14+.72*R(tx,ty,210+i)),gy:py+T*(.52+.43*R(tx,ty,220+i)),r:R(tx,ty,230+i),s:T*(.5+.2*R(tx,ty,240+i))});
   list.sort((a,b)=>a.gy-b.gy).forEach(q=>{if(q.r<.5)cedar(x,q.cx,q.gy,q.s,q.r*2);else if(q.r<.85)oak(x,q.cx,q.gy,q.s*.92,q.r);else olive(x,q.cx,q.gy,q.s*.9,q.r)})}
  else if(k==='h'){
   const nm=2;for(let i=0;i<nm;i++){const cx=px+T*(.3+i*.4+(R(tx,ty,250+i)-.5)*.1),gy=py+T*(.86+(i%2)*.05),rw=T*(.3+.08*R(tx,ty,260+i)),rh=T*(.34+.12*R(tx,ty,270+i));
    ell(x,cx+rw*.2,gy+2,rw*1.05,T*.07,'rgba(60,40,10,.25)');
    const g=x.createLinearGradient(cx-rw,gy-rh,cx+rw,gy);g.addColorStop(0,'#e3cd98');g.addColorStop(.55,'#c3a769');g.addColorStop(1,'#8f7745');x.beginPath();x.ellipse(cx,gy,rw,rh,0,Math.PI,0);x.closePath();x.fillStyle=g;x.fill();x.strokeStyle='rgba(90,66,24,.4)';x.lineWidth=.8;x.stroke();
    x.strokeStyle='rgba(255,246,210,.45)';x.lineWidth=1.2;x.beginPath();x.ellipse(cx,gy,rw*.86,rh*.86,0,Math.PI*1.08,Math.PI*1.55);x.stroke()}
   for(let i=0;i<3;i++){x.strokeStyle='rgba(95,110,40,.55)';x.lineWidth=1;const gx=px+T*(.15+.7*R(tx,ty,280+i)),gy2=py+T*(.55+.4*R(tx,ty,290+i));x.beginPath();x.moveTo(gx,gy2);x.lineTo(gx-2,gy2-T*.09);x.moveTo(gx+2,gy2);x.lineTo(gx+3,gy2-T*.08);x.stroke()}
   if(r1>.6)olive(x,px+T*(.25+.5*r2),py+T*.95,T*.6,r3);else if(r2>.7)rock(x,px+T*(.2+.6*r3),py+T*.93,T*.2,'#a39a86')}
  else if(k==='m'){
   let nm=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if((dx||dy)&&at(tx+dx,ty+dy)==='m')nm++;const k2=.62+.38*nm/8,np=r1>.4?2:1;
   for(let i=0;i<np;i++){const big=i===0,w=T*(big?.82+.3*r2:.55+.2*r3)*k2,h=T*(big?.85+.65*r3:.55+.35*r2)*k2,cx=px+T*(big?.3+.4*r1:(r1<.7?.74:.2)),by=py+T*(big?.93:.98);peak(x,cx,by,w,h,r1,h>T*1.0)}
   if(r2>.55)rock(x,px+T*(.15+.7*r3),py+T*.97,T*.2,'#9a9484')}
 }
 /* faint grid, light from the top-left, soft vignette */
 x.strokeStyle='rgba(0,0,0,.05)';x.lineWidth=1;for(let i=0;i<=W;i++){x.beginPath();x.moveTo(i*T,0);x.lineTo(i*T,H*T);x.stroke()}for(let j=0;j<=H;j++){x.beginPath();x.moveTo(0,j*T);x.lineTo(W*T,j*T);x.stroke()}
 const lg=x.createLinearGradient(0,0,W*T,H*T);lg.addColorStop(0,'rgba(255,240,190,.10)');lg.addColorStop(.5,'rgba(255,240,190,0)');lg.addColorStop(1,'rgba(30,20,0,.12)');x.fillStyle=lg;x.fillRect(0,0,W*T,H*T);
 const vg=x.createRadialGradient(W*T/2,H*T/2,Math.min(W,H)*T*.35,W*T/2,H*T/2,Math.max(W,H)*T*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(30,18,4,.22)');x.fillStyle=vg;x.fillRect(0,0,W*T,H*T);
}

/* ---------- castle ---------- */
/* menorah: seven branches, drawn with the current stroke/fill colour; r = half height */
function menorah(c,cx,cy,r){
 c.save();c.lineCap='round';c.lineJoin='round';const lw=Math.max(.9,r*.2);c.lineWidth=lw;
 c.beginPath();c.moveTo(cx,cy+r*.9);c.lineTo(cx,cy-r*.75);
 for(let i=1;i<=3;i++)for(const d of[-1,1]){const x=cx+d*i*r*.36;c.moveTo(cx,cy+r*.5);c.quadraticCurveTo(x,cy+r*.58,x,cy-r*.55)}
 c.moveTo(cx-r*.42,cy+r*.9);c.lineTo(cx+r*.42,cy+r*.9);c.stroke();
 for(let i=-3;i<=3;i++){const x=cx+i*r*.36,y=i===0?cy-r*.85:cy-r*.68;c.beginPath();c.arc(x,y,Math.max(.7,r*.13),0,7);c.fill()}
 c.restore()}
/* Dagon fish emblem, drawn with the current fill colour; r = half length */
function fish(c,cx,cy,r){
 c.save();c.beginPath();c.moveTo(cx-r,cy);c.quadraticCurveTo(cx-r*.2,cy-r*.7,cx+r*.55,cy);c.quadraticCurveTo(cx-r*.2,cy+r*.7,cx-r,cy);c.closePath();c.fill();
 c.beginPath();c.moveTo(cx+r*.45,cy);c.lineTo(cx+r*1.05,cy-r*.5);c.lineTo(cx+r*.9,cy);c.lineTo(cx+r*1.05,cy+r*.5);c.closePath();c.fill();
 c.beginPath();c.moveTo(cx-r*.2,cy-r*.45);c.lineTo(cx,cy-r*.85);c.lineTo(cx+r*.25,cy-r*.4);c.closePath();c.fill();
 c.fillStyle='rgba(30,10,5,.75)';c.beginPath();c.arc(cx-r*.55,cy-r*.08,Math.max(.6,r*.09),0,7);c.fill();c.restore()}
/* Sea Peoples feather crown; (cx,cy) = top of the head */
function plumes(c,cx,cy,r){
 const cols=['#b3342b','#f7efdc','#2a2a2a'];
 for(let i=-3;i<=3;i++){const a=i*.28,x1=cx+Math.sin(a)*r,y1=cy-Math.cos(a)*r;c.beginPath();c.moveTo(cx+i*r*.1,cy);c.lineTo(x1-r*.09,y1);c.lineTo(x1+r*.09,y1);c.closePath();c.fillStyle=cols[Math.abs(i)%3];c.fill();c.strokeStyle='rgba(30,10,5,.55)';c.lineWidth=.6;c.stroke()}
 c.fillStyle='#8a2a20';c.fillRect(cx-r*.38,cy-1,r*.76,r*.16)}
function castle(c,T,px,py,col,team,alive){
 const X=f=>px+T*f,Y=f=>py+T*f;
 c.fillStyle='rgba(0,0,0,.3)';c.beginPath();c.ellipse(X(.56),Y(.92),T*.56,T*.12,0,0,7);c.fill();
 const mg=c.createLinearGradient(0,Y(.78),0,Y(1));mg.addColorStop(0,'#a09066');mg.addColorStop(1,'#6f6040');c.fillStyle=mg;c.beginPath();c.ellipse(X(.5),Y(.9),T*.52,T*.12,0,0,7);c.fill();
 const stone=(xa,ya,xb,yb,base)=>{const w=xb-xa;c.fillStyle=hgrad(c,base||'#dccb9c',xa,xb);c.fillRect(xa,ya,w,yb-ya);c.strokeStyle='rgba(70,52,28,.55)';c.lineWidth=1;c.strokeRect(xa,ya,w,yb-ya);
  c.strokeStyle='rgba(90,70,40,.3)';const rows=Math.max(2,Math.round((yb-ya)/(T*.11)));for(let i=1;i<rows;i++){const yy=ya+(yb-ya)*i/rows;c.beginPath();c.moveTo(xa,yy);c.lineTo(xb,yy);c.stroke();for(let j=0;j<3;j++){const bx=xa+w*((j+(i%2?.3:.7))/3);c.beginPath();c.moveTo(bx,yy);c.lineTo(bx,yy+(yb-ya)/rows);c.stroke()}}};
 const merlons=(xa,xb,y,n)=>{const w=(xb-xa)/(n*2-1);c.fillStyle=hgrad(c,'#d2c090',xa,xb);for(let i=0;i<n;i++){c.fillRect(xa+i*2*w,y,w,T*.07);c.strokeStyle='rgba(70,52,28,.55)';c.strokeRect(xa+i*2*w,y,w,T*.07)}};
 /* keep */
 stone(X(.24),Y(.42),X(.76),Y(.9));merlons(X(.24),X(.76),Y(.35),5);
 /* towers */
 for(const[xa,xb]of[[.03,.27],[.73,.97]]){stone(X(xa),Y(.24),X(xb),Y(.9),'#cfbc8a');
  if(team===0){merlons(X(xa),X(xb),Y(.17),3);c.fillStyle=col;c.fillRect(X(xa+.02),Y(.28),T*.2,T*.06);c.fillStyle='rgba(255,255,255,.35)';c.fillRect(X(xa+.02),Y(.28),T*.2,T*.015)}
  else{const gg=c.createLinearGradient(X(xa-.03),0,X(xb+.03),0);gg.addColorStop(0,tone(col,.3));gg.addColorStop(.55,col);gg.addColorStop(1,tone(col,-.45));poly(c,[X(xa-.04),Y(.26),X((xa+xb)/2),Y(-.02),X(xb+.04),Y(.26)],gg,'rgba(40,10,6,.6)',1);ell(c,X((xa+xb)/2),Y(-.03),T*.025,T*.025,'#e8b923')}
  if(alive){c.fillStyle='#ffd978';c.fillRect(X((xa+xb)/2)-1.5,Y(.46),3,T*.12);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(X((xa+xb)/2)-1.5,Y(.46),3,1.5)}}
 /* gate */
 c.fillStyle='#24160a';c.beginPath();c.moveTo(X(.4),Y(.9));c.lineTo(X(.4),Y(.7));c.arc(X(.5),Y(.7),T*.1,Math.PI,0);c.lineTo(X(.6),Y(.9));c.closePath();c.fill();
 c.strokeStyle='rgba(180,140,70,.7)';c.lineWidth=1;for(let i=1;i<4;i++){c.beginPath();c.moveTo(X(.4+i*.05),Y(.7));c.lineTo(X(.4+i*.05),Y(.9));c.stroke()}c.beginPath();c.moveTo(X(.4),Y(.8));c.lineTo(X(.6),Y(.8));c.stroke();
 if(alive){for(const wx of[.32,.68]){c.fillStyle='#ffd978';c.fillRect(X(wx)-1.5,Y(.55),3,T*.1);c.fillStyle='rgba(0,0,0,.5)';c.fillRect(X(wx)-1.5,Y(.55),3,1.5)}}
 /* banner */
 if(alive){const bx=X(.5),by0=Y(.35),by1=Y(-.2);c.strokeStyle='#3a2814';c.lineWidth=Math.max(1.5,T*.035);c.beginPath();c.moveTo(bx,by0);c.lineTo(bx,by1);c.stroke();ell(c,bx,by1,T*.025,T*.025,'#e8b923');
  const fw=T*.34,fh=T*.22,fy=by1+T*.04;c.beginPath();c.moveTo(bx,fy);c.quadraticCurveTo(bx+fw*.4,fy-fh*.2,bx+fw*.7,fy+fh*.1);c.quadraticCurveTo(bx+fw*.9,fy+fh*.3,bx+fw,fy+fh*.2);c.lineTo(bx+fw,fy+fh*.8);c.quadraticCurveTo(bx+fw*.7,fy+fh*.7,bx+fw*.45,fy+fh*.95);c.quadraticCurveTo(bx+fw*.2,fy+fh*1.05,bx,fy+fh);c.closePath();c.fillStyle=c.createLinearGradient(bx,0,bx+fw,0);
  const bg=c.createLinearGradient(bx,0,bx+fw,0);bg.addColorStop(0,tone(col,.2));bg.addColorStop(1,tone(col,-.3));c.fillStyle=bg;c.fill();c.strokeStyle='rgba(20,10,5,.5)';c.lineWidth=.8;c.stroke();
  if(team===0){c.fillStyle='#f7efdc';c.fillRect(bx+fw*.06,fy+fh*.2,fw*.86,fh*.06);c.fillRect(bx+fw*.06,fy+fh*.72,fw*.86,fh*.06)}else{c.strokeStyle='#1c1410';c.lineWidth=Math.max(.8,T*.02);c.beginPath();for(let i=0;i<=6;i++){const zx=bx+fw*(.08+i*.14),zy=fy+fh*(i%2?.3:.18);i?c.lineTo(zx,zy):c.moveTo(zx,zy)}c.stroke();c.beginPath();for(let i=0;i<=6;i++){const zx=bx+fw*(.08+i*.14),zy=fy+fh*(i%2?.82:.7);i?c.lineTo(zx,zy):c.moveTo(zx,zy)}c.stroke()}
  c.strokeStyle='#f7efdc';c.fillStyle='#f7efdc';c.lineWidth=Math.max(1,T*.028);const ex=bx+fw*.52,ey=fy+fh*.52;
  if(team===0){menorah(c,ex,ey,fh*.34)}else{fish(c,ex,ey,fh*.3)}}
 else{c.fillStyle='rgba(18,10,6,.5)';c.fillRect(X(.02),Y(.1),T*.96,T*.82);c.strokeStyle='rgba(0,0,0,.6)';c.lineWidth=1.2;c.beginPath();c.moveTo(X(.3),Y(.4));c.lineTo(X(.38),Y(.62));c.lineTo(X(.33),Y(.88));c.moveTo(X(.7),Y(.3));c.lineTo(X(.62),Y(.55));c.stroke();
  for(let i=0;i<3;i++){const g=c.createRadialGradient(X(.5+i*.06),Y(.1-i*.12),0,X(.5+i*.06),Y(.1-i*.12),T*.2);g.addColorStop(0,'rgba(60,60,60,.55)');g.addColorStop(1,'rgba(60,60,60,0)');c.fillStyle=g;c.fillRect(X(.2),Y(-.3),T*.7,T*.6)}}
}

/* ---------- hero: a rider on a camel ---------- */
function hero(c,T,px,py,col,team){
 c.save();c.translate(px+T*.5,py+T*.92);const s=T/118;c.scale(team===1?-s:s,s);
 ell(c,2,0,38,6,'rgba(20,14,4,.3)');
 const leg=(x0,y0,x1,y1,col2)=>{seg(c,[x0,y0,(x0+x1)/2+2,(y0+y1)/2,x1,y1],col2,6.5);ell(c,x1,y1+1,5,2.6,'#3a2a18')};
 leg(-22,-28,-26,-3,'#a07640');leg(-10,-28,-12,-3,'#a07640');leg(14,-28,18,-3,'#c39458');leg(26,-30,32,-3,'#c39458');
 const bodyG=vgrad(c,'#e0b878','#a47a42',-50,-20);
 seg(c,[-30,-36,-36,-34],'#a07640',4);ell(c,-37,-33,2.5,5,'#6b4a26');
 ell(c,0,-34,32,14,bodyG,'rgba(70,45,15,.5)',1);
 ell(c,-8,-49,11,10,bodyG,'rgba(70,45,15,.45)',1);
 seg(c,[24,-40,34,-52,42,-66],'#c99a5b',10);seg(c,[24,-40,34,-52,42,-66],'rgba(255,230,180,.25)',3.5);
 c.save();c.translate(49,-68);c.rotate(.28);ell(c,0,0,10,5.6,hgrad(c,'#d3a463',-10,10),'rgba(70,45,15,.5)',1);ell(c,8,1,3.4,3.1,'#b98a4e');ell(c,9,.5,.9,.9,'#2a1c10');ell(c,-4,-4,1.5,1.5,'#1e140a');c.restore();
 poly(c,[40,-72,44,-79,46,-72],'#a07640');
 /* saddle blanket */
 const bl=c.createLinearGradient(-22,0,8,0);bl.addColorStop(0,tone(col,.25));bl.addColorStop(1,tone(col,-.3));
 poly(c,[-23,-46,6,-46,10,-26,-27,-26],bl,'rgba(20,10,5,.5)',1);c.strokeStyle='#e8c870';c.lineWidth=1.6;c.beginPath();c.moveTo(-26,-28);c.lineTo(9,-28);c.stroke();
 for(let i=0;i<7;i++){seg(c,[-26+i*5.4,-26,-26+i*5.4,-21],'#e8c870',1.2)}
 /* rider */
 seg(c,[-8,-52,-1,-38],tone(col,-.35),6);ell(c,-1,-37,3.6,2.4,'#3a2a18');
 poly(c,[-16,-58,-14,-80,2,-80,4,-52],'rgba(0,0,0,.18)');
 const cl=c.createLinearGradient(-18,0,6,0);cl.addColorStop(0,tone(col,.2));cl.addColorStop(1,tone(col,-.35));
 poly(c,[-19,-48,-13,-78,1,-80,5,-50],cl,'rgba(20,10,5,.5)',1);
 const tun=c.createLinearGradient(-12,0,4,0);tun.addColorStop(0,'#fbf6ea');tun.addColorStop(1,'#cfc7b2');
 poly(c,[-12,-52,-10,-76,0,-76,2,-52],tun,'rgba(60,50,30,.5)',.8);c.fillStyle='#5a3d22';c.fillRect(-12,-60,14,3);
 seg(c,[-3,-70,8,-68],'#d6a272',4.5);ell(c,9,-68,2.8,2.8,'#d6a272');
 ell(c,-6,-86,6.6,7,rgrad(c,'#d6a272',-6,-86,7),'rgba(60,35,10,.55)',.8);
 if(team===1){plumes(c,-6,-91,13)}else{c.beginPath();c.ellipse(-6,-90,8,5.5,0,Math.PI*.95,Math.PI*2.05);c.fillStyle='#f6f1e4';c.fill();c.strokeStyle='rgba(60,50,30,.5)';c.lineWidth=.8;c.stroke();
 c.fillStyle=col;c.fillRect(-14,-89,16,2.6);seg(c,[-13,-88,-19,-80],'#f6f1e4',3);}
 ell(c,-3,-86,1,1.1,'#1e140a');
 /* spear and pennant */
 seg(c,[9,-40,9,-128],'#7a5230',2.6);poly(c,[9,-136,6,-127,12,-127],'#d9b45a','rgba(90,60,10,.6)',.8);
 const pg=c.createLinearGradient(9,0,36,0);pg.addColorStop(0,tone(col,.25));pg.addColorStop(1,tone(col,-.3));
 c.beginPath();c.moveTo(9,-126);c.quadraticCurveTo(22,-131,36,-123);c.quadraticCurveTo(26,-118,36,-110);c.quadraticCurveTo(22,-112,9,-108);c.closePath();c.fillStyle=pg;c.fill();c.strokeStyle='rgba(20,10,5,.5)';c.lineWidth=.8;c.stroke();
 c.fillStyle='#f7efdc';c.strokeStyle='#f7efdc';c.lineWidth=1.4;if(team===0){menorah(c,20,-117.5,6.2)}else{fish(c,19,-117.5,5.2)}
 c.restore();
}

/* ---------- unit plates ---------- */
function swordIcon(c,cx,cy,s,col){c.save();c.translate(cx,cy);c.rotate(-Math.PI/4);c.fillStyle=col;c.fillRect(-s*.07,-s*.46,s*.14,s*.74);c.beginPath();c.moveTo(-s*.07,-s*.46);c.lineTo(0,-s*.62);c.lineTo(s*.07,-s*.46);c.fill();c.fillRect(-s*.25,s*.17,s*.5,s*.09);c.fillRect(-s*.045,s*.26,s*.09,s*.22);c.restore()}
function shieldIcon(c,cx,cy,s,col){c.beginPath();c.moveTo(cx-s*.4,cy-s*.42);c.lineTo(cx+s*.4,cy-s*.42);c.lineTo(cx+s*.4,cy+s*.05);c.quadraticCurveTo(cx+s*.4,cy+s*.38,cx,cy+s*.52);c.quadraticCurveTo(cx-s*.4,cy+s*.38,cx-s*.4,cy+s*.05);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=.8;c.stroke()}
function chip(c,cx,top,a,d,fs,o){o=o||{};
 c.save();c.direction='ltr';c.textAlign='left';c.textBaseline='middle';c.font=`800 ${fs}px Heebo,sans-serif`;
 const sa=String(a),sd=String(d),ic=fs*1.05,pad=fs*.34,gap=fs*.22,sep=fs*.42,wa=c.measureText(sa).width,wd=c.measureText(sd).width,w=pad+ic+gap+wa+sep+ic+gap+wd+pad,h=fs*1.38,X=cx-w/2;
 rr(c,X,top,w,h,h*.45);c.fillStyle=o.bg||'rgba(24,15,7,.76)';c.fill();c.strokeStyle='rgba(255,236,190,.3)';c.lineWidth=1;c.stroke();
 const my=top+h/2+.5;let q=X+pad;
 swordIcon(c,q+ic/2,my,ic,'#ffb15c');q+=ic+gap;c.fillStyle=o.ac||'#fff';c.fillText(sa,q,my+.5);q+=wa+sep;
 shieldIcon(c,q+ic/2,my,ic,'#7db4ff');q+=ic+gap;c.fillStyle=o.dc||'#fff';c.fillText(sd,q,my+.5);c.restore();return{w,h}}
function hpBar(c,X,Y,w,h,frac,segs,txt){
 frac=Math.max(0,Math.min(1,frac));rr(c,X,Y,w,h,h/2);c.fillStyle='rgba(20,12,6,.88)';c.fill();
 const iw=w-2,ih=h-2;
 if(frac>0){const col=frac>.6?['#9bee72','#3f9f3a']:frac>.3?['#ffe27a','#d9a021']:['#ff8f78','#c4301f'],g=c.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,col[0]);g.addColorStop(1,col[1]);
  c.save();rr(c,X+1,Y+1,iw,ih,ih/2);c.clip();c.fillStyle=g;c.fillRect(X+1,Y+1,Math.max(ih,iw*frac),ih);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(X+1,Y+1,Math.max(ih,iw*frac),ih*.38);c.restore()}
 if(segs>1&&segs<=14){c.strokeStyle='rgba(0,0,0,.5)';c.lineWidth=1;for(let i=1;i<segs;i++){const lx=X+1+iw*i/segs;c.beginPath();c.moveTo(lx,Y+1);c.lineTo(lx,Y+h-1);c.stroke()}}
 rr(c,X,Y,w,h,h/2);c.strokeStyle='rgba(255,240,200,.4)';c.lineWidth=1;c.stroke();
 if(txt!=null){c.save();c.direction='ltr';c.textAlign='center';c.textBaseline='middle';c.font=`800 ${Math.max(7,Math.round(h*.78))}px Heebo,sans-serif`;c.lineWidth=2.4;c.strokeStyle='rgba(15,8,2,.9)';c.fillStyle='#fff';c.strokeText(String(txt),X+w/2,Y+h/2+.5);c.fillText(String(txt),X+w/2,Y+h/2+.5);c.restore()}}

const G={menorah,terrain,castle,hero,chip,hpBar,swordIcon,shieldIcon,tone,rgba};
if(typeof window!=='undefined')window.GFX=G;
if(typeof module!=='undefined')module.exports=G;
})();
