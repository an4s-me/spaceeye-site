/* The observatory: the real sky over Baghdad at this moment, with our own work set in it as cyan constellations.
   The list under the sky is the source: every link there becomes a star here. */
import {D,R,$,$$,RM,mqPhone,mqFine,clamp,lerp,eIO,rng,t,EN,go,seen,onResize,opened,arrived} from './core.js';
import {lids} from './eye.js';
import {RAD,days,lst,vec,local,azalt,sun,moon,planet} from './sky.js';

const LIGHT='#F2F5FA',CYAN='#00D9FF',TAU=Math.PI*2;
const sec=$('.obs'),cv=$('.obs-c'),c=cv.getContext('2d');

/* ---------- our constellations: where each one hangs, its stars (degrees from its centre) and its lines ---------- */
const orbit=[];for(let i=0;i<8;i++){const a=i*TAU/8+.2,x=13*Math.cos(a),y=5.4*Math.sin(a);orbit.push([x*.82-y*.57,x*.57+y*.82]);}
const SHAPE={
  phys:{az:180,alt:27,p:orbit,l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0]]},
  reels:{az:233,alt:27,p:[[-8.5,10],[-8.5,0],[-8.5,-10],[-2,-6.4],[4.4,-3.1],[10.5,0],[4.4,3.1],[-2,6.4]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,0]]},
  sites:{az:286,alt:28,p:[[-6,11],[-6,-6.6],[-1.8,-2.9],[1.4,-10.4],[4.8,-8.9],[1.7,-1.7],[7.4,-1.3]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,0]]},
  math:{az:338,alt:27,p:[[-10.5,9],[-5.6,-3.4],[0,-8.4],[5.6,-3.4],[10.5,9],[0,-1.6]],l:[[0,1],[1,2],[2,3],[3,4],[5,2]]},
  ger:{az:18,alt:30,p:[[0,0]],l:[]},
  bio:{az:58,alt:28,p:[[0,-11],[-5.4,-5],[-6.6,3],[0,11],[6.6,3],[5.4,-5],[0,0]],l:[[0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[0,6],[6,3]]},
  phen:{az:115,alt:28,p:[[0,10],[-8,10],[8,10],[3.2,1],[6.6,-9]],l:[[1,0],[0,2],[0,3],[3,4]]}
};
const dir=(az,alt)=>[Math.sin(az*RAD)*Math.cos(alt*RAD),Math.cos(az*RAD)*Math.cos(alt*RAD),Math.sin(alt*RAD)];
const basis=(az,alt)=>({f:dir(az,alt),r:[Math.cos(az*RAD),-Math.sin(az*RAD),0],u:[-Math.sin(az*RAD)*Math.sin(alt*RAD),-Math.cos(az*RAD)*Math.sin(alt*RAD),Math.cos(alt*RAD)]});
const W=[],G=[];
$$('.wl-g').forEach(g=>{
  const k=g.dataset.c,s=SHAPE[k],b=basis(s.az,s.alt),at=W.length,grp={k,s,at,name:$('h3',g).firstChild.textContent.trim(),v:b.f};
  $$('.wl-a',g).forEach((a,i)=>{
    const o=s.p[i]||[i*3,-13],x=Math.tan(o[0]*RAD),y=Math.tan(o[1]*RAD),p=[0,1,2].map(j=>b.f[j]+x*b.r[j]+y*b.u[j]),n=Math.hypot(...p);
    W.push({a,g:grp,v:p.map(q=>q/n),t:$('b',a).textContent.trim(),s:$('small',a).textContent.trim(),img:a.dataset.img,o:0,ph:i*1.7});
  });
  G.push(grp);
});

/* ---------- the skyline on the horizon ---------- */
const land=[],palms=[];
{const r=rng(1258);for(let az=0;az<360;){const w=1.4+r()*3.4,h=r()<.24?.25:.5+r()*r()*2.5;land.push([az,h],[Math.min(360,az+w),h]);if(r()<.2)palms.push([az+w*.5,h,1.6+r()*1.5,r()]);az+=w;}}

/* ---------- view ---------- */
const V={az:206,alt:21,fov:66},K={az:0,alt:0,fov:0,az0:0,alt0:0,fov0:0,t:1,ms:1};
let w=0,h=0,dpr=1,cx=0,cy=0,sc=1,F=null,vis=false,run=false,last=0,clock=0,shift=0,drag=null,dragged=false,vel=0,tour=!RM,tourAt=0,foc=-1,ptr=null,S=null,meteor=null,meteorAt=0,intro=RM?1:0,base=Date.now();
const size=()=>{const b=sec.getBoundingClientRect();w=b.width;h=cv.clientHeight||b.height;dpr=Math.min(devicePixelRatio||1,mqPhone.matches?1.75:1.75);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cx=w*(w<980?.5:EN?.58:.42);cy=h*.5;boxes();};
const aim=()=>{F=basis(V.az,V.alt);sc=(Math.min(h,w*1.35)/2)/(2*Math.tan(V.fov*RAD/4));};
const pj=p=>{const z=p[0]*F.f[0]+p[1]*F.f[1]+p[2]*F.f[2];if(z<-.25)return null;const k=2*sc/(1+z);return[cx+(p[0]*F.r[0]+p[1]*F.r[1])*k,cy-(p[0]*F.u[0]+p[1]*F.u[1]+p[2]*F.u[2])*k,z];};
const inside=(q,m=40)=>q&&q[0]>-m&&q[0]<w+m&&q[1]>-m&&q[1]<h+m;
const turn=(a,b)=>((b-a)%360+540)%360-180;
function fly(az,alt,fov,ms=1500){K.az0=V.az;K.alt0=V.alt;K.fov0=V.fov;K.az=V.az+turn(V.az,az);K.alt=alt;K.fov=fov;K.t=0;K.ms=RM?1:ms;vel=0;kick();}
const home=()=>mqPhone.matches?60:60,close=()=>mqPhone.matches?54:58;

/* ---------- the card ---------- */
const card=$('.obs-card'),cK=$('.obs-k',card),cT=$('.obs-t',card),cS=$('.obs-s',card),cA=$('.obs-a',card),chips=$$('.obs-ch button'),live=$('.obs-live');
function focus(i,say){
  if(i===foc)return;foc=i;
  if(i<0)return;
  const x=W[i];cK.textContent=x.g.name;cT.textContent=x.t;cS.textContent=x.s;cA.href=x.a.href;card.classList.add('on');
  chips.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.c===x.g.k)));
  if(say)live.textContent=x.g.name+'، '+x.t+'، '+x.s;
  if(!x.im&&x.img){x.im=new Image();x.im.decoding='async';x.im.onload=()=>{x.ok=true;kick();};x.im.src=x.img;}
}
const visit=(i,say,ms)=>{const x=W[(i+W.length)%W.length],a=azalt(x.v);focus((i+W.length)%W.length,say);fly(a[0],clamp(lerp(a[1],23,.62)-1.5,14,60),close(),ms);};
const stop=()=>{tour=false;sec.classList.remove('touring');};

/* ---------- drawing ---------- */
const TINT=bv=>bv<0?'#b9cdff':bv<.35?'#e6edff':bv<.75?'#fffaf0':bv<1.25?'#ffe3c0':'#ffc9a0';
function eyeAt(x,q,now){
  const o=x.o;if(o<.02)return;
  const L=clamp(Math.min(w,h)*.155,62,128),H=L*.62*eIO(Math.min(1,o));
  c.save();c.translate(q[0],q[1]);
  c.globalAlpha=.55*o;c.strokeStyle=LIGHT;c.lineWidth=1;[90.8,35.65,-35.82].forEach(a=>{c.save();c.rotate(a*RAD);c.beginPath();c.ellipse(0,0,L*.95,L*.39,0,0,TAU);c.stroke();c.restore();});
  c.globalAlpha=1;lids(c,H,L);c.fillStyle='#0A0E1C';c.fill();c.save();c.clip();
  if(x.ok){const im=x.im,k=Math.max(2*L/im.width,1.3*L/im.height),iw=im.width*k,ih=im.height*k;c.drawImage(im,-iw/2,ih>1.6*L?-ih*.3:-ih/2,iw,ih);}
  else{const g=c.createRadialGradient(0,0,2,0,0,L*.5);g.addColorStop(0,CYAN);g.addColorStop(1,'rgba(0,217,255,0)');c.fillStyle=g;c.fillRect(-L,-L,2*L,2*L);}
  const g=c.createLinearGradient(0,-H,0,H);g.addColorStop(0,'rgba(6,9,18,.55)');g.addColorStop(.3,'rgba(6,9,18,0)');g.addColorStop(.8,'rgba(6,9,18,0)');g.addColorStop(1,'rgba(6,9,18,.5)');c.fillStyle=g;c.fillRect(-L,-H,2*L,2*H);
  c.restore();lids(c,H,L);c.lineWidth=2;c.lineJoin='round';c.strokeStyle=CYAN;c.stroke();c.restore();
}
function draw(now){
  aim();c.setTransform(dpr,0,0,dpr,0,0);
  let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#060913');g.addColorStop(.55,'#0A0E1C');g.addColorStop(1,'#0d1630');c.fillStyle=g;c.fillRect(0,0,w,h);
  const d=days(base+shift*6e4-(1-eIO(intro))*3*36e5),th=lst(d),tm=clock;
  {const e=foc>=0&&W[foc].o>.05&&pj(W[foc].v),L=clamp(Math.min(w,h)*.155,62,128);EB=e?[e[0]-L,e[1]-L*.95,e[0]+L,e[1]+L*.95,Math.min(1,W[foc].o)]:null;}
  if(S){
    /* real constellations: lines, then stars */
    c.strokeStyle='rgba(154,163,184,.26)';c.lineWidth=1;c.beginPath();
    for(const ln of S.lines){let on=false;for(const v of ln){const p=local(v,th),q=p[2]>-.03?pj(p):null;if(q&&inside(q,260)){if(on)c.lineTo(q[0],q[1]);else c.moveTo(q[0],q[1]);on=true;}else on=false;}}
    c.stroke();
    const zoom=Math.sqrt(62/V.fov);
    for(const s of S.stars){
      const p=local(s.v,th);if(p[2]<-.02)continue;const q=pj(p);if(!inside(q,8))continue;
      /* starlight trembles more near the horizon, where it crosses more air */
      const tw=RM?1:1-(.12+.34*Math.pow(1-clamp(p[2],0,1),3))*(.5+.5*Math.sin(tm*s.sp+s.ph)),r=Math.max(.75,(3.7-.58*s.m))*zoom*.74;
      c.globalAlpha=clamp(1.15-s.m*.13,.42,1)*tw*clamp(.3+p[2]*3,.3,1);c.fillStyle=s.c;
      if(r<1)c.fillRect(q[0]-r,q[1]-r,2*r,2*r);else{c.beginPath();c.arc(q[0],q[1],r,0,TAU);c.fill();if(s.m<1.3){c.globalAlpha*=.16;c.beginPath();c.arc(q[0],q[1],r*3.4,0,TAU);c.fill();}}
    }
    /* Moon and planets, where they really are */
    const body=(v,r,name,paint)=>{const p=local(v,th);if(p[2]<-.01)return;const q=pj(p);if(!inside(q))return;paint(q,r*zoom);label(name,q[0],q[1]+r*zoom+14,.7,LIGHT,13);};
    const disc=col=>(q,r)=>{c.globalAlpha=1;c.fillStyle=col;c.beginPath();c.arc(q[0],q[1],r,0,TAU);c.fill();c.globalAlpha=.16;c.beginPath();c.arc(q[0],q[1],r*3,0,TAU);c.fill();};
    body(planet('venus',d),4,t('الزهرة','Venus'),disc('#fff6dd'));body(planet('jupiter',d),3.6,t('المشتري','Jupiter'),disc('#ffeccf'));body(planet('mars',d),2.6,t('المريخ','Mars'),disc('#ff9d73'));body(planet('saturn',d),2.8,t('زحل','Saturn'),disc('#f6dfae'));
    const mv=moon(d),sv=sun(d),lit=(1-(mv[0]*sv[0]+mv[1]*sv[1]+mv[2]*sv[2]))/2;
    {const p=local(mv,th);p[2]-=1/60.3;const q=p[2]>-.01&&pj(p);
      if(inside(q)){const sp=local(sv,th),sq=[sp[0]*F.r[0]+sp[1]*F.r[1]-(p[0]*F.r[0]+p[1]*F.r[1]),sp[0]*F.u[0]+sp[1]*F.u[1]+sp[2]*F.u[2]-(p[0]*F.u[0]+p[1]*F.u[1]+p[2]*F.u[2])],r=11*zoom;
        c.save();c.translate(q[0],q[1]);c.globalAlpha=.1;c.fillStyle='#dfe8ff';c.beginPath();c.arc(0,0,r*3.2,0,TAU);c.fill();c.globalAlpha=1;c.rotate(Math.atan2(-sq[1],sq[0]));c.fillStyle='#1a2340';c.beginPath();c.arc(0,0,r,0,TAU);c.fill();
        const e=1-2*lit;c.fillStyle='#eef2fb';c.beginPath();c.arc(0,0,r,-Math.PI/2,Math.PI/2);c.ellipse(0,0,Math.abs(e)*r,r,0,Math.PI/2,-Math.PI/2,e>0);c.fill();c.restore();label(t('القمر','Moon'),q[0],q[1]+r+16,.7,LIGHT,13);}}
    for(const x of S.names){const p=local(x.v,th);if(p[2]<.05)continue;const q=pj(p);if(inside(q,0))label(x.n,q[0],q[1]+16,.62,LIGHT,12.5);}
    for(const x of S.cons){const p=local(x.v,th);if(p[2]<.08)continue;const q=pj(p);if(inside(q,0))label(x.n,q[0],q[1],.5,'#9AA3B8',13);}
    c.globalAlpha=1;
    if(meteor){const k=(tm-meteor.t)/.75;if(k>=1)meteor=null;else{const x=meteor.x+meteor.dx*k,y=meteor.y+meteor.dy*k,m=c.createLinearGradient(x,y,x-meteor.dx*.32,y-meteor.dy*.32);m.addColorStop(0,'rgba(242,245,250,'+(.9*Math.sin(Math.PI*k)).toFixed(3)+')');m.addColorStop(1,'rgba(242,245,250,0)');c.strokeStyle=m;c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x-meteor.dx*.32,y-meteor.dy*.32);c.stroke();}}
  }
  ground();
  /* our constellations stay put, like satellites beyond the turning sky */
  const q=W.map(x=>pj(x.v));
  for(const gr of G){
    const on=foc>=0&&W[foc].g===gr;c.strokeStyle=CYAN;c.globalAlpha=on?.62:.3;c.lineWidth=on?1.5:1.1;c.beginPath();
    for(const [a,b] of gr.s.l){const m=q[gr.at+a],n=q[gr.at+b];if(!m||!n||!(inside(m,400)&&inside(n,400)))continue;const dx=n[0]-m[0],dy=n[1]-m[1],l=Math.hypot(dx,dy)||1,e=Math.min(9,l/3);c.moveTo(m[0]+dx/l*e,m[1]+dy/l*e);c.lineTo(n[0]-dx/l*e,n[1]-dy/l*e);}
    c.stroke();
    const n=basis(gr.s.az,gr.s.alt),hi=Math.max(...gr.s.p.map(p=>p[1]))+3,y=Math.tan(hi*RAD),v=[0,1,2].map(j=>n.f[j]+y*n.u[j]),m=Math.hypot(...v),z=pj(v.map(i=>i/m));
    if(inside(z,0))label(gr.name,z[0],z[1],on?1:.72,CYAN,15,600,true);
  }
  W.forEach((x,i)=>{
    const p=q[i];if(!inside(p,20))return;let f=1;for(const z of UI)f=Math.min(f,clamp((gap(z,p[0],p[1],3,3)+12)/18,0,1));if(f<.02)return;const on=i===foc,pu=RM?.5:.5+.5*Math.sin(tm*1.6+x.ph),r=on?4.4:3.1;
    c.globalAlpha=(.2+.12*pu)*f;c.fillStyle=CYAN;c.beginPath();c.arc(p[0],p[1],r*2.5+pu*2,0,TAU);c.fill();c.globalAlpha=f;c.beginPath();c.arc(p[0],p[1],r,0,TAU);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(p[0],p[1],r*.45,0,TAU);c.fill();
  });
  W.forEach((x,i)=>{if(i!==foc&&x.o>.02&&inside(q[i],160))eyeAt(x,q[i],now);});
  if(foc>=0&&inside(q[foc],200))eyeAt(W[foc],q[foc],now);
  c.globalAlpha=1;
}
/* names in the sky fade out before they reach the page's own text, the buttons or the open eye */
let UI=[],EB=null;const WD=new Map();
function boxes(){const b=sec.getBoundingClientRect(),g=D.createRange();WD.clear();
  UI=$$('.obs-top .crumbs,.obs-top .pt,.obs-top .pl,.obs-hud,.obs-card,.obs-ch').map(e=>{let r=e.getBoundingClientRect();if(e.closest('.obs-top')){g.selectNodeContents(e);r=g.getBoundingClientRect();}return[r.left-b.left,r.top-b.top,r.right-b.left,r.bottom-b.top];}).filter(r=>r[2]-r[0]>4);}
const gap=(r,x,y,hw,hh)=>Math.max(r[0]-x-hw,x-hw-r[2],r[1]-y-hh,y-hh-r[3]);
function label(s,x,y,a,col,px,wt=400,own){
  c.font=wt+' '+px+'px '+(EN?'"Space Grotesk",sans-serif':'"IBM Plex Sans Arabic",sans-serif');
  const k=wt+'|'+px+'|'+s;let hw=WD.get(k);if(hw===undefined){hw=c.measureText(s).width/2;WD.set(k,hw);}
  if(EB){if(own){if(gap(EB,x,y,hw+6,px*.6)<0)y=EB[1]-px;}else a*=1-EB[4]*(1-clamp(gap(EB,x,y,hw,px*.6)/16,0,1));}
  for(const r of UI)a*=clamp(gap(r,x,y,hw,px*.6)/18,0,1);
  if(a<.02)return;
  c.globalAlpha=a;c.fillStyle=col;c.textAlign='center';c.textBaseline='middle';c.direction=EN?'ltr':'rtl';c.fillText(s,x,y);
}
function ground(){
  const half=Math.min(110,V.fov*(w/h>1?w/h:1)*.62+24),pts=[];
  /* city glow, then the dark skyline in front of it */
  /* (in this projection the horizon is a circle, so the glow is one radial gradient) */
  const tn=Math.tan(V.alt*RAD/2),oy=cy-sc*(1/tn-tn),rad=sc*(1/tn+tn),up=2*sc*Math.tan(8*RAD),gl=c.createRadialGradient(cx,oy,Math.max(0,rad-up),cx,oy,rad);
  gl.addColorStop(0,'rgba(0,170,214,0)');gl.addColorStop(.45,'rgba(0,170,214,.05)');gl.addColorStop(.8,'rgba(0,190,232,.16)');gl.addColorStop(1,'rgba(64,214,246,.34)');c.fillStyle=gl;c.beginPath();c.arc(cx,oy,rad,0,TAU);c.fill();c.lineJoin='round';
  const base0=((V.az-half)%360+360)%360;
  const list=[];for(const [az,ht] of land){const o=((az-base0)%360+360)%360;if(o<=2*half)list.push([o,az,ht]);}
  list.sort((a,b)=>a[0]-b[0]);
  for(const [,az,ht] of list){const p=pj(dir(az,ht));if(p)pts.push(p);}
  if(pts.length<2)return;
  c.beginPath();c.moveTo(-60,h+80);c.lineTo(-60,pts[0][1]);pts.forEach(p=>c.lineTo(p[0],p[1]));c.lineTo(w+60,pts[pts.length-1][1]);c.lineTo(w+60,h+80);c.closePath();c.fillStyle='#050811';c.fill();c.strokeStyle='rgba(0,217,255,.2)';c.lineWidth=1;c.stroke();
  c.strokeStyle='#050811';
  for(const [az,ht,tall,k] of palms){const o=((az-base0)%360+360)%360;if(o>2*half)continue;const a=pj(dir(az,ht-.4)),b=pj(dir(az+(k-.5)*.7,ht+tall));if(!a||!b)continue;const u=Math.hypot(b[0]-a[0],b[1]-a[1]);c.lineWidth=Math.max(1.4,u*.07);c.beginPath();c.moveTo(a[0],a[1]);c.quadraticCurveTo((a[0]+b[0])/2+(k-.5)*u*.3,(a[1]+b[1])/2,b[0],b[1]);c.stroke();c.lineWidth=Math.max(1,u*.035);
    for(let i=0;i<9;i++){const an=Math.PI*(1.08+i*.105)+(k-.5)*.2,l=u*(.42+.1*Math.sin(i*2+k*9)),x=b[0]+Math.cos(an)*l,y=b[1]+Math.sin(an)*l*.55;c.beginPath();c.moveTo(b[0],b[1]);c.quadraticCurveTo(b[0]+Math.cos(an)*l*.6,b[1]+Math.sin(an)*l*.9-u*.05,x,y+u*.2);c.stroke();}}
  const N=EN?['N','NE','E','SE','S','SW','W','NW']:['شمال','شمال شرق','شرق','جنوب شرق','جنوب','جنوب غرب','غرب','شمال غرب'];
  N.forEach((s,i)=>{const p=pj(dir(i*45,-2.6));if(inside(p,0))label(s,p[0],p[1],i%2?.4:.85,i%2?'#9AA3B8':LIGHT,i%2?12:14,i%2?400:600);});c.globalAlpha=1;
}

/* ---------- running ---------- */
const hud={t:$('#obs-t'),a:$('#obs-az'),e:$('#obs-el')};let hudAt=0;
function read(){
  const dt=new Date(base+shift*6e4);
  try{hud.t.textContent=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Baghdad',hour:'2-digit',minute:'2-digit',hour12:false}).format(dt);}catch(e){}
  hud.a.textContent=String(Math.round(((V.az%360)+360)%360)).padStart(3,'0')+'°';hud.e.textContent=Math.round(V.alt)+'°';
}
function step(dt){
  clock+=dt;if(intro<1)intro=Math.min(1,intro+dt/2.6);
  if(K.t<1){K.t=Math.min(1,K.t+dt*1000/K.ms);const e=eIO(K.t),arc=Math.sin(Math.PI*e)*Math.min(16,Math.abs(K.az-K.az0)*.16);V.az=lerp(K.az0,K.az,e);V.alt=lerp(K.alt0,K.alt,e);V.fov=lerp(K.fov0,K.fov,e)+arc;}
  else if(!drag&&Math.abs(vel)>.01){V.az+=vel;vel*=.93;}
  if(tour&&K.t>=1&&clock>tourAt){const i=foc<0?0:foc;tourAt=clock+4.3;const n=foc<0?0:(i+1)%W.length,far=foc>=0&&W[n].g!==W[i].g;visit(n,false,far?2300:1300);}
  if(!tour&&K.t>=1){aim();pick();}
  W.forEach((x,i)=>{const to=i===foc&&(K.t>.55||!tour)?1:0;x.o=RM?to:Math.abs(to-x.o)<.004?to:lerp(x.o,to,to?.1:.16);});
  if(S&&!meteor&&clock>meteorAt){if(meteorAt&&!RM){const r=Math.random;meteor={t:clock,x:w*(.15+r()*.7),y:h*(.08+r()*.3),dx:(r()<.5?-1:1)*(180+r()*160),dy:80+r()*90};}meteorAt=clock+9+Math.random()*9;}
}
/* what is being looked at: the star under the pointer, or the one nearest to the middle */
function pick(){
  const p=ptr||{x:cx,y:cy},lim=ptr?46:Math.min(w,h)*.3;let best=-1,bd=lim;
  W.forEach((x,i)=>{const q=pj(x.v);if(!inside(q,0))return;let d=Math.hypot(q[0]-p.x,q[1]-p.y);if(i===foc)d*=.72;if(d<bd){bd=d;best=i;}});
  if(best>=0)focus(best);else if(!ptr&&foc>=0&&!drag){const q=pj(W[foc].v);if(!inside(q,-20))focus(-1);}
}
function frame(now){
  if(!vis){run=false;return;}
  /* at rest 30 frames a second are plenty; every frame while the telescope moves or an eye opens */
  if(!RM&&K.t>=1&&!drag&&Math.abs(vel)<=.01&&now-last<30&&!meteor&&W.every(x=>x.o===0||x.o===1)){requestAnimationFrame(frame);return;}
  const dt=Math.min(.05,(now-last)/1000||0);last=now;
  if(RM){V.az=K.t<1?K.az:V.az;V.alt=K.t<1?K.alt:V.alt;V.fov=K.t<1?K.fov:V.fov;K.t=1;W.forEach((x,i)=>{x.o=i===foc?1:0;});draw(now);read();run=false;return;}
  step(dt);draw(now);if(now-hudAt>120){hudAt=now;read();}
  requestAnimationFrame(frame);
}
function kick(){if(vis&&w&&!run){run=true;last=performance.now();requestAnimationFrame(frame);}}

/* ---------- hands ---------- */
const ui=e=>e.target.closest('.obs-ui');
sec.addEventListener('pointerdown',e=>{if(e.button||ui(e))return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,m:false,touch:e.pointerType!=='mouse'};vel=0;});
sec.addEventListener('pointermove',e=>{
  const b=cv.getBoundingClientRect();
  if(e.pointerType==='mouse'){ptr=ui(e)?null:{x:e.clientX-b.left,y:e.clientY-b.top};if(tour&&ptr&&!drag)stop();}
  if(!drag||e.pointerId!==drag.id){if(!drag)cv.style.cursor=ptr&&foc>=0&&near(ptr)?'pointer':'grab';kick();return;}
  if(!drag.m){if(Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<6)return;drag.m=true;stop();K.t=1;sec.classList.add('held');try{sec.setPointerCapture(e.pointerId);}catch(_){}}
  const per=V.fov/Math.min(h,w*1.35)*1.1,dx=(e.clientX-drag.x)*per/Math.max(.35,Math.cos(V.alt*RAD)),dy=(e.clientY-drag.y)*per;drag.x=e.clientX;drag.y=e.clientY;
  V.az-=dx;vel=lerp(vel,-dx,.4);if(!drag.touch)V.alt=clamp(V.alt+dy,8,72);
  if(ptr)ptr=null;kick();
});
const near=p=>{const q=pj(W[foc].v);return q&&Math.hypot(q[0]-p.x,q[1]-p.y)<Math.max(46,W[foc].o*90);};
const up=e=>{if(!drag||e.pointerId!==drag.id)return;const m=drag.m;drag=null;sec.classList.remove('held');dragged=m;setTimeout(()=>{dragged=false;},50);if(!m)vel=0;kick();};
sec.addEventListener('pointerup',up);sec.addEventListener('pointercancel',up);
sec.addEventListener('pointerleave',()=>{ptr=null;});
sec.addEventListener('click',e=>{
  if(dragged||ui(e))return;
  const b=cv.getBoundingClientRect(),p={x:e.clientX-b.left,y:e.clientY-b.top};stop();aim();
  let best=-1,bd=52;W.forEach((x,i)=>{const q=pj(x.v);if(!inside(q,0))return;const d=Math.hypot(q[0]-p.x,q[1]-p.y);if(d<bd){bd=d;best=i;}});
  if(foc>=0&&near(p)&&(best<0||best===foc)&&W[foc].o>.6){go(W[foc].a.href);return;}
  if(best>=0){ptr=null;visit(best,true);}
});
$('.obs-prev').addEventListener('click',()=>{stop();ptr=null;visit(foc-1,true,1100);});
$('.obs-next').addEventListener('click',()=>{stop();ptr=null;visit(foc+1,true,1100);});
sec.addEventListener('keydown',e=>{
  if(e.target!==sec)return;const d=EN?{ArrowRight:1,ArrowLeft:-1}[e.key]:{ArrowLeft:1,ArrowRight:-1}[e.key];
  if(d){e.preventDefault();stop();ptr=null;visit(foc+d,true,900);}else if(e.key==='Enter'&&foc>=0){e.preventDefault();go(W[foc].a.href);}
});
chips.forEach(b=>b.addEventListener('click',()=>{
  stop();ptr=null;
  if(!b.dataset.c){focus(-1);card.classList.remove('on');chips.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fly(V.az,30,mqPhone.matches?92:104,1500);return;}
  const g=G.find(x=>x.k===b.dataset.c);focus(g.at,true);fly(g.s.az,g.s.alt-6,home(),1700);
}));
const tm=$('#obs-time');
tm.addEventListener('input',()=>{shift=+tm.value;tm.setAttribute('aria-valuetext',t(shift===0?'الوقت الحالي':(shift>0?'بعد ':'قبل ')+Math.round(Math.abs(shift)/6)/10+' ساعة',shift===0?'now':Math.round(Math.abs(shift)/6)/10+' hours '+(shift>0?'ahead':'back')));$('.obs-now').hidden=shift===0;kick();if(RM)read();});
$('.obs-now').addEventListener('click',()=>{const from=shift,t0=performance.now();const back=n=>{const k=RM?1:clamp((n-t0)/900,0,1);shift=from*(1-eIO(k));tm.value=String(Math.round(shift));if(k<1)requestAnimationFrame(back);else{shift=0;$('.obs-now').hidden=true;}kick();};requestAnimationFrame(back);tm.focus({preventScroll:true});});

/* ---------- start ---------- */
const loadSky=(left=3)=>fetch(sec.dataset.sky).then(r=>{if(!r.ok)throw 0;return r.json();}).then(j=>{
  const e=(a,i)=>vec(a[i]/20*RAD,a[i+1]/20*RAD),stars=[];
  for(let i=0;i<j.s.length;i+=4)stars.push({v:e(j.s,i),m:j.s[i+2]/10,c:TINT(j.s[i+3]/10),ph:i*2.4%6.28,sp:2+i%7});
  S={stars,lines:j.l.map(l=>{const o=[];for(let i=0;i<l.length;i+=2)o.push(e(l,i));return o;}),names:j.n.map(n=>({v:stars[n[0]].v,n:n[EN?2:1]})),cons:j.c.map(n=>({v:e(n,0),n:n[EN?3:2]}))};
  kick();
}).catch(()=>{if(left>0)setTimeout(loadSky,2500,left-1);});
loadSky();
setInterval(()=>{base=Date.now();},30000);
size();aim();document.fonts.ready.then(()=>{boxes();kick();});
seen(sec,on=>{vis=on;if(on){size();kick();}});
onResize(()=>{size();kick();});
new ResizeObserver(()=>{if(Math.abs(cv.clientHeight-h)>1){size();kick();}}).observe(cv);
if(tour)sec.classList.add('touring');
opened.then(()=>{tourAt=clock+(arrived?.9:1.4);if(RM)visit(0);kick();});
/* an address such as #sky-math points the telescope there */
const named=()=>{const m=/^#sky-([a-z]+)$/.exec(location.hash),g=m&&G.find(x=>x.k===m[1]);if(!g)return;stop();focus(g.at);fly(g.s.az,g.s.alt-6,home(),1200);};
named();addEventListener('hashchange',named);
R.addEventListener('se:motion',()=>{if(RM)stop();kick();});
