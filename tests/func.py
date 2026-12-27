import json,sys,time
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8780/'
OK=[];BAD=[]
def t(name,cond,info=''):
    (OK if cond else BAD).append(name); print(('PASS ' if cond else 'FAIL ')+name+(' | '+str(info)[:260] if info!='' else ''))
def ctx(b,w=1440,h=900,**k):
    m=w<980; cx=b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,service_workers=k.pop('sw','block'),**k); pg=cx.new_page(); pg.er=[]
    pg.on('pageerror',lambda e:pg.er.append('EXC '+str(e)[:200])); pg.on('console',lambda x:pg.er.append(x.text[:220]) if x.type=='error' else None)
    pg.on('request',lambda q:pg.er.append('OUT '+q.url[:90]) if not q.url.startswith((B,'data:','blob:')) else None)
    return cx,pg
path=lambda pg:pg.url[len(B):]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    # ---- F1 old addresses
    cx,pg=ctx(b)
    for h,want in {'#identity':'identity/','#contact':'contact/','#faq':'contact/#faq','#brief':'contact/#brief','#sites':'digital/#sites','#work':'reels/#work','#motion':'reels/#motion','#process':'services/#process','#home':'#home','#constructor':'#constructor','#__proto__':'#__proto__','#toString':'#toString','#valueOf':'#valueOf','#%E0%A4%A':'#%E0%A4%A','#%3Cimg%20src=x%20onerror=alert(1)%3E':None}.items():
        pg.er.clear(); pg.goto('about:blank'); pg.goto(B+h); pg.wait_for_timeout(700)
        vis=pg.evaluate("document.querySelector('h1').getBoundingClientRect().width>10 && document.querySelector('.view.in')!==null")
        t('F1 old link '+h,(want is None or path(pg)==want) and vis and not pg.er,(path(pg),pg.er))
    pg.goto('about:blank'); pg.goto(B+'en/#studio'); pg.wait_for_timeout(600); t('F1 old English link',path(pg)=='en/studio/',path(pg))
    cx.close()
    # ---- F2 blink, back, forward
    cx,pg=ctx(b); pg.goto(B); pg.wait_for_timeout(1500); pg.hover('.links a[href*="services"]'); pg.wait_for_timeout(200); pg.click('.links a[href*="services"]')
    pg.wait_for_url('**/services/'); pg.wait_for_timeout(1300); st=pg.evaluate("[document.documentElement.className,sessionStorage.getItem('se-blink'),document.querySelector('.blink').classList.contains('on')]")
    t('F2 click opens a real page through the blink',path(pg)=='services/' and st[1] is None and not st[2] and 'arrive' not in st[0],st)
    pg.go_back(); pg.wait_for_timeout(1300); t('F2 back returns to an open page',path(pg)=='' and not pg.evaluate("document.querySelector('.blink').classList.contains('on')"),path(pg))
    pg.go_forward(); pg.wait_for_timeout(900); t('F2 forward',path(pg)=='services/' and not pg.evaluate("document.querySelector('.blink').classList.contains('on')"))
    pg.click('.nav .lang-sw'); pg.wait_for_url('**/en/services/'); t('F2 language switch keeps the page',path(pg)=='en/services/'); pg.wait_for_timeout(900)
    pg.goto(B+'contact/#faq'); pg.wait_for_timeout(700); pg.click('.nav .lang-sw'); pg.wait_for_url('**/en/contact/#faq'); t('F2 language switch keeps the place',path(pg)=='en/contact/#faq'); t('F2 no errors',not pg.er,pg.er); cx.close()
    # ---- F3 booklets
    cx,pg=ctx(b,390,844); pg.goto(B+'booklets/'); pg.wait_for_timeout(900); fb=pg.evaluate("JSON.parse(document.querySelector('#fb-data').textContent).map(x=>[x.p[0].split('-')[0],x.p.length,x.s||0,x.d||''])"); bad=[]
    for i,(s,n,k,d) in enumerate(fb):
        pg.goto('about:blank'); pg.goto(B+'booklets/#b-'+s); pg.wait_for_timeout(160); r=pg.evaluate("[document.querySelectorAll('.fb-tab[aria-pressed=true]').length,document.querySelector('.fb-tab[aria-pressed=true]').dataset.b,document.querySelectorAll('.fb-leaf').length,document.querySelectorAll('.fb-th').length,document.querySelector('.fb-count').textContent]")
        if r[0]!=1 or int(r[1])!=i or r[2]!=-(-n//2): bad.append((s,r))
    t(f'F3 every booklet has its own address ({len(fb)})',not bad and len(fb)==27,bad)
    pg.goto('about:blank'); pg.goto(B+'booklets/'); pg.wait_for_timeout(900); n=pg.evaluate("document.querySelectorAll('.fb-th').length"); c0=pg.inner_text('.fb-count'); seq=[c0]
    for _ in range(n-1): pg.click('.fb-next'); pg.wait_for_timeout(1000); seq.append(pg.inner_text('.fb-count'))
    t('F3 next goes to the last page and stops',pg.evaluate("document.querySelector('.fb-next').disabled") and len(set(seq))==len(seq),seq)
    for _ in range(n-1): pg.click('.fb-prev'); pg.wait_for_timeout(1000)
    t('F3 back to the cover',pg.evaluate("document.querySelector('.fb-prev').disabled") and pg.inner_text('.fb-count')==c0)
    cats=pg.evaluate("[...document.querySelectorAll('.fb-cat')].map(x=>[x.dataset.c,+x.querySelector('i,small,span')?.textContent||0])"); res=[]
    for c,_ in cats:
        pg.click(f'.fb-cat[data-c="{c}"]'); pg.wait_for_timeout(500); res.append((c,pg.evaluate("[...document.querySelectorAll('.fb-tab')].filter(x=>!x.hidden).length"),pg.evaluate(f"document.querySelector('.fb-cat[data-c=\"{c}\"]').textContent.replace(/\\D/g,'')")))
    t('F3 every category shows the number it states',all(str(a)==n for _,a,n in res),res)
    bx=pg.query_selector('.fb-stage').bounding_box(); pg.touchscreen.tap(bx['x']+bx['width']*.35,bx['y']+bx['height']*.5); pg.wait_for_timeout(1200); t('F3 a tap turns the page',not pg.evaluate("document.querySelector('.fb-prev').disabled")); t('F3 no errors',not pg.er,pg.er); cx.close()
    # ---- F4 videos + YouTube
    cx,pg=ctx(b); pg.route('**://*.youtube-nocookie.com/**',lambda r:r.fulfill(status=200,content_type='text/html',body='<p>yt</p>')); pg.goto(B+'reels/'); pg.wait_for_timeout(900)
    st=pg.evaluate("[...document.querySelectorAll('.vp video')].map(v=>[v.currentSrc.split('/').pop()||v.querySelector('source')?.src.split('/').pop(),v.muted,v.paused,v.preload,!!v.poster])"); t('F4 no video sounds or loads by itself',all(m or pz for _,m,pz,_,_ in st),st)
    pg.evaluate("document.documentElement.style.scrollBehavior='auto';document.querySelector('.vp:not(.vp-n)').scrollIntoView({block:'center'})"); pg.wait_for_timeout(1800); t('F4 the short reel plays muted on screen',pg.evaluate("(v=>!v.paused&&v.muted&&v.currentTime>0)(document.querySelector('.vp:not(.vp-n) video'))"))
    pg.click('.vp:not(.vp-n) .vp-tg'); pg.wait_for_timeout(300); t('F4 a tap pauses it',pg.evaluate("document.querySelector('.vp:not(.vp-n) video').paused"))
    pg.click('.vp:not(.vp-n) .vp-snd'); pg.wait_for_timeout(500); t('F4 sound only on request',pg.evaluate("(v=>!v.muted&&!v.paused)(document.querySelector('.vp:not(.vp-n) video'))"))
    nar=pg.query_selector_all('.vp-n .vp-tg'); r=[]
    for x in nar: x.scroll_into_view_if_needed(); x.click(); pg.wait_for_timeout(1300); r.append(pg.evaluate("[...document.querySelectorAll('.vp video')].map(v=>!v.paused?1:0).join('')"))
    t('F4 narrated lessons play one at a time',all(x.count('1')==1 for x in r),r)
    out=[e for e in pg.er if e.startswith('OUT')]; t('F4 nothing outside is contacted before the YouTube click',not out,out); pg.click('.yt'); pg.wait_for_timeout(900); fr=pg.evaluate("document.querySelector('.yt iframe')?.src"); t('F4 YouTube opens in place, without cookies',bool(fr) and fr.startswith('https://www.youtube-nocookie.com/embed/'),fr); t('F4 no other errors',not [e for e in pg.er if not e.startswith('OUT')],pg.er); cx.close()
    cx,pg=ctx(b); pg.route('**/*.mp4',lambda r:r.abort()); pg.goto(B+'reels/'); pg.wait_for_timeout(700); x=pg.query_selector('.vp-n .vp-tg'); x.scroll_into_view_if_needed(); x.click(); pg.wait_for_timeout(1200); t('F4 a video that fails says so and offers another try',pg.query_selector('.vp-err .btn') is not None,pg.evaluate("document.querySelector('.vp-err')?.textContent")); cx.close()
    # ---- F5 contact
    cx,pg=ctx(b); pg.goto(B); pg.wait_for_timeout(900); X='<img src=x onerror="window.__x=1">"\'&<script>window.__x=1</script>'
    pg.fill('.lch input','فكرة '+X[:60]); pg.press('.lch input','Enter'); pg.wait_for_url('**/contact/#brief',timeout=9000); pg.wait_for_timeout(1200); t('F5 the idea typed in the footer arrives in the form',pg.input_value('#f-desc').startswith('فكرة <img'),pg.input_value('#f-desc'))
    pg.fill('#f-name',X); pg.fill('#f-desc',X*9); pg.wait_for_timeout(400); r=pg.evaluate("[window.__x,document.querySelector('#lt-body').innerHTML.includes('<img'),document.querySelector('#f-name').value.length,document.querySelector('#f-desc').value.length,document.querySelector('#wa').href.length,document.querySelector('#hint').textContent]"); t('F5 markup typed by a visitor stays text, lengths are capped',r[0] is None and not r[1] and r[4]<8000,r)
    pg.fill('#f-name','مشروع 😀 تجربة'); pg.locator('[data-k=photo]').check(force=True); u=pg.get_attribute('#wa','href'); t('F5 WhatsApp link goes to the company number',u.startswith('https://wa.me/9647705343096?text='),u[:60]); t('F5 WhatsApp opens in a new tab safely',pg.get_attribute('#wa','target')=='_blank' and 'noopener' in (pg.get_attribute('#wa','rel') or ''))
    pg.goto(B+'contact/#need-digital'); pg.wait_for_timeout(500); pg.goto('about:blank'); pg.goto(B+'contact/#need-constructor'); pg.wait_for_timeout(600); t('F5 an unknown service in the address does nothing',not [e for e in pg.er if 'EXC' in e],pg.er)
    pg.goto('about:blank'); pg.goto(B+'contact/#ask-app'); pg.wait_for_timeout(600); t('F5 asking about the app opens a question',pg.evaluate("document.querySelector('#brief').dataset.mode")=='question' and len(pg.input_value('#f-q'))>10); cx.close()
    cx2,pg=ctx(b); pg.goto(B+'contact/'); pg.wait_for_timeout(500); t('F5 a new tab starts empty',pg.input_value('#f-name')==''); cx2.close()
    # ---- F6 phone menu, F7 keyboard
    cx,pg=ctx(b,390,844); pg.goto(B+'identity/'); pg.wait_for_timeout(900); pg.tap('.tb [data-tb=more]'); pg.wait_for_timeout(500)
    r=pg.evaluate("[document.documentElement.classList.contains('menu-open'),document.querySelector('#sheet').contains(document.activeElement),document.querySelector('#main').inert,getComputedStyle(document.querySelector('#sheet')).visibility]"); t('F6 menu opens and takes the focus',r[0] and r[1] and r[2],r)
    for _ in range(30): pg.keyboard.press('Tab')
    pg.keyboard.press('Escape'); pg.wait_for_timeout(300); t('F6 Escape closes it and gives the focus back',pg.evaluate("!document.documentElement.classList.contains('menu-open')&&document.activeElement.dataset.tb==='more'&&!document.querySelector('#main').inert"))
    pg.tap('.tb [data-tb=more]'); pg.wait_for_timeout(400); hit=[]
    for _ in range(40):
        pg.keyboard.press('Tab'); hit.append(pg.evaluate("document.activeElement.closest('#main,.foot')?'behind':'ok'"))
    t('F6 Tab never goes behind the menu','behind' not in hit); pg.tap('#sheet a[href*="studio"]'); pg.wait_for_url('**/studio/'); t('F6 a menu link opens its page',True); cx.close()
    cx,pg=ctx(b)
    for r in ('','works/','contact/','booklets/'):
        pg.goto(B+r); pg.wait_for_timeout(700); pg.keyboard.press('Tab'); a=pg.evaluate("document.activeElement.className"); n=0; inv=[]
        for _ in range(170):
            x=pg.evaluate("""()=>{const e=document.activeElement;if(!e||e===document.body)return null;const r=e.getBoundingClientRect(),s=getComputedStyle(e);let o=1;for(let p=e;p&&p!==document.body;p=p.parentElement)o*=+getComputedStyle(p).opacity;const i=e.matches('input[type=radio],input[type=checkbox]');return [e.tagName+'.'+String(e.className).slice(0,20)+'«'+(e.textContent||e.id).trim().slice(0,18)+'»',!i&&(r.width<2||o<.05||s.visibility==='hidden')]}""")
            if not x: break
            n+=1
            if x[1]: inv.append(x[0])
            pg.keyboard.press('Tab')
        t(f'F7 keyboard on /{r}: skip link first, nothing invisible takes focus','skip' in a and not inv,(a,n,inv[:4]))
    pg.goto(B); pg.keyboard.press('Tab'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300); t('F7 skip link reaches the content',pg.evaluate("document.activeElement.id==='main'||location.hash==='#main'")); cx.close()
    # ---- F8 without JavaScript
    cx,pg=ctx(b,390,844,java_script_enabled=False)
    for r in ('','identity/','works/','contact/','booklets/','reels/','en/'):
        pg.goto(B+r); pg.screenshot(path='new/nojs_'+(r.strip('/').replace('/','_') or 'home')+'.png',full_page=True)
    t('F8 no errors without JavaScript',not pg.er,pg.er); cx.close()
    # ---- F11 404
    cx,pg=ctx(b); r=pg.goto(B+'nothing/here'); pg.wait_for_timeout(1200); er=[e for e in pg.er if '404' not in e]; t('F11 unknown address: our page, status 404, ways back',r.status==404 and pg.query_selector('a[href]') is not None and not er,(r.status,pg.title(),er)); pg.screenshot(path='new/404.png'); hrefs=pg.evaluate("[...document.querySelectorAll('a')].map(a=>a.href)"); bad=[h for h in hrefs if h.startswith(B) and cx.request.get(h).status!=200]; t('F11 its links work',not bad,(hrefs[:4],bad)); cx.close()
    # ---- F14 observatory
    cx,pg=ctx(b); pg.goto(B+'works/'); pg.wait_for_timeout(2600); seen=[]
    for c in pg.evaluate("[...document.querySelectorAll('.obs-ch button')].map(x=>x.dataset.c).filter(Boolean)"):
        pg.click(f'.obs-ch button[data-c="{c}"]'); pg.wait_for_timeout(350); seen.append((c,pg.inner_text('.obs-t'),pg.get_attribute('.obs-a','href')))
    t('F14 every constellation opens on its first work',len(set(x[1]+x[2] for x in seen))==7,seen)
    pg.focus('.obs'); a=pg.get_attribute('.obs-a','href'); pg.keyboard.press('ArrowLeft'); pg.wait_for_timeout(500); t('F14 arrow keys move to the next work',pg.get_attribute('.obs-a','href')!=a)
    v0=pg.inner_text('#obs-az'); pg.mouse.move(500,480); pg.mouse.down(); pg.mouse.move(800,500,steps=8); pg.mouse.up(); pg.wait_for_timeout(500); t('F14 dragging turns the telescope',pg.inner_text('#obs-az')!=v0,(v0,pg.inner_text('#obs-az')))
    pg.evaluate("(e=>{e.value=300;e.dispatchEvent(new Event('input',{bubbles:true}))})(document.querySelector('#obs-time'))"); pg.wait_for_timeout(400); h1=pg.inner_text('#obs-t'); pg.click('.obs-now'); pg.wait_for_timeout(1500); t('F14 the time slider moves the sky and «now» returns',h1!=pg.inner_text('#obs-t') and pg.evaluate("document.querySelector('.obs-now').hidden"),(h1,pg.inner_text('#obs-t')))
    pg.goto('about:blank'); pg.goto(B+'works/#sky-math'); pg.wait_for_timeout(2200); t('F14 #sky-math points at the maths booklets',pg.evaluate("document.querySelector('.obs-ch button[aria-pressed=true]').dataset.c")=='math')
    href=pg.evaluate("document.querySelector('.obs-a').href"); pg.click('.obs-a'); pg.wait_for_timeout(1500); t('F14 «open the work» lands on it',pg.url==href,(pg.url,href)); t('F14 no errors',not pg.er,pg.er)
    ls=pg.goto(B+'works/') and pg.evaluate("[...document.querySelectorAll('.wl-a')].map(a=>a.href)"); miss=[]
    for h in ls:
        f=h.split('#')
        if len(f)>1 and f[0].startswith(B) and '/booklets/' not in f[0]:
            pg.goto(f[0]); 
            if not pg.query_selector('#'+f[1]): miss.append(h)
    t(f'F14 all {len(ls)} list links have a target',not miss,miss); cx.close()
    b.close()
print('\nPASS',len(OK),'FAIL',len(BAD)); [print('  -',x) for x in BAD]
