# Animations under bad conditions: late or lost scripts, background tab, motion setting, low-power video, phone replay.
import time,sys
from playwright.sync_api import sync_playwright
B='http://localhost:8780/'
R='home services works identity booklets reels editing photo digital studio products contact privacy'.split(); u=lambda r:B+('' if r=='home' else r+'/')
M="""async()=>{const v=[...document.querySelectorAll('main canvas')].filter(c=>c.width&&c.offsetParent&&c.getBoundingClientRect().bottom>0&&c.getBoundingClientRect().top<innerHeight);const h=c=>{const x=document.createElement('canvas');x.width=x.height=160;x.getContext('2d').drawImage(c,0,0,160,160);const d=x.getContext('2d').getImageData(0,0,160,160).data;let s=0,n=0;for(let i=0;i<d.length;i++){s=(s*31+d[i])|0;if(i%4==3&&d[i])n++}return [s,n]};
 const a=v.map(h);await new Promise(r=>setTimeout(r,1500));const b=v.map(h);return {cls:document.documentElement.className,cv:v.map((c,i)=>(c.closest('.ins')?'eye':c.className||'cv')+':'+(a[i][0]!==b[i][0]?'moves':'STILL')+(b[i][1]?'':' EMPTY')),css:document.getAnimations().filter(x=>x.playState==='running').length}}"""
W="()=>{const o=window.__c=[];let l='';const f=()=>{const c=document.documentElement&&document.documentElement.className.replace('js lens-ok','').trim()+(document.documentElement.hasAttribute('data-intro')?' [intro]':'');if(c!==l){l=c;o.push(Math.round(performance.now())+':'+c)}};setInterval(f,40)}"
HID="()=>{let h=true;Object.defineProperty(document,'hidden',{get:()=>h});Object.defineProperty(document,'visibilityState',{get:()=>h?'hidden':'visible'});window.__show=()=>{h=false;document.dispatchEvent(new Event('visibilitychange'))}}"
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    def pg0(**k):
        cx=b.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True,service_workers='block',**k); return cx.new_page()
    for d in(0,2.6,7):
        pg=pg0(); pg.add_init_script(f'({W})()')
        if d: pg.route('**/core.js',lambda r:(time.sleep(d),r.continue_()))
        pg.goto(B,wait_until='commit'); pg.wait_for_timeout(8000+int(d*1000)); print('scripts late',d,pg.evaluate('window.__c')); pg.close()
    pg=pg0(); pg.add_init_script(f'({W})();({HID})()'); pg.goto(B); pg.wait_for_timeout(7000); print('background tab before:',pg.evaluate('document.documentElement.className')); t=pg.evaluate('performance.now()'); pg.evaluate('__show()'); pg.wait_for_timeout(4500); print('   shown at',int(t),pg.evaluate('window.__c')); pg.close()
    for r,f in(('works','eye.js'),('','base.js'),('reels','scenes.js')):
        pg=pg0(); n=[0]
        def h(x):
            n[0]+=1
            (x.abort if n[0]==1 else x.continue_)()
        pg.route('**/'+f,h); pg.goto(u(r or 'home')); pg.wait_for_timeout(7500); x=pg.evaluate(M); print('one lost file once',r,f,'requests',n[0],x); pg.close()
    pg=pg0(); n=[0]; pg.route('**/eye.js',lambda x:(n.__setitem__(0,n[0]+1),x.abort())); pg.goto(u('works')); pg.wait_for_timeout(9000); print('lost every time: requests',n[0],'(must stay 2)'); pg.close()
    pg=pg0(); n=[0]
    pg.route('**/sky.json',lambda x:(n.__setitem__(0,n[0]+1),x.abort() if n[0]<3 else x.continue_())); pg.goto(u('works')); pg.wait_for_timeout(9500); print('sky data lost twice: requests',n[0],pg.evaluate("(()=>{const c=document.querySelector('.obs-c'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let k=0;for(let i=3;i<d.length;i+=4)if(d[i]>60)k++;return k})()")); pg.close()
    for r in('home','editing','reels'):
        pg=pg0(reduced_motion='reduce'); pg.goto(u(r)); pg.wait_for_timeout(2500)
        sel={'home':'.lens','editing':'.sig-tl .stc','reels':'.rv-ph'}[r]; g={'home':"document.querySelector('.ln-pin').innerHTML.length+document.querySelector('.ln-rot').getAttribute('style')",'editing':"document.querySelector('.sig-tl .stc').textContent",'reels':"document.querySelector('.rv-ph .rv-bar i').style.transform"}[r]
        pg.emulate_media(reduced_motion='no-preference'); pg.evaluate("s=>document.querySelector(s).scrollIntoView({block:'center',behavior:'instant'})",sel); pg.wait_for_timeout(1500); a=pg.evaluate(g); pg.wait_for_timeout(900); print('motion allowed again',r,a!=pg.evaluate(g)); pg.close()
    pg=pg0(); er=[]; pg.on('pageerror',lambda e:er.append(str(e)))
    pg.add_init_script("let ok=false;addEventListener('click',()=>{ok=true},true);const P=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){return ok?P.call(this):Promise.reject(new DOMException('x','NotAllowedError'))}")
    pg.goto(u('reels')); pg.evaluate("document.querySelector('.vp:not(.vp-n):not([data-auto=\"0\"])').scrollIntoView({block:'center',behavior:'instant'})"); pg.wait_for_timeout(1500)
    g="(()=>{const v=document.querySelector('.vp:not(.vp-n):not([data-auto=\"0\"]) video');return [v.paused,v.currentTime]})()"; print('low power video',pg.evaluate(g)); pg.evaluate("document.body.click()"); pg.wait_for_timeout(1800); print('   after a touch',pg.evaluate(g),er); pg.close()
    pg=pg0(); pg.goto(B); pg.wait_for_timeout(3500); s="document.querySelector('.lens').scrollIntoView({block:'start',behavior:'instant'})"; q="+document.querySelector('.ln-rot').style.getPropertyValue('--p')"
    pg.evaluate(s); pg.wait_for_timeout(14500); a=pg.evaluate(q); pg.evaluate("scrollTo({top:0,behavior:'instant'})"); pg.wait_for_timeout(800); pg.evaluate(s); pg.wait_for_timeout(2500); print('phone lens: end',a,'after coming back',pg.evaluate(q)); pg.close()
    b.close()
