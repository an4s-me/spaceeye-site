# matrix.py LANG SIZES(comma) : layout checks on every page
import sys,json
from playwright.sync_api import sync_playwright
B='http://localhost:8780/'; L=sys.argv[1]; S=[tuple(map(int,x.split('x'))) for x in sys.argv[2].split(',')]
R='home services works identity booklets reels editing photo digital studio products contact privacy'.split()
JS=r"""()=>{const W=innerWidth,o=[],m=document.querySelector('main');
 if(document.documentElement.scrollWidth>W)o.push('PAGE OVERFLOW '+document.documentElement.scrollWidth);
 const clip=e=>{for(let p=e.parentElement;p&&p!==document.body;p=p.parentElement){if(getComputedStyle(p).overflowX!=='visible')return true}return false};
 const seen=e=>{for(let p=e;p&&p!==document.body;p=p.parentElement){const s=getComputedStyle(p);if(s.visibility==='hidden'||s.display==='none'||+s.opacity<.15)return false}return true};
 const nm=e=>(e.className&&e.className.baseVal===undefined?e.tagName.toLowerCase()+'.'+e.className:e.tagName.toLowerCase()).slice(0,40)+'«'+e.textContent.trim().slice(0,22)+'»';
 const leaf=[];
 for(const e of document.querySelectorAll('main h1,main h2,main h3,main p,main a,main button,main b,main span,main li,main small,main dt,main dd,main input,main label,footer *')){
   if(e.closest('[aria-hidden=true],[inert],.sr,svg,.dome'))continue;const r=e.getBoundingClientRect();if(!r.width||r.width<2||!seen(e))continue;
   if((r.left<-2||r.right>W+2)&&!clip(e)&&!e.matches('.sl>a'))o.push('OUT '+nm(e)+' '+Math.round(r.left)+'..'+Math.round(r.right));
   if(/^(H1|H2|H3|B|BUTTON|A|P)$/.test(e.tagName)&&e.scrollWidth>e.clientWidth+3&&getComputedStyle(e).display!=='inline'&&getComputedStyle(e).overflowX!=='visible')o.push('CUT '+nm(e));
   const own=[...e.childNodes].some(n=>n.nodeType===3&&n.data.trim());if(own){const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect();if(q.width>4&&q.height>6)leaf.push([e,q]);const fs=parseFloat(getComputedStyle(e).fontSize);if(fs<11)o.push('SMALL '+fs+' '+nm(e));}
 }
 for(let i=0;i<leaf.length;i++)for(let j=i+1;j<leaf.length;j++){const [a,p]=leaf[i],[b,q]=leaf[j];if(a.contains(b)||b.contains(a))continue;const w=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(w>3&&h>5&&w*h>.12*Math.min(p.width*p.height,q.width*q.height)){if(clip(a)&&clip(b)&&(a.closest('.fbx,.rvx')))continue;o.push('OVER '+nm(a)+' x '+nm(b));}}
 const eye=m.querySelector('.phd .ins'),t=m.querySelector('.phd .pt');
 if(eye&&t){const E=eye.getBoundingClientRect(),e=[E.left+E.width*.1,E.top+E.height*.24,E.right-E.width*.1,E.bottom-E.height*.24];const g=document.createRange();g.selectNodeContents(t);for(const r of g.getClientRects())if(r.width>2&&r.left<e[2]&&r.right>e[0]&&r.top<e[3]&&r.bottom>e[1]){o.push('TITLE ON EYE '+Math.round(r.left)+'-'+Math.round(r.right)+' eye '+Math.round(e[0])+'-'+Math.round(e[2]));break}}
 const tb=document.querySelector('.tb');if(tb&&getComputedStyle(tb).display!=='none'){const f=document.querySelector('.ft-bot').getBoundingClientRect().bottom+scrollY;if(document.documentElement.scrollHeight-f<tb.offsetHeight-1)o.push('FOOTER UNDER TABS');}
 for(const e of document.querySelectorAll('input:not([type=range]):not([type=radio]):not([type=checkbox]),textarea'))if(e.offsetParent&&parseFloat(getComputedStyle(e).fontSize)<16)o.push('INPUT ZOOM '+e.id);
 for(const e of document.querySelectorAll('a[href],button')){if(e.closest('[inert],[aria-hidden=true],.dome')||!e.offsetParent||!seen(e))continue;const r=e.getBoundingClientRect();if(getComputedStyle(e).display==='inline')continue;if((r.width<24||r.height<24)&&r.width>1)o.push('TAP '+Math.round(r.width)+'x'+Math.round(r.height)+' '+nm(e));}
 return [...new Set(o)].slice(0,14)}"""
bad=n=0
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for w,h in S:
        m=w<980; cx=b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,reduced_motion='reduce',service_workers='block'); pg=cx.new_page(); er=[]
        pg.on('pageerror',lambda e:er.append(str(e)[:160])); pg.on('console',lambda x:er.append(x.text[:160]) if x.type=='error' else None); pg.on('response',lambda r:er.append(str(r.status)+r.url) if r.status>=400 else None)
        for r in R:
            pg.goto(B+('en/' if L=='en' else '')+('' if r=='home' else r+'/')); pg.wait_for_timeout(420); n+=1
            x=pg.evaluate(JS)
            if x: bad+=1; print(L,f'{w}x{h}',r,json.dumps(x,ensure_ascii=False))
        if er: bad+=1; print(L,w,h,'ERR',set(er))
        cx.close()
    b.close()
print(L,sys.argv[2],'pages',n,'with findings',bad)
