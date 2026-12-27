/* Shared by every page: navigation, the blink between pages, contact panel, menu, footer. */
export * from './base.js';
import {D,R,$,$$,EN,t,RM,mqPhone,mqFine,clamp,lerp,eIO,DEG,rng,tween,onScroll,onResize,seen,store} from './base.js';

/* the first version kept unfinished messages on the device for ever; clear what it left */
try{localStorage.removeItem('se-brief-v2');}catch(e){}

/* ---------- toast + copy ---------- */
const toastEl=$('.toast');let toastT=0;
export function toast(msg){toastEl.textContent=msg;toastEl.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>toastEl.classList.remove('on'),2600);}
export async function copyText(txt,ok){
  try{await navigator.clipboard.writeText(txt);toast(ok);return true;}
  catch(e){toast(t('ما قدرنا ننسخ تلقائياً. انسخه يدوياً من الصفحة.','We could not copy automatically. Please copy it manually from the page.'));return false;}
}
$$('[data-copy]').forEach(b=>b.addEventListener('click',()=>copyText(b.dataset.copy,t('انسخ الرقم ','Number copied: ')+b.dataset.copy)));

/* ---------- film grain (static, very light) ---------- */
try{
  const c=D.createElement('canvas');c.width=c.height=180;
  const x=c.getContext('2d'),im=x.createImageData(180,180),r=rng(9);
  for(let i=0;i<im.data.length;i+=4){const v=r()*255|0;im.data[i]=im.data[i+1]=im.data[i+2]=v;im.data[i+3]=255;}
  x.putImageData(im,0,0);
  const g=D.createElement('div');g.className='grain';g.setAttribute('aria-hidden','true');g.style.backgroundImage='url('+c.toDataURL()+')';D.body.appendChild(g);
}catch(e){}

/* ---------- header: active pill, light sections ---------- */
const links=$$('.links a'),pill=$('.pill'),linksBox=$('.links'),curLink=links.find(l=>l.hasAttribute('aria-current'))||null;
function movePill(){
  if(!curLink||!linksBox.offsetParent){pill.style.opacity=0;return;}
  const lb=linksBox.getBoundingClientRect(),ab=curLink.getBoundingClientRect();
  pill.style.width=ab.width+'px';pill.style.transform='translateX('+(ab.left-lb.left)+'px)';pill.style.opacity=1;
}
export const fontsReady=Promise.race([D.fonts?D.fonts.ready:Promise.resolve(),new Promise(r=>setTimeout(r,1300))]);
movePill();fontsReady.then(()=>setTimeout(movePill,60));onResize(movePill);
const light=$('.identity');
if(light)seen(light,on=>$('.nav').classList.toggle('on-light',on),{rootMargin:'0px 0px -90% 0px'});
{const c=$('.svs'),a=c&&$('[aria-current]',c);if(a&&c.scrollWidth>c.clientWidth){const cr=c.getBoundingClientRect(),ar=a.getBoundingClientRect();c.scrollLeft+=ar.left+ar.width/2-cr.left-cr.width/2;}}

/* ---------- contact panel and menu ---------- */
const ccBtn=$('#cc-btn'),cc=$('#cc'),menuBtn=$('#menu-btn'),tbMore=$('.tb [data-tb=more]'),sheet=$('#sheet'),behind=[$('#main'),$('.foot')];
let ccY=0,opener=null;
function ccSet(open,back){
  if(open===R.classList.contains('cc-open'))return;
  R.classList.toggle('cc-open',open);ccBtn.setAttribute('aria-expanded',String(open));
  if(open){ccY=scrollY;$('a,button',cc).focus({preventScroll:true});}
  else if(back)ccBtn.focus({preventScroll:true});
}
ccBtn.addEventListener('click',()=>{menuSet(false);ccSet(!R.classList.contains('cc-open'));});
D.addEventListener('click',e=>{if(!cc.contains(e.target)&&!ccBtn.contains(e.target))ccSet(false);});
cc.addEventListener('click',e=>{if(e.target.closest('a'))setTimeout(()=>ccSet(false),60);});
cc.addEventListener('focusout',e=>{if(e.relatedTarget&&!cc.contains(e.relatedTarget)&&e.relatedTarget!==ccBtn)ccSet(false);});
onScroll(y=>{if(Math.abs(y-ccY)>140)ccSet(false);});
function menuSet(open,back){
  if(open===R.classList.contains('menu-open'))return;
  R.classList.toggle('menu-open',open);
  [menuBtn,tbMore].forEach(b=>b.setAttribute('aria-expanded',String(open)));
  sheet.toggleAttribute('inert',!open);sheet.setAttribute('aria-hidden',String(!open));
  behind.forEach(el=>el&&el.toggleAttribute('inert',open));
  D.body.style.overflow=open?'hidden':'';
  if(open){opener=D.activeElement;$('a',sheet).focus({preventScroll:true});}
  else if(back&&opener)opener.focus({preventScroll:true});
}
[menuBtn,tbMore].forEach(b=>b.addEventListener('click',()=>{ccSet(false);b.focus({preventScroll:true});menuSet(!R.classList.contains('menu-open'),true);}));
$$('a',sheet).forEach(a=>a.addEventListener('click',()=>menuSet(false)));
mqPhone.addEventListener('change',()=>menuSet(false));
D.addEventListener('keydown',e=>{if(e.key==='Escape'){ccSet(false,true);menuSet(false,true);}});
/* the tab bar steps aside while the on-screen keyboard is up */
D.addEventListener('focusin',e=>{R.classList.toggle('typing',!!e.target.closest('input:not([type=radio]):not([type=checkbox]):not([type=range]),textarea'));});
D.addEventListener('focusout',()=>R.classList.remove('typing'));

/* magnetic primary buttons */
if(mqFine.matches&&!RM)$$('.mag').forEach(b=>{
  b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.transform='translate('+((e.clientX-r.left-r.width/2)*.16).toFixed(1)+'px,'+((e.clientY-r.top-r.height/2)*.26).toFixed(1)+'px)';});
  b.addEventListener('pointerleave',()=>{b.style.transform='';});
});

/* ---------- the blink: the logo's eye closes on this page and opens on the next one ---------- */
const BK=$('.blink'),bkSvg=$('.blink svg'),bkF=$('.bk-fill'),bkLn=$('.bk-line'),bkDot=$('.bk-dot');
let bW=0,bH=0,bL=0,bMax=0,leaving=false;
function bkSize(){
  bW=innerWidth;bH=innerHeight;bL=Math.max(bW*1.1,bH*1.25);
  bkSvg.setAttribute('viewBox','0 0 '+bW+' '+bH);
  const hh=(h,dx)=>{const r=(bL*bL+h*h)/(2*h);return Math.sqrt(Math.max(0,r*r-dx*dx))-(r-h);};
  let lo=1,hi=bL;for(let i=0;i<32;i++){const m=(lo+hi)/2;if(hh(m,bW/2)>=bH/2+6)hi=m;else lo=m;}
  bMax=hi;bkDot.setAttribute('cx',bW/2);bkDot.setAttribute('cy',bH/2);
}
function bkLens(h){
  const cy=bH/2,x0=(bW/2-bL).toFixed(1),x1=(bW/2+bL).toFixed(1);
  if(h<.6)return'M'+x0+' '+cy+'H'+x1;
  const r=((bL*bL+h*h)/(2*h)).toFixed(1);
  return'M'+x0+' '+cy+'A'+r+' '+r+' 0 0 1 '+x1+' '+cy+'A'+r+' '+r+' 0 0 1 '+x0+' '+cy+'Z';
}
function bkSet(o){
  const l=bkLens(bMax*o),c=1-o;
  bkF.setAttribute('d','M0 0H'+bW+'V'+bH+'H0Z'+l);bkLn.setAttribute('d',l);
  bkLn.style.opacity=Math.min(1,c*1.8).toFixed(3);bkDot.style.opacity=(c*c*c*.9).toFixed(3);
}
const bkQ=()=>mqPhone.matches?.55:1;
function eyeOpen(){tween(430*bkQ(),k=>bkSet(1-(1-k)**4*1),()=>BK.classList.remove('on'));}
export function go(url){
  if(leaving)return;
  if(RM){location.href=url;return;}
  leaving=true;store.set('se-blink',String(Date.now()));
  bkSize();bkSet(1);BK.classList.add('on');
  tween(230*bkQ(),k=>bkSet(1-k*k*k),()=>{location.href=url;});
  /* still here after a while (no connection, cancelled): give the page back */
  setTimeout(()=>{if(leaving){leaving=false;store.del('se-blink');eyeOpen();}},7000);
}
D.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const a=e.target.closest('a[href]');if(!a||a.target||a.hasAttribute('download'))return;
  const u=new URL(a.href,location.href);
  if(a.classList.contains('lang-sw')&&location.hash)u.hash=location.hash;   /* the other language opens at the same place */
  if(u.origin!==location.origin||!/(\/|\.html)$/.test(u.pathname))return;
  if(u.pathname===location.pathname){
    if(!u.hash&&!location.hash){e.preventDefault();scrollTo({top:0,behavior:RM?'auto':'smooth'});}
    return;
  }
  if(RM&&!u.hash)return;
  e.preventDefault();go(u.href);
});
addEventListener('pageshow',e=>{if(e.persisted){leaving=false;menuSet(false);if(BK.classList.contains('on'))eyeOpen();}});
/* fetch the next page early, when a finger or a pointer lands on its link */
const asked=new Set([location.pathname]);
const early=e=>{
  const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target)return;
  const u=new URL(a.href,location.href);
  if(u.origin!==location.origin||!/(\/|\.html)$/.test(u.pathname)||asked.has(u.pathname)||(navigator.connection&&navigator.connection.saveData))return;
  asked.add(u.pathname);const l=D.createElement('link');l.rel='prefetch';l.href=u.origin+u.pathname;D.head.appendChild(l);
};
D.addEventListener('pointerover',early,{passive:true});D.addEventListener('touchstart',early,{passive:true});D.addEventListener('focusin',early);

/* ---------- opening: resolves when the eye has opened (or at once on a direct visit) ---------- */
const view=$('.view');
export const arrived=R.classList.contains('arrive');
export const opened=new Promise(res=>{
  if(arrived){bkSize();bkSet(0);BK.classList.add('on');}
  R.classList.remove('arrive');
  Promise.race([fontsReady,new Promise(r=>setTimeout(r,arrived?420:900))]).then(()=>{
    R.classList.add('ready');if(view)view.classList.add('in');
    if(arrived)eyeOpen();
    res();
  });
});

/* ---------- clock and year ---------- */
export function iraqTime(){try{return new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Baghdad',hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());}catch(e){return'';}}
const clocks=$$('#clock,[data-clock]');
(function tick(){const s=iraqTime();if(s)clocks.forEach(c=>{c.textContent=s;});setTimeout(tick,60050-Date.now()%60000);})();
$$('[data-year]').forEach(y=>{y.textContent=String(Math.max(2026,new Date().getFullYear()));});

/* ---------- footer: a satellite goes round the closing line, and carries the typed idea to the brief ---------- */
const orb=$('.orbit-h');
if(orb){
  const svB=$('.ob-back',orb),svF=$('.ob-front',orb),pB=$('path',svB),pF=$('path',svF),sB=$('.ob-sat',svB),sF=$('.ob-sat',svF),hd=$('.fcta-h',orb);
  const O={cx:0,cy:0,rx:0,ry:0,ph:-8*DEG,vis:false,t0:performance.now(),run:false};
  const pt=th=>{const c=Math.cos(th),s=Math.sin(th),cp=Math.cos(O.ph),sp=Math.sin(O.ph);return[O.cx+O.rx*c*cp-O.ry*s*sp,O.cy+O.rx*c*sp+O.ry*s*cp];};
  const size=()=>{
    const sb=svB.getBoundingClientRect(),hb=hd.getBoundingClientRect();if(!sb.width||!hb.width)return;
    O.cx=hb.left-sb.left+hb.width/2;O.cy=hb.top-sb.top+hb.height/2;O.rx=hb.width*.6;O.ry=hb.height*.64;
    const vb='0 0 '+sb.width.toFixed(1)+' '+sb.height.toFixed(1);svB.setAttribute('viewBox',vb);svF.setAttribute('viewBox',vb);
    const arc=(a,b)=>{let d='';for(let i=0;i<=56;i++){const q=pt(a+(b-a)*i/56);d+=(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1);}return d;};
    pB.setAttribute('d',arc(Math.PI,2*Math.PI));pF.setAttribute('d',arc(0,Math.PI));
  };
  const draw=now=>{
    const th=RM?.62*Math.PI:((now-O.t0)/10000*2*Math.PI)%(2*Math.PI),q=pt(th),front=Math.sin(th)>=0,on=front?sF:sB;
    on.setAttribute('cx',q[0].toFixed(1));on.setAttribute('cy',q[1].toFixed(1));sF.style.opacity=front?1:0;sB.style.opacity=front?0:1;
  };
  const loop=now=>{if(!O.vis){O.run=false;return;}draw(now);if(RM){O.run=false;return;}requestAnimationFrame(loop);};
  seen(orb,on=>{O.vis=on;if(on){size();if(!O.run){O.run=true;requestAnimationFrame(loop);}}});
  onResize(()=>{if(O.vis){size();if(RM)draw(0);}});
  fontsReady.then(()=>{if(O.vis){size();if(RM)draw(0);}});

  const lch=$('.lch'),inp=lch&&$('input',lch);let going=false;
  const land=txt=>{store.set('se-idea',txt);go(lch.getAttribute('action')+'#brief');};
  if(lch)lch.addEventListener('submit',e=>{
    e.preventDefault();const txt=inp.value.trim();if(going)return;
    if(!txt){inp.focus();lch.classList.remove('nudge');void lch.offsetWidth;lch.classList.add('nudge');return;}
    if(RM){land(txt);return;}
    size();let len=0;try{len=pF.getTotalLength();}catch(e){}
    if(!len){land(txt);return;}          /* nothing drawn yet (never scrolled into view): go straight there */
    going=true;const chip=D.createElement('span');chip.className='idea';chip.textContent=txt;orb.appendChild(chip);
    const hb=orb.getBoundingClientRect(),ib=inp.getBoundingClientRect(),sv=svF.getBoundingClientRect(),ox=sv.left-hb.left,oy=sv.top-hb.top,lf=len,lb=pB.getTotalLength();
    const w=chip.offsetWidth,h=chip.offsetHeight,sx=ib.left-hb.left+ib.width/2,sy=ib.top-hb.top+ib.height/2;inp.blur();
    /* the front arc is entered at its lowest point, straight above the field */
    const at=u=>{u=(u+.25)%1;const q=u<.5?pF.getPointAtLength(lf*u*2):pB.getPointAtLength(lb*(u-.5)*2);return[q.x+ox,q.y+oy,u>=.5];};
    tween(2300,q=>{
      const inn=eIO(clamp(q/.26,0,1)),u=q<.2?0:Math.pow((q-.2)/.8,1.25),o=at(u),x=clamp(lerp(sx,o[0],inn),w/2+8-hb.left,R.clientWidth-w/2-8-hb.left),y=lerp(sy,o[1],inn),dep=o[2]?.72:1;
      chip.classList.toggle('far',o[2]&&q>.3);
      chip.style.opacity=q>.92?(1-(q-.92)/.08).toFixed(2):(o[2]?.75:1);
      chip.style.transform='translate('+(x-w/2).toFixed(1)+'px,'+(y-h/2).toFixed(1)+'px) scale('+dep+')';
    },()=>{chip.remove();going=false;inp.value='';land(txt);});
  });
}

/* ---------- kept on the device: quicker next time, and it opens without a connection ---------- */
if(!R.hasAttribute('data-ix')&&isSecureContext&&'serviceWorker' in navigator)addEventListener('load',()=>setTimeout(async()=>{
  try{
    let u=new URL('../../sw.js',import.meta.url).href;
    if(window.trustedTypes)u=trustedTypes.createPolicy('spaceeye',{createScriptURL:x=>x}).createScriptURL(u);
    await navigator.serviceWorker.register(u);
    const reg=await navigator.serviceWorker.ready;
    if(!(navigator.connection&&navigator.connection.saveData))reg.active.postMessage({keep:EN?'en':'ar'});
  }catch(e){}
},2500));
