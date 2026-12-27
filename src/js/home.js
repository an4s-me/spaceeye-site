/* Home: the living mark, the lens, the shutters and the dome. */
import {D,R,$,$$,RM,moving,mqPhone,mqFine,clamp,lerp,eIO,DEG,rng,onScroll,onResize,seen,opened,arrived} from './core.js';

/* Geometry of the SPACE EYE mark, fitted to the official outline (units, origin = eye centre) */
const G={a:19.445,b:8.041,orb:[90.8,35.65,-35.82],r:8.2965,L:20.3838,H:8.2065};

/* ================= HERO: sky, constellation, living mark ================= */
const hero=$('.hero'),sky=$('.sky'),mark=$('#mark'),lensP=$('#m-lens'),clipP=$('#m-clipp'),pupil=$('#m-pupil'),sats=$$('.m-sat'),ret=$('.reticle'),azEl=$('#az'),elEl=$('#el');
const S={ctx:sky.getContext('2d'),w:0,h:0,dpr:1,stars:[],parts:[],vis:true,run:false,mx:0,my:0,vel:0,lastY:scrollY,t0:0};
const COL=['242,245,250','0,217,255','123,97,255'];
const SPR=COL.map(c=>{const cv=D.createElement('canvas');cv.width=cv.height=32;const x=cv.getContext('2d');const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba('+c+',1)');g.addColorStop(.22,'rgba('+c+',.55)');g.addColorStop(1,'rgba('+c+',0)');x.fillStyle=g;x.fillRect(0,0,32,32);return cv;});
const FILL=COL.map(c=>'rgb('+c+')');

function sizeSky(){
  const r=sky.getBoundingClientRect();
  S.dpr=Math.min(devicePixelRatio||1,mqPhone.matches?1.25:1.75);S.w=r.width;S.h=r.height;
  sky.width=Math.round(S.w*S.dpr);sky.height=Math.round(S.h*S.dpr);
  S.ctx.setTransform(S.dpr,0,0,S.dpr,0,0);
  const rnd=rng(20261122),n=Math.round(clamp(S.w*S.h/3600,120,520));
  S.stars=[];
  for(let i=0;i<n;i++){const z=rnd(),c=rnd();S.stars.push({x:rnd()*S.w,y:rnd()*S.h,z,r:.4+z*z*1.6,a:.2+rnd()*.62,ph:rnd()*6.283,sp:.35+rnd()*1.4,c:c<.1?1:(c<.135?2:0)});}
}
function drawSky(now){
  const c=S.ctx,t=now/1000;c.clearRect(0,0,S.w,S.h);
  const ox=S.mx*14,oy=S.my*10,v=S.vel,warp=!RM&&Math.abs(v)>2;
  for(const s of S.stars){
    const tw=RM?1:.62+.38*Math.sin(t*s.sp+s.ph);
    const x=s.x-ox*s.z,y=s.y-oy*s.z;
    c.globalAlpha=s.a*tw;
    if(warp){const len=clamp(v*s.z*2.2,-90,90);c.strokeStyle=FILL[s.c];c.lineWidth=Math.max(.6,s.r*.8);c.beginPath();c.moveTo(x,y);c.lineTo(x,y+len);c.stroke();}
    else if(s.r>1.05){const d=s.r*5;c.drawImage(SPR[s.c],x-d/2,y-d/2,d,d);}
    else{c.fillStyle=FILL[s.c];c.fillRect(x-s.r/2,y-s.r/2,s.r,s.r);}
  }
  c.globalAlpha=1;
  if(S.parts.length)drawParts(now);
}
/* points along the mark: three orbits, the iris and the two lids of the eye */
function samplePts(n){
  const sh=[],per=2*Math.PI*Math.sqrt((G.a*G.a+G.b*G.b)/2);
  G.orb.forEach(an=>{const ca=Math.cos(an*DEG),sa=Math.sin(an*DEG);sh.push({len:per,s:[0,2*Math.PI],f:th=>{const x=G.a*Math.cos(th),y=G.b*Math.sin(th);return[x*ca-y*sa,x*sa+y*ca];}});});
  sh.push({len:2*Math.PI*G.r,s:[0,2*Math.PI],f:th=>[G.r*Math.cos(th),G.r*Math.sin(th)]});
  const rad=(G.L*G.L+G.H*G.H)/(2*G.H),phi=Math.asin(G.L/rad);
  sh.push({len:2*rad*phi,s:[-phi,phi],f:u=>[rad*Math.sin(u),(rad-G.H)-rad*Math.cos(u)]});
  sh.push({len:2*rad*phi,s:[-phi,phi],f:u=>[rad*Math.sin(u),-(rad-G.H)+rad*Math.cos(u)]});
  const tot=sh.reduce((a,b)=>a+b.len,0),pts=[];
  for(const s of sh){const m=Math.max(8,Math.round(n*s.len/tot));for(let i=0;i<m;i++){const u=s.s[0]+(s.s[1]-s.s[0])*((i+Math.random()*.7)/m);pts.push(s.f(u));}}
  return pts;
}
function startIntro(){
  const mb=mark.getBoundingClientRect(),cb=sky.getBoundingClientRect();
  const k=mb.width/46,cx=mb.left-cb.left+mb.width/2,cy=mb.top-cb.top+mb.height/2;
  const pts=samplePts(S.w<700?520:980),far=Math.max(S.w,S.h)*.62,rnd=Math.random;
  S.parts=pts.map(([u,v])=>{
    const tx=cx+u*k,ty=cy+v*k,an=rnd()*6.283,rr=(.35+rnd()*.75)*far;
    const sx=cx+Math.cos(an)*rr,sy=cy+Math.sin(an)*rr*.72,dx=tx-sx,dy=ty-sy,sw=.24+rnd()*.24;
    return{sx,sy,tx,ty,cx:(sx+tx)/2-dy*sw,cy:(sy+ty)/2+dx*sw,d:rnd()*420,du:980+rnd()*460,r:.55+rnd()*1.05,c:rnd()<.16?1:(rnd()<.05?2:0)};
  });
  R.dataset.intro='';S.t0=performance.now();
  setTimeout(()=>R.classList.add('awake'),1250);
  setTimeout(()=>R.classList.add('drawn'),3400);
}
function drawParts(now){
  const c=S.ctx,el=now-S.t0;
  if(el>2800){S.parts=[];return;}
  const fade=el>1900?clamp(1-(el-1900)/800,0,1):1;
  for(const p of S.parts){
    const q=clamp((el-p.d)/p.du,0,1);if(q<=0)continue;
    const u=eIO(q),iu=1-u,x=iu*iu*p.sx+2*iu*u*p.cx+u*u*p.tx,y=iu*iu*p.sy+2*iu*u*p.cy+u*u*p.ty,a=Math.min(1,q*5)*fade;
    if(q<1){const u2=eIO(Math.max(0,q-.07)),i2=1-u2;c.globalAlpha=a*.45;c.strokeStyle=FILL[p.c];c.lineWidth=p.r;c.beginPath();c.moveTo(i2*i2*p.sx+2*i2*u2*p.cx+u2*u2*p.tx,i2*i2*p.sy+2*i2*u2*p.cy+u2*u2*p.ty);c.lineTo(x,y);c.stroke();}
    c.globalAlpha=a;const d=p.r*4.4;c.drawImage(SPR[p.c],x-d/2,y-d/2,d,d);
  }
  c.globalAlpha=1;
}
function lensD(h){
  if(h<.03)return'M'+(-G.L)+' 0H'+G.L;
  const r=((G.L*G.L+h*h)/(2*h)).toFixed(3),l=G.L.toFixed(3);
  return'M-'+l+' 0A'+r+' '+r+' 0 0 1 '+l+' 0A'+r+' '+r+' 0 0 1 -'+l+' 0Z';
}
function setLens(o){const h=Math.max(0,G.H*o);lensP.setAttribute('d',lensD(h));clipP.setAttribute('d',lensD(h*1.055));}
const P={x:0,y:0,tx:0,ty:0,inHero:false,blinkAt:0,blinkT:-1};
function animMark(now){
  if(RM||!R.classList.contains('awake'))return;
  const t=now/1000;
  if(!P.inHero){P.tx=Math.sin(t*.37)*2.3;P.ty=Math.sin(t*.53+1.3)*1.3;}
  P.x=lerp(P.x,P.tx,.07);P.y=lerp(P.y,P.ty,.07);
  pupil.setAttribute('transform','translate('+P.x.toFixed(3)+' '+P.y.toFixed(3)+')');
  for(let i=0;i<3;i++){
    const th=t*[.34,-.26,.2][i]+[.9,2.6,5.2][i],al=G.orb[i]*DEG,ca=Math.cos(al),sa=Math.sin(al),ex=G.a*Math.cos(th),ey=G.b*Math.sin(th);
    sats[i].setAttribute('cx',(ex*ca-ey*sa).toFixed(3));sats[i].setAttribute('cy',(ex*sa+ey*ca).toFixed(3));sats[i].setAttribute('opacity',(.55+.45*Math.sin(th)).toFixed(2));
  }
  if(!P.blinkAt)P.blinkAt=now+5200+Math.random()*3800;
  if(now>P.blinkAt&&P.blinkT<0)P.blinkT=now;
  if(P.blinkT>=0){
    const e=(now-P.blinkT)/340;let o;
    if(e>=1){o=1;P.blinkT=-1;P.blinkAt=now+8500+Math.random()*7000;}
    else o=e<.42?1-eIO(e/.42):eIO((e-.42)/.58);
    setLens(o);
  }
}
hero.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const hb=hero.getBoundingClientRect();
  S.mx=(e.clientX-hb.left)/hb.width*2-1;S.my=(e.clientY-hb.top)/hb.height*2-1;
  const mb=mark.getBoundingClientRect(),dx=e.clientX-(mb.left+mb.width/2),dy=e.clientY-(mb.top+mb.height/2),dist=Math.hypot(dx,dy)||1,k=Math.min(1,dist/(mb.width*.9));
  P.inHero=true;P.tx=dx/dist*3.1*k;P.ty=dy/dist*3.1*k*.72;
  const overCopy=!!e.target.closest('.low,a,button')||e.clientY-hb.top<84;
  ret.classList.toggle('on',!overCopy);
  ret.style.transform='translate('+(e.clientX-hb.left)+'px,'+(e.clientY-hb.top)+'px)';
  const az=(Math.atan2(dx,-dy)/DEG+360)%360,el=90-Math.min(90,dist/(Math.hypot(hb.width,hb.height)/2)*90);
  azEl.textContent=az.toFixed(1).padStart(5,'0')+'°';elEl.textContent='+'+el.toFixed(1)+'°';
},{passive:true});
hero.addEventListener('pointerleave',()=>{P.inHero=false;ret.classList.remove('on');S.mx=S.my=0;});
let booted=false;
function loop(now){
  if(!S.vis||RM){S.run=false;if(RM)drawSky(now);return;}
  const y=scrollY;S.vel=lerp(S.vel,y-S.lastY,.2);S.lastY=y;
  drawSky(now);animMark(now);requestAnimationFrame(loop);
}
const kick=()=>{if(booted&&!S.run){S.run=true;S.lastY=scrollY;requestAnimationFrame(loop);}};
seen(hero,on=>{S.vis=on;if(on)kick();});
opened.then(()=>{
  booted=true;sizeSky();
  const begin=()=>{if(RM||arrived||scrollY>80||R.classList.contains('awake'))R.classList.add('awake','drawn');else startIntro();kick();};
  /* opened in a background tab: the opening waits until someone is looking */
  if(D.hidden&&!RM){R.dataset.intro='';D.addEventListener('visibilitychange',begin,{once:true});}else begin();
});
onResize(()=>{if(booted){sizeSky();kick();}});
R.addEventListener('se:motion',()=>{if(RM){R.classList.add('awake');setLens(1);}kick();});
/* the eye sets behind the horizon as you leave */
onScroll(y=>{
  if(RM)return;
  const hh=hero.offsetHeight;if(y>hh*1.1)return;
  const p=y/hh;mark.style.transform='translate3d(0,'+(y*.42).toFixed(1)+'px,0) scale('+(1-p*.1).toFixed(4)+')';
});

/* ================= 1: the lens. Scroll is the focus wheel ================= */
const lens=$('.lens');
if(lens)moving(()=>{
  lens.classList.add('live');
  const pin=$('.ln-pin',lens),cv=$('.ln-sky',lens),cx=cv.getContext('2d'),scope=$('.ln-scope',lens),ob=$('.ln-ob',lens),lock=$('.ln-lock',lens),fin=$('.ln-fin',lens);
  const wire=$('.f-wire',ob),fc=['.f-id','.f-bk','.f-rl','.f-ph','.f-dg'].map(s=>$(s,ob)),sn=$$('.ln-s',lens),opts=$$('.ln-list a',lens);
  const eRot=$('.ln-rot',lens),eCross=$('.ln-cross',lens),eGlow=$('.ln-glow',lens),memo=new Map();
  const put=(e,k,v)=>{let m=memo.get(e);if(!m)memo.set(e,m={});if(m[k]!==v){m[k]=v;e.style.setProperty(k,v);}};
  /* width, height, corner of each made thing, as a share of the lens */
  const SH=[[.5,.5,.03],[.392,.555,.008],[.335,.596,.036],[.54,.42,.016],[.66,.4125,.02]],WR=[.34,.34,.004];
  const CUT=[0,.1,.22,.33,.46,.86,1.01];
  const st=[],r0=rng(4177);for(let i=0;i<(innerWidth<900?300:900);i++)st.push([r0()*2-1,r0()*2-1,r0(),r0()]);
  const mqLn=matchMedia('(max-width:900px)');let W=0,H=0,dp=1,sc=null,p=0,t=0,vis=false,run=false,play=false,last=0;const LEN=12500;
  const seg=(a,b,x)=>clamp((x-a)/(b-a),0,1),eo=x=>1-Math.pow(1-x,3);
  const size=()=>{
    W=pin.clientWidth;H=pin.clientHeight;dp=Math.min(devicePixelRatio||1,mqLn.matches?1.25:1.5);cv.width=W*dp;cv.height=H*dp;
    const a=pin.getBoundingClientRect(),b=scope.getBoundingClientRect();sc={x:b.left-a.left+b.width/2,y:b.top-a.top+b.height/2,r:b.width/2};
  };
  const stars=(cam,k,gain,stretch,dot=.8)=>{
    const F=Math.max(W,H)*.62*k;
    for(const s of st){
      let z=(s[2]-cam)%1;if(z<0)z+=1;z=z*1.5+.05;
      const x=s[0]*F/z*.5,y=s[1]*F/z*.5;if(Math.abs(x)>W||Math.abs(y)>W)continue;
      const a=clamp((1.55-z)*1.1,0,1)*(.25+s[3]*.75)*gain,q=(.5+s[3]*1.1)/Math.max(z,.3)*dot;
      cx.globalAlpha=Math.min(1,a);cx.fillStyle=cx.strokeStyle=s[3]>.9?'#00D9FF':'#F2F5FA';
      if(stretch>.01){const g=1+stretch*.22/z;cx.lineWidth=Math.min(2.4,q);cx.beginPath();cx.moveTo(x,y);cx.lineTo(x*g,y*g);cx.stroke();}
      else{const d=Math.min(3,q);cx.fillRect(x-d/2,y-d/2,d,d);}
    }
  };
  const draw=now=>{
    const cam=eIO(seg(.08,.46,p))*1.6+now*.0000035,rush=Math.sin(Math.PI*seg(.2,.38,p));
    cx.setTransform(dp,0,0,dp,0,0);cx.globalAlpha=1;cx.clearRect(0,0,W,H);
    cx.save();cx.translate(sc.x,sc.y);stars(cam,1,.6,rush);
    cx.globalAlpha=1;cx.beginPath();cx.arc(0,0,sc.r*.88,0,7);cx.clip();cx.fillStyle='#050812';cx.fill();
    stars(cam+.37,.82,1.5,rush*1.6,1.5);cx.restore();
  };
  const pose=()=>{
    let k=0;while(k<5&&p>=CUT[k+1])k++;
    sn.forEach((s,i)=>{s.classList.toggle('on',i===k);s.classList.toggle('past',i<k);});
    const see=seg(.1,.2,p),near=eIO(seg(.2,.35,p)),lk=eo(seg(.34,.42,p)),made=seg(.45,.5,p),end=eIO(seg(.85,.95,p));
    put(eRot,'--p',p.toFixed(4));put(eCross,'--cx',(1-lk).toFixed(3));put(eCross,'--fin',end.toFixed(3));
    put(eGlow,'--gs',(.17*see+near*.95-lk*.35).toFixed(3));put(eGlow,'--go',(see*(1-made)*(1-lk*.55)).toFixed(3));
    put(wire,'--wd',lk.toFixed(3));put(fin,'--fo',end.toFixed(3));fin.style.opacity=end.toFixed(3);
    /* one object that changes form: wire, identity, booklet, reel, photo, digital */
    const f=clamp((p-.455)/.4*5,0,4.999),i=Math.floor(f),fr=f-i,D2=sc.r*2;
    let a=p<.455?WR:SH[i],b=a,m=0;
    if(p<.455){b=SH[0];m=0;}else if(i===0&&fr<.3){a=WR;b=SH[0];m=eIO(fr/.3);}else if(fr<.3){a=SH[i-1];b=SH[i];m=eIO(fr/.3);}
    const w=lerp(a[0],b[0],m)*D2,h=lerp(a[1],b[1],m)*D2,rr=lerp(a[2],b[2],m)*D2;
    ob.style.width=lock.style.width=w.toFixed(1)+'px';ob.style.height=lock.style.height=h.toFixed(1)+'px';ob.style.borderRadius=rr.toFixed(1)+'px';
    ob.style.opacity=(p<.34?0:1-end).toFixed(3);ob.style.transform='scale('+(1-end*.5).toFixed(3)+')';
    const on=p<.455?-1:(fr<.3&&m<.5?i-1:i);
    wire.style.opacity=on<0?1:0;fc.forEach((x,j)=>{x.style.opacity=j===on?1:0;});
    const bump=p<.455?0:Math.sin(Math.PI*m)*.05;
    lock.style.opacity=(lk*(1-end)).toFixed(3);lock.style.transform='scale('+(1.5-lk*.41+bump).toFixed(3)+')';
    opts.forEach((o,j)=>o.classList.toggle('hit',k===4&&j===Math.max(0,on)));
  };
  const frame=now=>{
    if(!vis){run=false;return;}
    if(mqLn.matches){
      /* phone: the story runs on its own clock, once, while it is on screen */
      if(now-last<30){requestAnimationFrame(frame);return;}
      const dt=Math.min(80,now-last||33);last=now;if(play&&t<1)t=Math.min(1,t+dt/LEN);p=t;pose();draw(now);
      if(t>=1){run=false;return;}
    }else{
      const r=lens.getBoundingClientRect();t=clamp(-r.top/(r.height-H),0,1);
      p=Math.abs(t-p)<.0004?t:lerp(p,t,.16);pose();draw(now);
    }
    requestAnimationFrame(frame);
  };
  seen(lens,on=>{
    vis=on;lens.classList.toggle('seen',on);
    if(on&&!run){run=true;size();if(!mqLn.matches){const r=lens.getBoundingClientRect();p=clamp(-r.top/(r.height-H),0,1);}requestAnimationFrame(frame);}
  });
  seen(pin,on=>{
    play=on;if(!mqLn.matches)return;
    if(!on&&t>=1)t=0;                          /* told to the end and left: tell it again next time */
    else if(on&&vis&&!run){run=true;requestAnimationFrame(frame);}
  },{threshold:.5});
  let lw=innerWidth;addEventListener('resize',()=>{if(!vis||(mqLn.matches&&innerWidth===lw))return;lw=innerWidth;size();if(!run){run=true;requestAnimationFrame(frame);}});
});

/* ================= 2: shutters. Hover or focus opens a slat; on touch the first tap opens, the second enters ================= */
const sh=$('.sh');
if(sh){
  const sls=$$('.sl',sh);let touch=false,wasGrid=false;
  const grid=()=>getComputedStyle(sh).display==='grid';
  const fit=()=>{const g=grid();if(sh.offsetWidth&&g!==wasGrid){wasGrid=g;sls.forEach((x,i)=>x.classList.toggle('on',g||i===1));}if(!sh.offsetWidth||g){sh.style.removeProperty('--open');return;}const c=sls.find(s=>!s.classList.contains('on')),min=parseFloat(getComputedStyle(c).minWidth);const n=(sh.offsetWidth-50)/12;sh.style.setProperty('--open',(sh.offsetWidth-50-5*Math.max(min,n)).toFixed(0)+'px');};
  const open=s=>sls.forEach(x=>x.classList.toggle('on',x===s));
  sls.forEach(s=>{
    const a=$('a',s);
    a.addEventListener('pointerdown',e=>{touch=e.pointerType!=='mouse';});
    s.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!grid())open(s);});
    a.addEventListener('focus',()=>{if(!grid()&&a.matches(':focus-visible'))open(s);});
    a.addEventListener('click',e=>{if(touch&&!grid()&&!s.classList.contains('on')){e.preventDefault();open(s);}});
  });
  new ResizeObserver(fit).observe(sh);
}

/* ================= 3: the dome. The visitor stands at its centre and turns it ================= */
const dome=$('.dome');
if(dome){
  const box=$('.dm-v',dome),stg=$('.dm-s',dome),tl=$$('.dt',stg),cap=$('.dm-cap b',dome),sub=$('.dm-cap span',dome),dc=$$('.dc',dome);
  const an=tl.map(x=>parseFloat(x.style.getPropertyValue('--a'))),page=a=>new URL(a.href).pathname;
  let ph=+stg.dataset.start,v=0,goal=null,P0=900,vis=false,run=false,dg=null,at=-1,hov=-1,ty=0,tY=0,idle=0,dragged=false;
  const wrap=d=>((d%360)+540)%360-180;
  const size=()=>{P0=box.clientHeight*1.2*1500/1100;box.style.perspective=P0+'px';};
  /* the covers are fetched only when the dome is about to be seen */
  seen(dome,on=>{if(on)dome.classList.add('near');},{rootMargin:'700px 0px'});
  const show=()=>{
    let best=-1,bd=1e9;const lim=Math.atan(box.clientWidth/2/P0)/DEG+22;
    tl.forEach((x,i)=>{
      const d=Math.abs(wrap(an[i]-ph));x.style.visibility=d<lim?'visible':'hidden';x.classList.toggle('near',d<17);
      if(d<bd-.01){bd=d;best=i;}
    });
    const k=hov>=0?hov:best;
    if(k!==at){if(tl[at])tl[at].classList.remove('at');at=k;tl[k].classList.add('at');cap.textContent=tl[k].dataset.t;sub.textContent=tl[k].dataset.s;
      dc.forEach(c=>c.classList.toggle('cur',page(c)===page(tl[k])));}
    stg.style.transform='translateZ('+P0.toFixed(0)+'px) rotateX('+ty.toFixed(2)+'deg) rotateY('+ph.toFixed(3)+'deg)';
  };
  const frame=now=>{
    if(!vis){run=false;return;}
    if(!dg){
      if(goal!==null){const d=wrap(goal-ph);v=d*.07;if(Math.abs(d)<.05){goal=null;v=0;idle=now+2600;}}
      else{const drift=RM||hov>=0||now<idle?0:.045;v=lerp(v,drift,.045);}
      ph+=v;
    }
    ty=lerp(ty,RM?0:tY,.06);show();requestAnimationFrame(frame);
  };
  seen(dome,on=>{vis=on;if(vis&&!run){run=true;size();requestAnimationFrame(frame);}});
  onResize(()=>{if(vis)size();});
  const perPx=()=>1/P0/DEG;
  box.addEventListener('pointerdown',e=>{if(e.button)return;dg={x:e.clientX,x0:e.clientX,id:e.pointerId,m:false};goal=null;v=0;});
  box.addEventListener('pointermove',e=>{
    if(e.pointerType==='mouse'){const r=box.getBoundingClientRect();tY=((e.clientY-r.top)/r.height-.5)*-5;}
    if(!dg||e.pointerId!==dg.id)return;
    if(!dg.m){if(Math.abs(e.clientX-dg.x0)<6)return;dg.m=true;box.classList.add('drag');try{box.setPointerCapture(e.pointerId);}catch(_){}}
    const d=-(e.clientX-dg.x)*perPx()*1.15;dg.x=e.clientX;ph+=d;v=lerp(v,d,.5);
  });
  const up=e=>{if(!dg||e.pointerId!==dg.id)return;const m=dg.m;dg=null;box.classList.remove('drag');idle=performance.now()+2200;if(m){dragged=true;setTimeout(()=>{dragged=false;},60);}};
  box.addEventListener('pointerup',up);box.addEventListener('pointercancel',up);
  box.addEventListener('dragstart',e=>e.preventDefault());
  box.addEventListener('pointerleave',()=>{tY=0;hov=-1;});
  tl.forEach((x,i)=>{
    x.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!dg)hov=i;});
    x.addEventListener('pointerleave',()=>{if(hov===i)hov=-1;});
  });
  /* a drag must not open a work */
  box.addEventListener('click',e=>{if(dragged){e.preventDefault();e.stopPropagation();}},true);
  dc.forEach(c=>{const f=()=>{goal=+c.dataset.go;hov=-1;};c.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')f();});c.addEventListener('focus',f);});
}
