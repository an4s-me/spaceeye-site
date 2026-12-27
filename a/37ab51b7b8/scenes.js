/* The small working models used on the service pages. Each one runs only while it is on screen. */
import './eye.js';
import {$,$$,RM,moving,D,clamp,rng,seen} from './core.js';

/* designs inside the cards play while they are in view (reduced motion: the stylesheet shows their finished state) */
$$('.vis,.fans').forEach(v=>seen(v,on=>v.classList.toggle('play',on),{threshold:.3}));
$$('.wave').forEach(w=>{const r=rng(77);for(let i=0;i<64;i++){const v=.16+Math.abs(Math.sin(i*.37))*.5*r()+r()*.32,b=D.createElement('i');b.style.setProperty('--h',Math.round(v*100)+'%');w.appendChild(b);}});

/* ---------- reel: scenes advance on their own; tap to skip ---------- */
$$('.rl-stage').forEach(st=>{
  let s=0,t=0,vis=false;const phone=$('.phone',st);
  const set=n=>{
    s=(n+3)%3;st.dataset.s=String(s);
    st.classList.remove('run');void st.offsetWidth;clearTimeout(t);
    if(vis&&!RM){st.classList.add('run');t=setTimeout(()=>set(s+1),3200);}
  };
  seen(st,on=>{vis=on;if(on)set(s);else{clearTimeout(t);st.classList.remove('run');}},{threshold:.4});
  if(phone&&phone.hasAttribute('tabindex')){
    phone.addEventListener('click',e=>{const r=phone.getBoundingClientRect();set((e.clientX-r.left)>r.width*.66?s-1:s+1);});
    phone.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();set(s+1);}});
  }
});

/* ---------- editing: grab the playhead and scrub the whole piece ---------- */
const LEN=4000;
$$('.mx').forEach(mx=>{
  const tl=$('.mx-tl',mx),tc=$('.mx-tc',mx),anims=()=>mx.getAnimations?mx.getAnimations({subtree:true}):[];
  let timer=0,scrub=false;
  const read=()=>{
    const a=anims().find(x=>x.animationName==='mxph');if(!tc||!a||a.currentTime==null)return;
    const t=(a.currentTime%LEN)/1000,sec=Math.floor(t),f=Math.floor((t-sec)*25);
    tc.textContent='00:0'+sec+':'+String(f).padStart(2,'0');
  };
  seen(mx,on=>{clearInterval(timer);if(on&&!RM)timer=setInterval(read,80);});
  if(!tl)return;
  const at=x=>{const r=tl.getBoundingClientRect(),x0=r.left+40,x1=r.right-10;return clamp((x-x0)/(x1-x0),0,.999)*LEN;};
  const seek=t=>{anims().forEach(a=>{try{a.pause();a.currentTime=t;}catch(_){}});read();};
  tl.addEventListener('pointerdown',e=>{if(!mx.closest('.play')||e.button!==0)return;scrub=true;mx.classList.add('scrub');try{tl.setPointerCapture(e.pointerId);}catch(_){}seek(at(e.clientX));});
  tl.addEventListener('pointermove',e=>{if(scrub)seek(at(e.clientX));});
  const end=()=>{if(!scrub)return;scrub=false;mx.classList.remove('scrub');anims().forEach(a=>{try{a.play();}catch(_){}});};
  tl.addEventListener('pointerup',end);tl.addEventListener('pointercancel',end);
});
/* editing page title: a live timecode that runs with the playhead (6 s loop, 25 fps) */
const tcEl=$('.sig-tl .stc');
if(tcEl)moving(()=>{
  let timer=0;const t0=performance.now();
  seen(tcEl,on=>{
    clearInterval(timer);if(!on)return;
    timer=setInterval(()=>{const t=((performance.now()-t0)%6000)/1000,sec=Math.floor(t),f=Math.floor((t-sec)*25);tcEl.textContent='00:00:'+String(sec).padStart(2,'0')+':'+String(f).padStart(2,'0');},40);
  });
});

/* ---------- photo: the key light follows the pointer or the slider ---------- */
const lt=$('#lt');
if(lt){
  const rg=$('#lx',lt),sl=$('.slider',lt);
  const set=v=>{const lx=clamp(v,-1,1);lt.style.setProperty('--lx',lx.toFixed(3));sl.style.setProperty('--v',String(Math.round((lx+1)*50)));if(D.activeElement!==rg)rg.value=String(Math.round(lx*60));};
  rg.addEventListener('input',()=>set(rg.value/60));
  lt.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||e.target===rg)return;const r=lt.getBoundingClientRect();set(((e.clientX-r.left)/r.width)*2-1);});
  set(rg.value/60);
}
const ph=$('.sig-ph');
if(ph)ph.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const b=ph.getBoundingClientRect();ph.classList.add('lit');
  ph.style.setProperty('--plx',((e.clientX-b.left)/b.width*100).toFixed(1)+'%');ph.style.setProperty('--ply',((e.clientY-b.top)/b.height*100).toFixed(1)+'%');
},{passive:true});

/* ---------- digital: bars or line (the same numbers, two shapes) ---------- */
$$('.chm').forEach(ch=>{
  const bs=$$('.chm-tg button',ch);let user=false;
  const set=v=>{ch.classList.toggle('as-line',v==='line');bs.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)));};
  bs.forEach(b=>b.addEventListener('click',()=>{user=true;set(b.dataset.v);}));
  seen(ch,on=>{if(user)return;if(on)setTimeout(()=>{if(!user)set('line');},600);else set('bars');},{threshold:.5});
});

/* ---------- studio: naming a craft lights its circle ---------- */
const vc=$$('.venn .c');
$$('.ex li').forEach((li,i)=>{
  li.addEventListener('pointerenter',()=>vc.forEach((c,j)=>c.classList.toggle('on',j===i)));
  li.addEventListener('pointerleave',()=>vc.forEach(c=>c.classList.remove('on')));
});
