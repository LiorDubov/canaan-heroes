/* גיבורי כנען — דמויות מצוירות.
   drawUnit(ctx,cx,groundY,size,unitKey,teamColor,opts)
   מצייר דמות עם gradients וצל, פונה ימינה (opts.flip=true פונה שמאלה).
   opts: {flip, t (זמן, לקלע מסתובב), alpha, flash (0..1 הבזק אדום), glow (צבע הילה)} */
(function(){
const hx=h=>{h=String(h).replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');return[parseInt(h.slice(0,2),16)||0,parseInt(h.slice(2,4),16)||0,parseInt(h.slice(4,6),16)||0]};
function sh(c,a){const[r,g,b]=hx(c);const f=v=>Math.max(0,Math.min(255,Math.round(a>0?v+(255-v)*a:v*(1+a))));return`rgb(${f(r)},${f(g)},${f(b)})`}
function lg(x,c,x0,y0,x1,y1){const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,sh(c,.35));g.addColorStop(.5,c);g.addColorStop(1,sh(c,-.42));return g}
function rg(x,c,cx,cy,r){const g=x.createRadialGradient(cx-r*.35,cy-r*.4,r*.1,cx,cy,r);g.addColorStop(0,sh(c,.5));g.addColorStop(.6,c);g.addColorStop(1,sh(c,-.45));return g}
const SKIN='#d6a272',DARK='#3a2814',BRONZE='#b98a3e',WOOD='#7a5230',WHITE='#f1ece0';
function ell(x,cx,cy,rx,ry,fill,stroke,lw){x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,Math.PI*2);if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw||1.2;x.stroke()}}
function poly(x,p,fill,stroke,lw){x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.closePath();if(fill){x.fillStyle=fill;x.fill()}if(stroke){x.strokeStyle=stroke;x.lineWidth=lw||1.2;x.stroke()}}
function line(x,p,col,w){x.beginPath();x.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)x.lineTo(p[i],p[i+1]);x.strokeStyle=col;x.lineWidth=w;x.lineCap='round';x.lineJoin='round';x.stroke()}

/* אדם: רגליים, גוף (טוניקה או גלימה), ראש. קואורדינטות: קרקע ב-0, ראש בערך ב-72- */
function person(x,o){
 const s=o.skin||SKIN,w=o.broad||1;
 if(!o.robe){line(x,[-5*w,-30,-8*w,-3],sh(s,-.3),7*w);line(x,[5*w,-30,9*w,-3],s,7*w);ell(x,-9*w,-2,6,3,DARK);ell(x,10*w,-2,6,3,DARK)}
 const top=-62,bot=o.robe?-2:-27,bw=o.robe?19*w:14*w;
 x.beginPath();x.moveTo(-12*w,top+3);x.quadraticCurveTo(-16*w,(top+bot)/2,-bw,bot);x.lineTo(bw,bot);x.quadraticCurveTo(16*w,(top+bot)/2,12*w,top+3);x.quadraticCurveTo(0,top-3,-12*w,top+3);x.closePath();
 x.fillStyle=lg(x,o.col,-16*w,0,16*w,0);x.fill();x.strokeStyle=sh(o.col,-.6);x.lineWidth=1.2;x.stroke();
 if(o.bare){x.beginPath();x.moveTo(-12*w,top+3);x.quadraticCurveTo(-15*w,-45,-14*w,-36);x.lineTo(14*w,-36);x.quadraticCurveTo(15*w,-45,12*w,top+3);x.quadraticCurveTo(0,top-3,-12*w,top+3);x.fillStyle=lg(x,s,-16*w,0,16*w,0);x.fill();
  line(x,[-5*w,-52,0,-49,5*w,-52],sh(s,-.35),1.2);line(x,[0,-48,0,-38],sh(s,-.3),1)}
 if(o.stripe){x.fillStyle=o.stripe;x.fillRect(-bw+3,bot-10,bw*2-6,3);x.fillRect(-bw+4,bot-16,bw*2-8,2)}
 if(!o.robe&&!o.noBelt){x.fillStyle=o.belt||'#5e3f22';x.fillRect(-14*w,-36,28*w,5)}
 if(o.hairBack){x.fillStyle=o.hairBack;x.beginPath();x.moveTo(-6,-80);x.quadraticCurveTo(-18,-62,-14*w,-40);x.lineTo(-6,-46);x.quadraticCurveTo(-8,-60,0,-70);x.fill()}
 ell(x,0,-72,9.5,10.5,rg(x,s,0,-72,11),sh(s,-.5),.8);
 if(o.hair){x.fillStyle=o.hair;x.beginPath();x.ellipse(-1,-76,10.2,7.5,0,Math.PI*.95,Math.PI*2.02);x.fill()}
 if(o.beard){x.fillStyle=o.beard;x.beginPath();x.moveTo(-2,-68);x.quadraticCurveTo(6,-56,10,-67);x.quadraticCurveTo(5,-64,-2,-68);x.fill()}
 ell(x,4.8,-73,1.4,1.6,'#1e140a');
}
const arm=(x,sx,sy,ex,ey,c,w)=>{line(x,[sx,sy,ex,ey],c||SKIN,w||5.5);ell(x,ex,ey,3,3,c||SKIN)};
function helmet(x,col){x.fillStyle=rg(x,col,0,-78,12);x.beginPath();x.ellipse(0,-76,11,9,0,Math.PI,0);x.fill();x.fillRect(-11,-77,22,3)}
function headband(x,col){x.fillStyle=col;x.fillRect(-10,-79,20,3.5);line(x,[-9,-77,-15,-70],col,2)}
function roundShield(x,cx,cy,r,col){ell(x,cx,cy,r,r,rg(x,col,cx,cy,r),BRONZE,2.5);ell(x,cx,cy,r*.28,r*.28,rg(x,BRONZE,cx,cy,r*.3))}
function spear(x,x0,y0,x1,y1,tip){line(x,[x0,y0,x1,y1],WOOD,2.6);const a=Math.atan2(y1-y0,x1-x0),L=tip||9;x.save();x.translate(x1,y1);x.rotate(a);poly(x,[0,-3,L,0,0,3],rg(x,BRONZE,3,0,6),sh(BRONZE,-.4),.8);x.restore()}
function sword(x,hx_,hy,a,L){x.save();x.translate(hx_,hy);x.rotate(a);poly(x,[0,-1.8,L,0,0,1.8],'#d9d4c8','#7d776d',.8);x.fillStyle=BRONZE;x.fillRect(-2,-4,3,8);x.restore()}
function bow(x,cx,cy,r,pull){x.beginPath();x.arc(cx-r*.55,cy,r,-1.05,1.05);x.strokeStyle=WOOD;x.lineWidth=2.8;x.stroke();const ex=cx-r*.55+r*Math.cos(1.05),ey=r*Math.sin(1.05);line(x,[ex,cy-ey,cx-r*.55-(pull||0),cy,ex,cy+ey],'#efe6cf',.9)}
function quiver(x){x.save();x.translate(-11,-58);x.rotate(-.35);x.fillStyle=lg(x,'#8a5a2b',-4,0,4,0);x.fillRect(-4,-14,8,26);for(let i=0;i<3;i++)line(x,[-2+i*2,-14,-2+i*2,-20],'#efe6cf',1.2);x.restore()}
function camel(x,blanket){
 const c='#c79a5c';
 [[-20,-28],[-12,-28],[14,-28],[22,-28]].forEach(([lx,ly],i)=>line(x,[lx,ly,lx+(i%2?2:-1),-2],i<2?sh(c,-.25):c,5));
 ell(x,0,-36,30,13,lg(x,c,0,-50,0,-22));
 x.fillStyle=lg(x,c,0,-62,0,-40);x.beginPath();x.ellipse(-2,-46,15,13,0,Math.PI,0);x.fill();
 x.beginPath();x.moveTo(22,-42);x.quadraticCurveTo(36,-46,34,-66);x.lineTo(40,-68);x.quadraticCurveTo(44,-48,28,-32);x.closePath();x.fillStyle=lg(x,c,22,0,44,0);x.fill();
 ell(x,41,-69,9,5.5,rg(x,c,41,-69,9));ell(x,44,-71,1.2,1.2,'#1e140a');ell(x,36,-74,2,3,sh(c,-.3));
 line(x,[-30,-38,-36,-26],sh(c,-.3),2);
 poly(x,[-16,-48,12,-48,15,-32,-19,-32],lg(x,blanket,-19,0,15,0),sh(blanket,-.5),1);x.fillStyle=sh(blanket,.5);x.fillRect(-18,-35,32,2.5);
}
function rider(x,col,o){
 x.save();x.translate(-2,-50);x.scale(.72,.72);
 line(x,[2,-30,10,-6],sh(SKIN,-.2),6);
 const top=-62;x.beginPath();x.moveTo(-11,top+3);x.quadraticCurveTo(-14,-45,-12,-28);x.lineTo(12,-28);x.quadraticCurveTo(14,-45,11,top+3);x.quadraticCurveTo(0,top-3,-11,top+3);x.fillStyle=lg(x,col,-14,0,14,0);x.fill();
 ell(x,0,-72,9.5,10.5,rg(x,SKIN,0,-72,11));ell(x,4.8,-73,1.4,1.6,'#1e140a');
 if(o.helm)helmet(x,BRONZE);else{x.fillStyle=WHITE;x.beginPath();x.ellipse(0,-77,11,7,0,Math.PI,0);x.fill();line(x,[-9,-76,-16,-60],WHITE,4)}
 spear(x,-14,-20,30,-96,11);arm(x,8,-56,14,-50);
 x.restore();
}
function quad(x,o){ /* חיה על ארבע */
 const c=o.col;
 [[-o.l*.65,0],[-o.l*.4,0],[o.l*.4,0],[o.l*.62,0]].forEach(([lx],i)=>line(x,[lx,-o.h*.6,lx+(i%2?2:-1),-2],i%2?c:sh(c,-.3),o.leg));
 ell(x,0,-o.h,o.l,o.bh,lg(x,c,0,-o.h-o.bh,0,-o.h+o.bh));
}
const D={
 i1(x,c,o){const t=(o.t||0)*9;person(x,{col:c,hair:'#3b2412',beard:'#3b2412'});headband(x,sh(c,.5));
  const hx_=-12,hy=-84;arm(x,-8,-58,hx_,hy);const sx=hx_+Math.cos(t)*13,sy=hy+Math.sin(t)*6-4;line(x,[hx_,hy,sx,sy],'#cbb894',1.2);ell(x,sx,sy,3,3,rg(x,'#9a958a',sx,sy,3));
  ell(x,9,-34,4,5,lg(x,'#8a5a2b',5,0,13,0));arm(x,8,-58,10,-38)},
 i2(x,c){person(x,{col:c,beard:'#3b2412'});helmet(x,BRONZE);spear(x,16,-4,16,-104,10);arm(x,8,-58,16,-52);roundShield(x,6,-42,14,c)},
 i3(x,c){quiver(x);person(x,{col:c,hair:'#2f1d0e',beard:'#2f1d0e'});headband(x,sh(c,.45));bow(x,22,-52,20,0);arm(x,8,-58,13,-52);arm(x,-6,-58,4,-54)},
 i4(x,c){person(x,{col:WHITE,robe:1,stripe:c,beard:'#e7e0d2'});
  x.fillStyle=WHITE;x.beginPath();x.ellipse(0,-78,11,8,0,Math.PI,0);x.fill();x.fillStyle=sh(c,.2);x.fillRect(-10,-79,20,3);
  x.beginPath();x.moveTo(8,-69);x.quadraticCurveTo(20,-64,26,-76);x.quadraticCurveTo(29,-84,24,-90);x.lineTo(32,-90);x.quadraticCurveTo(36,-80,30,-70);x.quadraticCurveTo(22,-58,8,-65);x.closePath();
  x.fillStyle=lg(x,'#e2c99a',8,-90,34,-60);x.fill();x.strokeStyle='#8a6a3a';x.lineWidth=1;x.stroke();arm(x,8,-58,16,-66,WHITE,6)},
 i5(x,c){camel(x,c);rider(x,c,{})},
 i6(x,c){person(x,{col:c,bare:1,broad:1.35,hairBack:'#2b1708',hair:'#2b1708',beard:'#2b1708',belt:'#3a2814'});
  arm(x,-10,-58,-20,-86,SKIN,8);x.save();x.translate(-20,-88);x.rotate(-.5);x.fillStyle=lg(x,'#ece2c6',-4,0,4,0);x.beginPath();x.moveTo(-3,0);x.quadraticCurveTo(-6,-14,0,-24);x.lineTo(6,-22);x.quadraticCurveTo(2,-12,4,0);x.closePath();x.fill();x.strokeStyle='#9c8e6c';x.stroke();x.restore();
  arm(x,10,-58,16,-36,SKIN,8)},
 p1(x,c){person(x,{col:c});helmet(x,BRONZE);sword(x,18,-52,-1.1,22);arm(x,8,-58,18,-52);
  poly(x,[2,-60,20,-60,20,-20,2,-20],lg(x,c,2,0,20,0),BRONZE,2.2);line(x,[11,-58,11,-22],sh(c,.4),1.5)},
 p2(x,c){quiver(x);person(x,{col:c});helmet(x,sh(BRONZE,-.1));bow(x,22,-52,20,0);arm(x,8,-58,13,-52);arm(x,-6,-58,4,-54)},
 p3(x,c){person(x,{col:c,beard:'#3b2412'});
  for(let i=-4;i<=4;i++){const a=i*.17-Math.PI/2;x.save();x.translate(0,-80);x.rotate(a+Math.PI/2);ell(x,0,-9,2.6,10,i%2?'#f4efe2':sh(c,.55),'#9a8f7a',.6);x.restore()}
  x.fillStyle=BRONZE;x.fillRect(-11,-82,22,4);sword(x,18,-50,-.9,20);arm(x,8,-58,18,-50);roundShield(x,4,-40,11,sh(c,-.15))},
 p4(x,c){person(x,{col:sh(c,-.25),robe:1});
  x.strokeStyle=sh(c,.35);x.lineWidth=1;for(let r=0;r<4;r++)for(let k=-2;k<=2;k++){x.beginPath();x.arc(k*6+(r%2)*3,-52+r*9,3,0,Math.PI);x.stroke()}
  poly(x,[-9,-80,9,-80,4,-100,0,-104,-4,-100],lg(x,'#d8c79b',-9,0,9,0),'#7d6a40',1);poly(x,[0,-103,-6,-110,6,-110],'#d8c79b');
  line(x,[20,-2,20,-92],WOOD,2.6);for(let i=0;i<4;i++){ell(x,17,-92-i*5,2.4,4,'#e3b94a');ell(x,23,-92-i*5,2.4,4,'#e3b94a')}line(x,[20,-92,20,-112],'#c9a23a',1.4);arm(x,8,-58,20,-56)},
 p5(x,c){camel(x,c);rider(x,c,{helm:1})},
 p6(x,c){person(x,{col:c,broad:1.4,beard:'#2b1708'});
  x.fillStyle=lg(x,BRONZE,-18,0,18,0);x.beginPath();x.moveTo(-15,-58);x.lineTo(15,-58);x.lineTo(16,-34);x.lineTo(-16,-34);x.closePath();x.fill();
  x.strokeStyle=sh(BRONZE,-.4);x.lineWidth=.8;for(let r=0;r<4;r++)for(let k=-3;k<=3;k++){x.beginPath();x.arc(k*4.6+(r%2)*2.3,-55+r*6,2.3,0,Math.PI);x.stroke()}
  helmet(x,BRONZE);x.fillStyle=sh(c,.1);x.beginPath();x.moveTo(-10,-84);x.quadraticCurveTo(0,-100,12,-86);x.quadraticCurveTo(2,-92,-10,-84);x.fill();
  spear(x,22,-2,22,-118,14);arm(x,11,-58,22,-60,SKIN,7.5);ell(x,-14,-40,4,12,lg(x,BRONZE,-18,0,-10,0))},
 m1(x){const c='#837e74';line(x,[-22,-24,-34,-34],c,4);quad(x,{col:c,l:22,h:22,bh:9,leg:4.5});
  poly(x,[16,-32,30,-36,42,-28,30,-22,16,-20],lg(x,c,16,-36,16,-20));poly(x,[22,-34,24,-46,30,-36],sh(c,-.2));ell(x,32,-31,1.4,1.4,'#f6d64a');ell(x,42,-28,2,2,'#1e140a')},
 m2(x){person(x,{col:'#6d4a2c',belt:'#2b1d10'});
  x.fillStyle=lg(x,'#3e2d1d',-12,0,12,0);x.beginPath();x.moveTo(-12,-64);x.quadraticCurveTo(-14,-90,2,-86);x.quadraticCurveTo(14,-84,12,-66);x.lineTo(8,-74);x.quadraticCurveTo(0,-82,-6,-72);x.closePath();x.fill();
  x.fillStyle='#2b1d10';x.fillRect(-2,-71,12,4);sword(x,16,-44,-.6,13);arm(x,8,-58,16,-44)},
 m3(x){const c='#5a3e29';quad(x,{col:c,l:28,h:30,bh:17,leg:8});ell(x,28,-40,12,11,rg(x,c,28,-40,12));ell(x,22,-50,4,4,sh(c,-.2));ell(x,32,-50,4,4,sh(c,-.2));ell(x,37,-38,5,4,sh(c,.25));ell(x,40,-39,1.8,1.8,'#1e140a');ell(x,31,-43,1.3,1.3,'#1e140a')},
 m4(x){const c='#c99540';line(x,[-26,-26,-38,-14],c,3);ell(x,-39,-13,3.5,3.5,'#7a4a1a');quad(x,{col:c,l:26,h:24,bh:11,leg:5.5});
  ell(x,26,-36,15,15,rg(x,'#9a5a1e',26,-36,15));ell(x,30,-35,8.5,8,rg(x,c,30,-35,9));ell(x,33,-37,1.4,1.4,'#1e140a');ell(x,37,-32,2,1.5,'#4a2a10')}
};
const BIG={i6:1.15,p6:1.5};
window.drawUnit=function(ctx,cx,gy,size,key,teamColor,opts){
 opts=opts||{};let up=false;if(!D[key]&&/u$/.test(key)&&D[key.slice(0,-1)]){key=key.slice(0,-1);up=true}const f=D[key];if(!f)return;const k=size/100*(BIG[key]||1)*(up?1.1:1);
 if(up&&!opts.glow)opts={...opts,glow:'rgba(255,215,90,.32)'};
 ctx.save();ctx.globalAlpha*=opts.alpha==null?1:opts.alpha;
 ctx.fillStyle='rgba(0,0,0,.28)';ctx.beginPath();ctx.ellipse(cx,gy,size*.34*(BIG[key]||1),size*.08,0,0,Math.PI*2);ctx.fill();
 if(opts.glow){const g=ctx.createRadialGradient(cx,gy-size*.4,0,cx,gy-size*.4,size*.7);g.addColorStop(0,opts.glow);g.addColorStop(1,'rgba(255,220,90,0)');ctx.fillStyle=g;ctx.fillRect(cx-size*.8,gy-size*1.2,size*1.6,size*1.4)}
 ctx.translate(cx,gy);ctx.scale(opts.flip?-k:k,k);f(ctx,teamColor||'#777',opts);
 if(up){const y=key==='i5'||key==='p5'?-118:-104;ctx.fillStyle='#f2c230';ctx.strokeStyle='#7a5a10';ctx.lineWidth=1.2;ctx.beginPath();for(let i=0;i<10;i++){const r=i%2?4:9,a=-Math.PI/2+i*Math.PI/5;ctx.lineTo(Math.cos(a)*r,y+Math.sin(a)*r)}ctx.closePath();ctx.fill();ctx.stroke()}
 ctx.restore();
 if(opts.flash>0){ctx.save();const g=ctx.createRadialGradient(cx,gy-size*.4,0,cx,gy-size*.4,size*.55);g.addColorStop(0,`rgba(255,40,30,${.75*opts.flash})`);g.addColorStop(1,'rgba(255,40,30,0)');ctx.fillStyle=g;ctx.fillRect(cx-size*.6,gy-size,size*1.2,size*1.1);ctx.restore()}
};
window.UNIT_KEYS=Object.keys(D);
})();
