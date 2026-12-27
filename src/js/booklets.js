/* Booklets: a book you turn page by page. Every booklet has its own address (#b-mb …). */
import './eye.js';
import {D,$,$$,RM,t,clamp,seen} from './core.js';

const FB=JSON.parse($('#fb-data').textContent),fbx=$('#fb');
const slug=b=>'b-'+FB[b].p[0].split('-')[0];
const el=(tag,cls)=>{const e=D.createElement(tag);if(cls)e.className=cls;return e;};
{
  const book=$('.fb-book',fbx),stage=$('.fb-stage',fbx),strip=$('.fb-strip',fbx),cnt=$('.fb-count',fbx),tabs=$$('.fb-tab',fbx),prv=$('.fb-prev',fbx),nxt=$('.fb-next',fbx),cats=$$('.fb-cat',fbx),tabRow=$('.fb-tabs',fbx);
  let B=0,cur=0,L=0,M=0,leaves=[],drag=null,peeked=false,LTR=false;
  const DUR=900,REST=new WeakMap();
  const tf=(i,a)=>'rotateY('+a.toFixed(2)+'deg) translateZ('+((L-i)*.7).toFixed(2)+'px)';
  const put=(i,a,ms,delay)=>{const lf=leaves[i];lf.style.transition=ms?'transform '+ms+'ms cubic-bezier(.45,.05,.2,1) '+(delay||0)+'ms':'none';lf.style.transform=tf(i,a);};
  const moving=(i,ms)=>{const lf=leaves[i];if(!lf)return;lf.classList.add('moving');clearTimeout(REST.get(lf));REST.set(lf,setTimeout(()=>lf.classList.remove('moving'),ms));};
  const shift=()=>{book.style.transform='rotateX(7deg) translateX('+(cur===0?0:cur===L?-100:-50)+'%)';stage.dataset.state=cur===0?'front':cur===L?'back':'open';};
  const num=s=>{const b=D.createElement('bdi');b.dir='ltr';b.textContent=s;return b;};
  const count=b=>{
    const kind=b.s?' · '+(b.s===2?t('عيّنة تصميم','design sample'):t('عيّنة من الملزمة','sample pages')):'';
    if(cur===0)return[t('الغلاف','Cover')+kind];
    if(!b.s&&cur===L)return[t('الغلاف الخلفي','Back cover')];
    const from=b.s?b.n[1]:b.n[2*cur-1],to=b.s?b.n[2]:b.n[2*cur],out=[t('صفحة ','Pages '),num(from+'–'+to)];
    if(b.t)out.push(t(' من ',' of '),num(b.t));
    if(kind)out.push(kind);
    return out;
  };
  const ui=()=>{
    const ths=$$('.fb-th',strip);
    ths.forEach((x,k)=>x.setAttribute('aria-current',String(k===cur)));
    cnt.replaceChildren(...count(FB[B]));
    prv.disabled=cur===0;nxt.disabled=cur===M;
    const th=ths[cur];
    if(th){const sr=strip.getBoundingClientRect(),tr=th.getBoundingClientRect(),dx=tr.left-sr.left-(sr.width-tr.width)/2;if(Math.abs(dx)>4)strip.scrollBy({left:dx,behavior:RM?'auto':'smooth'});}
  };
  const go=(n,stag)=>{
    n=clamp(n,0,M);
    if(n===cur){for(let i=0;i<L;i++)put(i,i<cur?180:0,RM?0:500);return;}
    const from=cur,fw=n>from;cur=n;
    for(let i=0;i<L;i++){
      const moved=fw?(i>=from&&i<n):(i>=n&&i<from),d=moved&&stag!==false?(fw?i-from:from-1-i)*140:0;
      put(i,i<cur?180:0,RM?0:DUR,d);
      if(moved&&!RM)setTimeout(()=>moving(i,DUR),d);
    }
    shift();ui();fbx.classList.add('touched');
  };
  const build=b=>{
    B=b;const P=FB[b].p;L=Math.ceil(P.length/2);M=FB[b].s?L-1:L;cur=0;leaves=[];book.replaceChildren();
    LTR=FB[b].d==='ltr';stage.classList.toggle('fb-ltr',LTR);strip.dir=LTR?'ltr':'rtl';
    for(let i=0;i<L;i++){
      const lf=el('div','fb-leaf');
      lf.append(el('div','fb-face im im-'+P[2*i]),el('div','fb-face fb-back'+(P[2*i+1]?' im im-'+P[2*i+1]:'')));
      book.appendChild(lf);leaves.push(lf);put(i,0,0);
    }
    strip.replaceChildren();
    for(let k=0;k<=M;k++){
      const x=el('button','fb-th');x.type='button';
      const pics=k===0?[P[0]]:k===L?[P[2*L-1]]:[P[2*k-1],P[2*k]];
      pics.forEach(c=>{const i=el('i','im im-'+c);i.setAttribute('aria-hidden','true');x.appendChild(i);});
      x.setAttribute('aria-label',k===0?t('الغلاف','Cover'):k===L?t('الغلاف الخلفي','Back cover'):t('الصفحتين '+FB[b].n[2*k-1]+' و'+FB[b].n[2*k],'Pages '+FB[b].n[2*k-1]+' and '+FB[b].n[2*k]));
      x.addEventListener('click',()=>go(k));
      strip.appendChild(x);
    }
    tabs.forEach((x,j)=>x.setAttribute('aria-pressed',String(j===b)));
    const nm=$('b',tabs[b]).textContent;stage.setAttribute('aria-label',nm+t('، اسحب الصفحة أو استعمل الأسهم',', drag the page or use the arrows'));
    shift();ui();
  };
  const filter=k=>{
    cats.forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.c===k)));
    tabs.forEach(x=>{x.hidden=!(k==='all'||x.dataset.c===k);});
  };
  const pick=(b,write)=>{
    if(b===B)return;
    if(write)history.replaceState(null,'','#'+slug(b));
    if(RM){build(b);return;}
    stage.classList.add('swap');
    setTimeout(()=>{build(b);stage.classList.remove('swap');setTimeout(()=>go(1),380);},300);
  };
  prv.addEventListener('click',()=>go(cur-1));
  nxt.addEventListener('click',()=>go(cur+1));
  stage.addEventListener('keydown',e=>{
    if(e.target!==stage)return;
    const k=(LTR?{ArrowLeft:-1,ArrowRight:1}:{ArrowLeft:1,ArrowRight:-1})[e.key];
    if(k){e.preventDefault();go(cur+k);}else if(e.key==='Home'){e.preventDefault();go(0);}else if(e.key==='End'){e.preventDefault();go(L);}
  });
  cats.forEach(c=>c.addEventListener('click',()=>{
    filter(c.dataset.c);
    if(tabs[B].hidden)pick(tabs.findIndex(x=>!x.hidden),true);
    if(tabRow.scrollTo)tabRow.scrollTo({left:0,behavior:'auto'});
  }));
  tabs.forEach(x=>x.addEventListener('click',()=>pick(+x.dataset.b,true)));
  /* drag a page like paper; a tap turns it */
  stage.addEventListener('pointerdown',e=>{
    if(e.button!==0||e.target.closest('.fb-nav'))return;
    const r=book.getBoundingClientRect(),spine=LTR?r.left:r.right,ahead=LTR?e.clientX>spine:e.clientX<spine;
    let i=-1,mode=0;
    if(ahead&&cur<M){i=cur;mode=1;}else if(!ahead&&cur>0){i=cur-1;mode=-1;}
    if(i<0)return;
    drag={i,mode,x0:e.clientX,pw:r.width,moved:false,a:mode>0?0:180,id:e.pointerId};
  });
  stage.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=(e.clientX-drag.x0)*(LTR?-1:1);
    if(!drag.moved){if(Math.abs(dx)<6)return;drag.moved=true;try{stage.setPointerCapture(e.pointerId);}catch(_){}leaves[drag.i].classList.add('moving');fbx.classList.add('touched');}
    const f=clamp(dx/(drag.pw*1.2),-1,1);
    drag.a=drag.mode>0?clamp(f*180,0,178):clamp(180+f*180,2,180);
    put(drag.i,drag.a,0);
  });
  stage.addEventListener('pointerup',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const d=drag;drag=null;
    if(!d.moved){go(cur+d.mode);return;}
    setTimeout(()=>leaves[d.i]&&leaves[d.i].classList.remove('moving'),DUR);
    if(d.mode>0)go(d.a>55?cur+1:cur,false);else go(d.a<125?cur-1:cur,false);
  });
  stage.addEventListener('pointercancel',()=>{if(drag){drag=null;go(cur,false);}});
  /* the first time it is seen, the cover lifts a little to show it can be turned */
  seen(stage,on=>{
    if(!on||peeked||RM)return;peeked=true;
    setTimeout(()=>{if(cur!==0||drag)return;put(0,26,650);moving(0,1500);setTimeout(()=>{if(cur===0&&!drag)put(0,0,750);},780);},650);
  },{threshold:.6});

  /* an address such as #b-mb opens that booklet */
  const named=()=>FB.findIndex((x,i)=>'#'+slug(i)===location.hash);
  const first=named();
  build(Math.max(0,first));
  const show=()=>fbx.scrollIntoView({block:'start',behavior:'auto'});
  if(first>=0){filter(tabs[first].dataset.c);tabs[first].scrollIntoView({block:'nearest',inline:'center'});show();}
  addEventListener('hashchange',()=>{const b=named();if(b<0)return;filter(tabs[b].dataset.c);pick(b,false);show();});
}
