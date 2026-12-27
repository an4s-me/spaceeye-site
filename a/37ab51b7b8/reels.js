/* Reels: six coded reels on one clock, the real videos, and the YouTube cards. */
import './scenes.js';
import {D,R,$,$$,RM,moving,t,seen} from './core.js';

/* ---------- six live reels: one rAF clock for every visible one ---------- */
{
  const all=$$('.rv-ph').map(ph=>{
    const s=$('.rv-s',ph),L=+s.dataset.len||8;
    return{ph,L,t:0,vis:false,pz:false,bar:$('.rv-bar i',ph),els:$$('[data-at]',s).map(e=>({e,a:+e.dataset.at,o:e.dataset.out!=null?+e.dataset.out:L-.45,on:false}))};
  });
  const paint=r=>{for(const x of r.els){const on=r.t>=x.a&&r.t<x.o;if(on!==x.on){x.on=on;x.e.classList.toggle('on',on);}}r.bar.style.transform='scaleX('+(r.t/r.L).toFixed(4)+')';};
  if(RM)all.forEach(r=>{r.t=r.L-.7;paint(r);r.ph.classList.add('vis');});
  moving(()=>{
    let last=0,raf=0;
    const tick=now=>{
      const dt=last?Math.min(.1,(now-last)/1000):0;last=now;let any=false;
      for(const r of all){if(!r.vis||r.pz)continue;any=true;r.t=(r.t+dt)%r.L;paint(r);}
      if(any)raf=requestAnimationFrame(tick);else{raf=0;last=0;}
    };
    const kick=()=>{if(!raf){last=0;raf=requestAnimationFrame(tick);}};
    all.forEach(r=>{
      paint(r);
      seen(r.ph,on=>{r.vis=on;r.ph.classList.toggle('vis',on);kick();},{threshold:.3});
      r.ph.addEventListener('click',()=>{r.pz=!r.pz;r.ph.classList.toggle('pz',r.pz);r.ph.setAttribute('aria-pressed',String(r.pz));if(!r.pz)kick();});
    });
  });
}

/* ---------- videos ---------- */
const vids=$$('.vp video');
const alone=v=>vids.forEach(o=>{if(o!==v&&!o.paused)o.pause();});
/* a video that cannot load says so and offers another try, instead of a dead black box */
const guard=(vp,v,again)=>{
  let note=null;
  v.addEventListener('error',()=>{
    if(note||!v.error)return;
    note=D.createElement('div');note.className='vp-err';note.setAttribute('role','alert');
    const p=D.createElement('p'),b=D.createElement('button');
    p.textContent=t('ما اشتغل الفيديو. تأكد من النت وجرّب مرة ثانية.','The video did not load. Check your connection and try again.');
    b.type='button';b.className='btn btn-g btn-sm';b.textContent=t('جرّب مرة ثانية','Try again');
    b.addEventListener('click',()=>{note.remove();note=null;v.load();again();});
    note.append(p,b);vp.appendChild(note);b.focus({preventScroll:true});
  });
  v.addEventListener('playing',()=>{if(note){note.remove();note=null;}});
};
/* short reels: the muted one plays while it is on screen; a tap pauses; sound only on request */
/* phones in low-power mode refuse to start a video by themselves; they allow it after the first touch */
const waiting=new Set();
D.addEventListener('click',e=>{if(!waiting.size||e.target.closest('.vp'))return;const w=[...waiting];waiting.clear();w.forEach(f=>f());});
$$('.vp:not(.vp-n)').forEach(vp=>{
  const auto=vp.dataset.auto!=='0',v=$('video',vp),tg=$('.vp-tg',vp),snd=$('.vp-snd',vp),bar=$('.rv-bar i',vp);
  let user=null,here=false;
  const st=()=>{vp.dataset.state=v.paused?(v.currentTime>0?'pause':'idle'):'play';tg.setAttribute('aria-label',v.paused?t('شغّل الريل','Play the reel'):t('أوقف الريل','Pause the reel'));};
  const play=()=>{v.preload='auto';const p=v.play();if(p&&p.catch)p.catch(()=>{if(user===null&&v.muted)waiting.add(again);});};
  const again=()=>{if(here&&user===null&&v.paused)play();};
  v.addEventListener('play',()=>{st();alone(v);});v.addEventListener('pause',st);
  v.addEventListener('timeupdate',()=>{if(v.duration)bar.style.transform='scaleX('+(v.currentTime/v.duration).toFixed(4)+')';});
  tg.addEventListener('click',()=>{if(v.paused){user='play';play();}else{user='pause';v.pause();}});
  snd.addEventListener('click',()=>{v.muted=!v.muted;snd.setAttribute('aria-pressed',String(!v.muted));snd.setAttribute('aria-label',v.muted?t('شغّل الصوت','Turn sound on'):t('اكتم الصوت','Mute'));if(!v.muted&&v.paused){user='play';play();}});
  const frugal=navigator.connection&&navigator.connection.saveData;
  seen(vp,on=>{here=on;if(!on){if(!v.paused)v.pause();}else if(auto&&!RM&&!frugal&&user!=='pause')play();},{threshold:.5});
  guard(vp,v,()=>{user='play';play();});
});
/* narrated lessons: nothing loads until tapped; the tap starts them with sound and hands over to the browser's own controls */
$$('.vp-n').forEach(vp=>{
  const v=$('video',vp),tg=$('.vp-tg',vp);
  const play=()=>{const p=v.play();if(p&&p.catch)p.catch(()=>{});};
  tg.addEventListener('click',()=>{
    v.controls=true;v.muted=false;vp.dataset.state='play';tg.hidden=true;
    const li=vp.closest('.wx');if(li&&!li.classList.contains('wx-w')&&innerWidth<=620){li.classList.add('big');vp.scrollIntoView({block:'center'});}
    v.focus({preventScroll:true});play();
  });
  v.addEventListener('play',()=>alone(v));
  seen(vp,on=>{if(!on&&!v.paused&&D.fullscreenElement!==v&&!v.webkitDisplayingFullscreen&&D.pictureInPictureElement!==v)v.pause();},{threshold:.1});
  guard(vp,v,play);
});

/* ---------- YouTube: contacted only after a click. In a sandboxed copy the cards stay plain links ---------- */
if(!R.hasAttribute('data-ix'))$$('.yt').forEach(a=>{
  const id=(a.href.match(/[?&]v=([\w-]{11})/)||[])[1],th=$('.yt-th',a),line=$('.yt-c span',a);if(!id)return;
  line.textContent=t('الأستاذ عصام الشمري · اضغط وشغّله هنا من يوتيوب','Mr. Esam Al-Shammari · tap to play it here from YouTube');
  a.addEventListener('click',e=>{
    if(e.metaKey||e.ctrlKey)return;
    e.preventDefault();
    /* the card becomes a player, and its caption becomes the link to YouTube */
    const f=D.createElement('iframe'),box=D.createElement('div'),cap=D.createElement('a');
    f.title=$('.yt-c b',a).textContent;f.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';f.allowFullscreen=true;f.referrerPolicy='strict-origin-when-cross-origin';
    f.src='https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0';
    line.textContent=t('الأستاذ عصام الشمري · افتحه على يوتيوب','Mr. Esam Al-Shammari · open it on YouTube');
    box.className='yt';box.id=a.id;cap.className='yt-c';cap.href=a.href;cap.target='_blank';cap.rel='noopener';cap.append(...$('.yt-c',a).childNodes);
    th.classList.add('on');th.removeAttribute('aria-hidden');th.appendChild(f);
    a.replaceWith(box);box.append(th,cap);f.focus();
  });
});
