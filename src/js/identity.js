/* Identity: the twelve stations, colours you can copy, the carousel post. */
import './eye.js';
import {$,$$,RM,DEG,D,t,copyText,seen} from './core.js';

const ring=$('#ring'),sts=$$('.st'),ixs=$$('.ix');
if(ring){
  const rc=$('.ring-c'),out={p:$('#rc-p'),n:$('#rc-n'),t:$('#rc-t'),d:$('#rc-d')},prog=$('#ring-prog'),tk=$('#ring-ticks');
  /* the words come from the list beside the ring, so they are written once */
  const data=ixs.map(x=>({p:x.closest('ul').previousElementSibling.firstChild.textContent.trim(),t:$('b',x).textContent.trim(),d:$('.d',x).textContent.trim()}));
  let act=0,hold=0,timer=0;
  let d='';for(let i=0;i<60;i++){const a=i*6*DEG,r1=i%5===0?58.6:59.6,r2=61;d+='M'+(50+r1*Math.sin(a)).toFixed(2)+' '+(50-r1*Math.cos(a)).toFixed(2)+'L'+(50+r2*Math.sin(a)).toFixed(2)+' '+(50-r2*Math.cos(a)).toFixed(2);}
  tk.setAttribute('d',d);
  const set=(i,user)=>{
    if(i===act&&!user)return;
    act=i;
    sts.forEach((s,j)=>s.setAttribute('aria-pressed',String(j===i)));
    ixs.forEach((x,j)=>{if(j===i)x.setAttribute('aria-current','true');else x.removeAttribute('aria-current');});
    out.p.textContent=data[i].p;out.n.textContent=String(i+1).padStart(2,'0');out.t.textContent=data[i].t;out.d.textContent=data[i].d;
    prog.style.strokeDashoffset=String(1-i/12);
    if(!RM&&rc.animate)rc.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:620,easing:'cubic-bezier(.16,1,.3,1)'});
    if(user)hold=performance.now()+9000;
  };
  sts.forEach(s=>s.addEventListener('click',()=>set(+s.dataset.i,true)));
  ixs.forEach(x=>{
    const f=()=>set(+x.dataset.i,true);
    x.addEventListener('click',f);x.addEventListener('focus',f);
    x.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')f();});
  });
  seen(ring,on=>{clearInterval(timer);if(on)timer=setInterval(()=>{if(RM||D.hidden||performance.now()<hold||ring.matches(':hover')||ring.contains(D.activeElement))return;set((act+1)%12,false);},2900);},{threshold:.35});
}
$$('.sw').forEach(b=>b.addEventListener('click',()=>copyText(b.dataset.hex,t('انسخ اللون ','Color copied: ')+b.dataset.hex)));

const igm=$('.ig-media');
if(igm){
  const tr=$('.ig-track',igm),dots=$$('.ig-dots i');let i=0;tr.dir='rtl';
  const go=n=>{i=(n+3)%3;tr.style.transform='translateX('+(i*100)+'%)';dots.forEach((d,j)=>d.classList.toggle('on',j===i));};
  $('.ig-prev',igm).addEventListener('click',()=>go(i-1));
  $('.ig-next',igm).addEventListener('click',()=>go(i+1));
}
