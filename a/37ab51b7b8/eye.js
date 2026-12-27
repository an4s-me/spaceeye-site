/* One eye per craft. The three orbits and the lids come from the SPACE EYE mark; the iris changes with the page. */
import {D,R,RM,clamp,lerp,eIO,DEG,rng,seen,onResize} from './base.js';

const ORB=[90.8,35.65,-35.82],A=19.445,B=8.041,L=20.4,H=12.6,IR=11.2,TAU=Math.PI*2;
const LIGHT='#F2F5FA',CYAN='#00D9FF',VIOLET='#7B61FF',NAVY='#0A0E1C';

export function lids(c,h,w=L){
  c.beginPath();
  if(h<.06){c.moveTo(-w,0);c.lineTo(w,0);return;}
  const r=(w*w+h*h)/(2*h),a=Math.asin(Math.min(1,w/r));
  c.arc(0,r-h,r,-Math.PI/2-a,-Math.PI/2+a);c.arc(0,h-r,r,Math.PI/2-a,Math.PI/2+a);c.closePath();
}
const ring=(c,r)=>{c.beginPath();c.arc(0,0,r,0,TAU);};
const cover=(c,img,r,dx=0,dy=0)=>{const k=Math.max(2*r/img.width,2*r/img.height),w=img.width*k,h=img.height*k;c.drawImage(img,-w/2+dx,-h/2+(h-2*r)*.18+dy,w,h);};
/* a picture seen on the surface of an eye: round, darker at the rim, a soft light at the top */
function glass(c,r){
  let g=c.createRadialGradient(0,0,r*.45,0,0,r);g.addColorStop(0,'rgba(10,14,28,0)');g.addColorStop(.78,'rgba(10,14,28,.34)');g.addColorStop(1,'rgba(10,14,28,.92)');
  c.fillStyle=g;ring(c,r);c.fill();
  g=c.createRadialGradient(-r*.36,-r*.44,0,-r*.36,-r*.44,r*.5);g.addColorStop(0,'rgba(242,245,250,.5)');g.addColorStop(.3,'rgba(242,245,250,.14)');g.addColorStop(1,'rgba(242,245,250,0)');
  c.fillStyle=g;ring(c,r);c.fill();
}
const line=(c,s,w,a=1)=>{c.strokeStyle=s;c.lineWidth=w;c.globalAlpha=a;c.stroke();c.globalAlpha=1;};

/* ---------- the irises. q = time since the picture changed, 0..1 over the transition ---------- */
const IRIS={
  /* identity: a construction drawing. Guides, anchor points and a compass that closes its circle */
  identity(c,s){
    const u=eIO(clamp((s.t%7)/2.6,0,1)),out=clamp(((s.t%7)-6.3)/.7,0,1),v=u*(1-out);
    c.fillStyle='#0d1428';ring(c,IR);c.fill();
    c.beginPath();for(let i=-3;i<=3;i++){c.moveTo(i*3.4,-IR);c.lineTo(i*3.4,IR);c.moveTo(-IR,i*3.4);c.lineTo(IR,i*3.4);}line(c,LIGHT,.09,.3);
    c.beginPath();c.moveTo(-IR,0);c.lineTo(IR,0);c.moveTo(0,-IR);c.lineTo(0,IR);line(c,CYAN,.14,.55);
    ORB.forEach((o,i)=>{c.save();c.rotate(o*DEG);c.beginPath();c.ellipse(0,0,8.6,3.55,0,0,TAU*clamp(v*1.35-i*.17,0,1));line(c,LIGHT,.32);c.restore();});
    c.beginPath();c.arc(0,0,3.7,-Math.PI/2,-Math.PI/2+TAU*v);line(c,LIGHT,.32);
    const a=-Math.PI/2+TAU*v;c.beginPath();c.moveTo(0,0);c.lineTo(3.7*Math.cos(a),3.7*Math.sin(a));line(c,CYAN,.2,.9);
    c.fillStyle=NAVY;[[8.6,0],[-8.6,0],[0,3.55],[0,-3.55]].forEach(([x,y])=>{c.save();c.rotate(ORB[1]*DEG);c.fillRect(x-.55,y-.55,1.1,1.1);c.strokeStyle=CYAN;c.lineWidth=.2;c.strokeRect(x-.55,y-.55,1.1,1.1);c.restore();});
    c.fillStyle=CYAN;ring(c,.62);c.fill();
  },
  /* booklets: real covers, turned like pages */
  booklets(c,s){
    if(s.b)cover(c,s.b,IR);
    if(s.a&&s.q<1){const x=lerp(-IR,IR,eIO(s.q));c.save();c.beginPath();c.rect(x,-IR,2*IR,2*IR);c.clip();cover(c,s.a,IR,(x+IR)*.25);c.restore();
      const g=c.createLinearGradient(x-3.4,0,x+1.4,0);g.addColorStop(0,'rgba(10,14,28,0)');g.addColorStop(.68,'rgba(10,14,28,.75)');g.addColorStop(.7,'rgba(242,245,250,.85)');g.addColorStop(1,'rgba(242,245,250,0)');c.fillStyle=g;c.fillRect(x-3.4,-IR,4.8,2*IR);}
    glass(c,IR);
    c.beginPath();for(let i=0;i<72;i++){const a=i*5*DEG,r=IR+.5+(i%3?.0:.5);c.moveTo(IR*Math.cos(a)*.985,IR*Math.sin(a)*.985);c.lineTo((r-1.2)*Math.cos(a),(r-1.2)*Math.sin(a));}line(c,LIGHT,.1,.5);
  },
  /* reels: the poster swipes up; the ring is the story bar */
  reels(c,s){
    const y=2*IR*(1-eIO(s.q));
    if(s.a&&s.q<1)cover(c,s.a,IR,0,y-2*IR);
    if(s.b)cover(c,s.b,IR,0,s.q<1?y:0);
    glass(c,IR);
    s.after=()=>{const n=s.n||5,gap=.09;c.lineCap='round';for(let i=0;i<n;i++){const a0=-Math.PI/2+i*TAU/n+gap,a1=-Math.PI/2+(i+1)*TAU/n-gap,k=i<s.i?1:i===s.i?s.life:0;c.beginPath();c.arc(0,0,IR+.95,a0,a1);line(c,LIGHT,.34,.22);if(k>0){c.beginPath();c.arc(0,0,IR+.95,a0,lerp(a0,a1,k));line(c,CYAN,.42);}}c.lineCap='butt';};
  },
  /* editing: a frame cut into takes, inside a round waveform */
  editing(c,s){
    const f=s.b;if(f){for(let i=0;i<4;i++){const h=IR/2,y=-IR+i*h,off=Math.sin(s.beat*1.7+i*2.1)*3.2*Math.pow(1-(s.t*1.25%1),3);c.save();c.beginPath();c.rect(-IR,y,2*IR,h+.03);c.clip();cover(c,f,IR,off);c.restore();}}
    glass(c,IR);
    s.after=()=>{const n=84,p=(s.t/6)%1;c.beginPath();for(let i=0;i<n;i++){const v=s.wave[i%s.wave.length]*(.55+.45*Math.sin(s.t*5+i*.6)),a=-Math.PI/2+i/n*TAU,on=i/n<p;if(!on)continue;c.moveTo((IR+.5)*Math.cos(a),(IR+.5)*Math.sin(a));c.lineTo((IR+.7+v*2.3)*Math.cos(a),(IR+.7+v*2.3)*Math.sin(a));}line(c,CYAN,.3);
      c.beginPath();for(let i=0;i<n;i++){const v=s.wave[i%s.wave.length],a=-Math.PI/2+i/n*TAU;if(i/n<p)continue;c.moveTo((IR+.5)*Math.cos(a),(IR+.5)*Math.sin(a));c.lineTo((IR+.7+v*1.5)*Math.cos(a),(IR+.7+v*1.5)*Math.sin(a));}line(c,LIGHT,.26,.32);};
  },
  /* photo: an aperture with a product behind it; a tap fires the shutter */
  photo(c,s){
    const g=c.createRadialGradient(-2.5,-3,0,0,0,IR);g.addColorStop(0,'#5b74a8');g.addColorStop(.5,'#22304f');g.addColorStop(1,'#0c1222');c.fillStyle=g;ring(c,IR);c.fill();
    c.save();c.translate(0,.8);c.fillStyle='#dfe8f7';c.fillRect(-.95,-5.4,1.9,1.7);
    let b=c.createLinearGradient(-2.6,0,2.6,0);b.addColorStop(0,'#f2f5fa');b.addColorStop(.3,'#93a7cc');b.addColorStop(.85,'#26344f');b.addColorStop(1,CYAN);c.fillStyle=b;
    c.beginPath();c.roundRect(-2.6,-3.6,5.2,8.2,1.1);c.fill();c.fillStyle='rgba(10,14,28,.72)';c.fillRect(-1.6,-.4,3.2,2.6);c.restore();
    if(s.flash>0){c.fillStyle='rgba(242,245,250,'+(s.flash*.9).toFixed(3)+')';ring(c,IR);c.fill();}
    const n=7,base=5.7+Math.sin(s.t*.9)*1.5,op=Math.max(.01,base*(1-s.shut)),tw=(1-op/8)*.75;
    for(let i=0;i<n;i++){const a=i*TAU/n+tw;c.save();c.rotate(a);c.beginPath();c.moveTo(op,-1.4);c.lineTo(op,IR*1.25);c.lineTo(IR*1.4,IR*1.25);c.lineTo(IR*1.4,-IR*.62);c.closePath();c.fillStyle=i%2?'#141d33':'#18223c';c.fill();c.strokeStyle='rgba(242,245,250,.34)';c.lineWidth=.12;c.stroke();c.restore();}
    s.after=()=>{c.beginPath();for(let i=0;i<48;i++){const a=i*7.5*DEG,l=i%6?.5:1.05;c.moveTo((IR+.55)*Math.cos(a),(IR+.55)*Math.sin(a));c.lineTo((IR+.55+l)*Math.cos(a),(IR+.55+l)*Math.sin(a));}line(c,LIGHT,.14,.55);
      const a=-Math.PI/2+(base-4.2)/3*2.2;c.fillStyle=CYAN;c.beginPath();c.arc((IR+2.2)*Math.cos(a),(IR+2.2)*Math.sin(a),.42,0,TAU);c.fill();};
  },
  /* digital: a site that resolves from coarse blocks to the real thing */
  digital(c,s){
    const f=s.b;if(!f)return;
    const p=clamp(s.age/1.7,0,1),n=p<1?Math.round(5*Math.pow(2,p*4.2)):0;
    if(n&&n<84){const m=s.mini;m.canvas.width=m.canvas.height=n;const k=Math.max(n/f.width,n/f.height),w=f.width*k,h=f.height*k;m.drawImage(f,(n-w)/2,(n-h)*.2,w,h);c.imageSmoothingEnabled=false;c.drawImage(m.canvas,-IR,-IR,2*IR,2*IR);c.imageSmoothingEnabled=true;}
    else cover(c,f,IR);
    glass(c,IR);
    s.after=()=>{c.lineCap='round';c.lineJoin='round';const w=IR+2.3,a=.42+.5*Math.abs(Math.sin(s.t*1.6));c.beginPath();c.moveTo(-w,-2.3);c.lineTo(-w-2.1,0);c.lineTo(-w,2.3);c.moveTo(w,-2.3);c.lineTo(w+2.1,0);c.lineTo(w,2.3);line(c,CYAN,.42,a);c.lineCap='butt';};
  },
  /* studio: three irises that settle into one */
  studio(c,s){
    c.fillStyle='#0c1326';ring(c,IR);c.fill();
    const d=3.1+1.5*Math.sin(s.t*.7),col=[CYAN,VIOLET,LIGHT];c.globalCompositeOperation='screen';
    for(let i=0;i<3;i++){const a=-Math.PI/2+i*TAU/3+s.t*.22;c.save();c.translate(d*Math.cos(a),d*Math.sin(a));const g=c.createRadialGradient(0,0,0,0,0,5.6);g.addColorStop(0,col[i]);g.addColorStop(1,'rgba(10,14,28,0)');c.globalAlpha=i===2?.42:.62;c.fillStyle=g;ring(c,5.6);c.fill();c.globalAlpha=1;ring(c,5.6);line(c,LIGHT,.16,.7);c.restore();}
    c.globalCompositeOperation='source-over';c.fillStyle=LIGHT;ring(c,.8);c.fill();
  },
  /* products: a planet of ours with three moons */
  products(c,s){
    const g=c.createRadialGradient(-2.6,-3,.5,0,0,7);g.addColorStop(0,'#dff9ff');g.addColorStop(.22,CYAN);g.addColorStop(.7,'#0b4a78');g.addColorStop(1,'#0a1530');
    c.fillStyle='#0b1122';ring(c,IR);c.fill();c.fillStyle=g;ring(c,5);c.fill();
    c.save();c.rotate(-16*DEG);for(let i=0;i<3;i++){c.beginPath();c.ellipse(0,0,6.9+i*1.45,2+i*.5,0,0,TAU);line(c,LIGHT,.13,.5);
      const a=s.t*(.62-.14*i)+i*2.2,x=(6.9+i*1.45)*Math.cos(a),y=(2+i*.5)*Math.sin(a);if(y<0&&Math.hypot(x,y)<5)continue;c.fillStyle=[LIGHT,CYAN,VIOLET][i];c.beginPath();c.arc(x,y,.72,0,TAU);c.fill();}c.restore();
  },
  /* services: six marks, and the eye reads them one by one */
  services(c,s){
    if(s.b){if(s.a&&s.q<1){c.globalAlpha=1;cover(c,s.a,IR);}c.globalAlpha=eIO(s.q);cover(c,s.b,IR);c.globalAlpha=1;}
    glass(c,IR);
    s.after=()=>{for(let i=0;i<6;i++){const a=-Math.PI/2+i*TAU/6,on=i===s.i%6;c.beginPath();c.arc((IR+2)*Math.cos(a),(IR+2)*Math.sin(a),on?.8:.42,0,TAU);c.fillStyle=on?CYAN:'rgba(242,245,250,.55)';c.fill();}
      const a=-Math.PI/2+(s.i%6)*TAU/6;c.beginPath();c.arc(0,0,IR+2,a-.3,a+.3);line(c,CYAN,.24,.8);};
  },
  /* contact: the eye listens; waves leave the pupil */
  contact(c,s){
    c.fillStyle='#0c1326';ring(c,IR);c.fill();
    for(let i=0;i<5;i++){const u=((s.t*.28+i/5)%1);ring(c,1.2+u*(IR-1.2));line(c,CYAN,.26,(1-u)*.85);}
    c.fillStyle=CYAN;ring(c,1.15+s.push*.9);c.fill();
  },
  /* the lost page: an empty sky and a pupil that keeps looking */
  lost(c,s){
    c.fillStyle='#060912';ring(c,IR);c.fill();
    for(const p of s.dust){const a=.35+.65*Math.abs(Math.sin(s.t*p[2]+p[3]));c.globalAlpha=a*.8;c.fillStyle=p[3]>5?CYAN:LIGHT;c.fillRect(p[0]*IR,p[1]*IR,p[4],p[4]);}c.globalAlpha=1;
    ring(c,3.3);line(c,LIGHT,.24,.9);c.fillStyle=CYAN;ring(c,1);c.fill();
  }
};
const HOLD={booklets:4.2,reels:3.6,editing:4.8,digital:4.6,services:3.2};

export function mountEye(host){
  const kind=host.dataset.eye,paint=IRIS[kind],cv=D.createElement('canvas'),c=cv.getContext('2d');if(!c)return null;
  host.prepend(cv);
  const r0=rng(41),s={t:0,q:1,life:0,age:9,i:0,n:0,a:null,b:null,beat:0,shut:0,flash:0,push:0,after:null,wave:Array.from({length:21},()=>.25+r0()*.75),dust:Array.from({length:60},()=>{const a=r0()*TAU,r=Math.sqrt(r0());return[r*Math.cos(a),r*Math.sin(a),.4+r0()*1.6,r0()*6.283,.12+r0()*.22];}),mini:kind==='digital'?D.createElement('canvas').getContext('2d'):null};
  const shutEye=host.hasAttribute('data-closed');
  let W=0,HH=0,k=1,dpr=1,vis=false,run=false,last=0,gx=0,gy=0,tx=0,ty=0,free=true,o=shutEye?0:(RM?1:0),blinkAt=0,blinkT=-1,wake=0,swapAt=0,shotAt=-1;
  const names=(host.dataset.pics||'').split(',').filter(Boolean),pics=[],asked=new Set();s.n=names.length;
  const size=()=>{const b=host.getBoundingClientRect();if(!b.width)return;W=b.width;HH=b.height;dpr=Math.min(devicePixelRatio||1,2);cv.width=Math.round(W*dpr);cv.height=Math.round(HH*dpr);k=Math.min(W/46,HH/42);};
  const need=i=>{const j=i%names.length,n=names[j];if(!n||pics[j]||asked.has(j))return;asked.add(j);const im=new Image();im.onerror=()=>setTimeout(()=>asked.delete(j),4000);im.decoding='async';im.onload=()=>{pics[j]=im;if(!s.b){s.b=im;s.age=0;}if(RM||!run)draw();};im.src=host.dataset.base+n+'.webp';};
  if(names.length){need(0);}
  const next=()=>{if(names.length<2)return;const j=(s.i+1)%names.length;need(j);if(!pics[j])return;s.a=s.b;s.b=pics[j];s.i=j;s.q=0;s.age=0;swapAt=s.t;need(j+1);};
  function draw(){
    if(!W)return;
    c.setTransform(dpr*k,0,0,dpr*k,cv.width/2,cv.height/2);c.clearRect(-40,-40,80,80);
    ORB.forEach((an,i)=>{c.save();c.rotate(an*DEG);c.beginPath();c.ellipse(0,0,A,B,0,0,TAU);line(c,LIGHT,.2,.26);c.restore();});
    const h=H*o;s.after=null;
    c.save();lids(c,h);c.fillStyle=NAVY;c.fill();c.clip();
    if(h>.1){c.save();c.translate(gx,gy);c.save();ring(c,IR);c.clip();paint(c,s);c.restore();ring(c,IR);line(c,LIGHT,.28,.75);if(s.after)s.after();c.restore();
      /* the upper lid throws a little shade on the eye */
      const g=c.createLinearGradient(0,-h,0,-h+7);g.addColorStop(0,'rgba(6,9,18,.6)');g.addColorStop(1,'rgba(6,9,18,0)');c.fillStyle=g;c.fillRect(-L,-h,2*L,7);}
    c.restore();
    lids(c,h);c.lineJoin='round';line(c,LIGHT,.36);
    if(shutEye){c.beginPath();for(let i=-4;i<=4;i++){const x=i*3.9,y=Math.cos(i*.29)*1.1;c.moveTo(x,.3);c.lineTo(x*1.07,2.2+y);}line(c,LIGHT,.28,.8);}
    for(let i=0;i<3;i++){const th=s.t*[.34,-.26,.2][i]+[.9,2.6,5.2][i],al=ORB[i]*DEG,ex=A*Math.cos(th),ey=B*Math.sin(th);c.globalAlpha=.55+.45*Math.sin(th);c.fillStyle=[CYAN,LIGHT,VIOLET][i];c.beginPath();c.arc(ex*Math.cos(al)-ey*Math.sin(al),ex*Math.sin(al)+ey*Math.cos(al),[.52,.4,.44][i],0,TAU);c.fill();}
    c.globalAlpha=1;
  }
  function frame(now){
    if(!vis||RM){run=false;return;}
    const dt=Math.min(.05,(now-last)/1000||0);last=now;s.t+=dt;s.age+=dt;s.q=Math.min(1,s.q+dt/.9);s.beat=Math.floor(s.t*1.25);s.push=Math.max(0,s.push-dt*3);
    const hold=HOLD[kind];if(hold&&names.length>1){s.life=clamp((s.t-swapAt)/hold,0,1);if(s.t-swapAt>hold)next();}
    if(shotAt>=0){const e=(s.t-shotAt)/.52;if(e>=1){shotAt=-1;s.shut=s.flash=0;}else{s.shut=e<.4?eIO(e/.4):1-eIO((e-.4)/.6);s.flash=e>.38?Math.max(0,1-(e-.38)*2.4):0;}}
    if(!shutEye){
      if(!wake)wake=now;const w=clamp((now-wake-180)/900,0,1);o=1-(1-w)**4;
      if(!blinkAt)blinkAt=now+4200+Math.random()*3000;
      if(now>blinkAt&&blinkT<0)blinkT=now;
      if(blinkT>=0){const e=(now-blinkT)/340;if(e>=1){blinkT=-1;blinkAt=now+6500+Math.random()*7000;}else o=Math.min(o,e<.42?1-eIO(e/.42):eIO((e-.42)/.58));}
    }
    if(free){tx=kind==='lost'?Math.sin(s.t*.9)*5.2+Math.sin(s.t*2.3)*1.6:Math.sin(s.t*.37)*2.4;ty=kind==='lost'?Math.sin(s.t*1.3+1)*1.8:Math.sin(s.t*.53+1.3)*1.1;}
    gx=lerp(gx,tx,.08);gy=lerp(gy,ty,.08);
    draw();requestAnimationFrame(frame);
  }
  const kick=()=>{size();if(RM){if(!shutEye)o=1;draw();return;}if(!run&&vis){run=true;last=performance.now();requestAnimationFrame(frame);}};
  const look=(x,y)=>{const b=cv.getBoundingClientRect(),dx=x-(b.left+b.width/2),dy=y-(b.top+b.height/2),d=Math.hypot(dx,dy)||1,m=Math.min(1,d/(b.width*.8));free=false;tx=dx/d*5.4*m;ty=dy/d*2.6*m;};
  D.addEventListener('pointermove',e=>{if(vis&&e.pointerType==='mouse')look(e.clientX,e.clientY);},{passive:true});
  D.documentElement.addEventListener('pointerleave',()=>{free=true;});
  host.addEventListener('click',()=>{if(RM)return;if(kind==='photo')shotAt=s.t;else if(names.length>1){swapAt=-99;next();}else blinkAt=1;});
  seen(host,on=>{vis=on;if(on)kick();});
  onResize(()=>{if(vis){size();if(RM)draw();}});
  R.addEventListener('se:motion',()=>kick());
  return{look,rest:()=>{free=true;},push:()=>{s.push=1;},redraw:kick,still(t){s.t=t;o=shutEye?0:1;s.q=1;s.age=9;s.life=.55;size();draw();}};
}
const host=D.querySelector('.ins[data-eye]');
export const eye=host?mountEye(host):null;
