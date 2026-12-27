/* Services index: the stack of cards and the trajectory of a project. */
import './scenes.js';
import {$,$$,RM,clamp,onScroll,onResize,seen} from './core.js';

const sks=$$('.sk');
sks.forEach(k=>seen(k,on=>k.classList.toggle('play',on),{threshold:.3}));
onScroll(()=>{
  if(innerWidth<980)return;
  for(let i=0;i<sks.length;i++){
    let p=0;
    if(i<sks.length-1){const a=sks[i].getBoundingClientRect(),b=sks[i+1].getBoundingClientRect();p=clamp(1-(b.top-(96+(i+1)*12))/a.height,0,1);}
    sks[i].firstElementChild.style.setProperty('--d',p.toFixed(3));
  }
});

/* a satellite travels the trajectory */
const done=$('#tr-done'),sat=$('#tr-sat'),nodes=$$('.node'),traj=$('.traj');
if(done){
  let len=0;const at=[];
  const layout=()=>{
    len=done.getTotalLength();at.length=0;
    [875,625,375,125].forEach(nx=>{let best=0,bd=1e9;for(let s=0;s<=400;s++){const d=Math.abs(done.getPointAtLength(len*s/400).x-nx);if(d<bd){bd=d;best=s/400;}}at.push(best);});
  };
  const follow=()=>{
    if(!len)return;
    const r=traj.getBoundingClientRect(),vh=innerHeight,p=RM?1:clamp((vh*.82-r.top)/(vh*.62),0,1);
    done.setAttribute('stroke-dashoffset',String(1-p));
    const pt=done.getPointAtLength(len*p);
    sat.style.left=(pt.x/10)+'%';sat.style.top=(pt.y/2.4)+'%';
    nodes.forEach((n,i)=>n.classList.toggle('on',p>=at[i]-.004));
  };
  layout();onScroll(follow);onResize(()=>{layout();follow();});
}
