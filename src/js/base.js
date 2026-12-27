/* Helpers with no page of their own to look after. */
export const D=document,R=D.documentElement;
export const $=(s,r=D)=>r.querySelector(s);
export const $$=(s,r=D)=>Array.from(r.querySelectorAll(s));
export const EN=R.lang==='en';
export const t=(ar,en)=>EN?en:ar;
export const route=R.dataset.r;
export const mqPhone=matchMedia('(max-width:979px)');
export const mqFine=matchMedia('(hover: hover) and (pointer: fine)');
const mqRM=matchMedia('(prefers-reduced-motion: reduce)');
export let RM=mqRM.matches;
mqRM.addEventListener('change',e=>{RM=e.matches;R.dispatchEvent(new CustomEvent('se:motion'));});
/* set up a moving part now, or as soon as the device allows motion again */
export function moving(f){let done=false;const go=()=>{if(!RM&&!done){done=true;f();}};go();R.addEventListener('se:motion',go);}

export const clamp=(v,a,b)=>v<a?a:v>b?b:v;
export const lerp=(a,b,k)=>a+(b-a)*k;
export const eIO=k=>k<.5?4*k*k*k:1-((-2*k+2)**3)/2;
export const DEG=Math.PI/180;
export const rng=seed=>{let s=seed%2147483647||1;return()=>(s=s*16807%2147483647)/2147483647;};
export const css=name=>getComputedStyle(R).getPropertyValue(name).trim();

export function tween(ms,step,done){
  const t0=performance.now();
  const f=now=>{const k=clamp((now-t0)/ms,0,1);step(k);if(k<1)requestAnimationFrame(f);else done&&done();};
  requestAnimationFrame(f);
}
/* one rAF per scroll burst, shared by everything that follows the scroll */
const scrollers=[];let ticking=false;
const runScroll=()=>{ticking=false;for(const f of scrollers)f(scrollY);};
export function onScroll(f){scrollers.push(f);f(scrollY);}
addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(runScroll);}},{passive:true});
/* width changes only: a phone's address bar must not count as a resize */
const sizers=[];let lastW=innerWidth,sizeT=0;
export function onResize(f){sizers.push(f);}
addEventListener('resize',()=>{if(mqPhone.matches&&innerWidth===lastW)return;lastW=innerWidth;clearTimeout(sizeT);sizeT=setTimeout(()=>sizers.forEach(f=>f()),160);});
export const seen=(el,f,o)=>{const io=new IntersectionObserver(es=>f(es[es.length-1].isIntersecting,es[es.length-1]),o);io.observe(el);return io;};
export const store={
  get(k){try{return sessionStorage.getItem(k);}catch(e){return null;}},
  set(k,v){try{sessionStorage.setItem(k,v);return true;}catch(e){return false;}},
  del(k){try{sessionStorage.removeItem(k);}catch(e){}}
};
