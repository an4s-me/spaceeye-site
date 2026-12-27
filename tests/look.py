# screenshots + console/CSP/network errors of the new build.  look.py WIDTHxHEIGHT [routes|all] [ar|en|both] [full]
import sys,re
from playwright.sync_api import sync_playwright
B='http://localhost:8780/'; w,h=map(int,sys.argv[1].split('x')); R='home services works identity booklets reels editing photo digital studio products contact privacy'.split() if len(sys.argv)<3 or sys.argv[2]=='all' else sys.argv[2].split(','); L=['ar','en'] if len(sys.argv)>3 and sys.argv[3]=='both' else [sys.argv[3] if len(sys.argv)>3 else 'ar']; full='full' in sys.argv
m=w<980
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--disable-features=OptimizationGuideModelDownloading']); cx=b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,device_scale_factor=1,service_workers='block')
    for l in L:
        for r in R:
            pg=cx.new_page(); er=[]
            pg.on('console',lambda x:er.append(x.type+': '+x.text[:230]) if x.type in('error','warning') else None); pg.on('pageerror',lambda e:er.append('EXC '+str(e)[:230])); pg.on('requestfailed',lambda q:er.append('FAIL '+q.url[:120])); pg.on('response',lambda q:er.append(f'{q.status} {q.url[:120]}') if q.status>=400 else None); pg.on('request',lambda q:er.append('OUT '+q.url[:100]) if not q.url.startswith((B,'data:','blob:')) else None)
            pg.goto(B+('en/' if l=='en' else '')+('' if r=='home' else r+'/')); pg.wait_for_timeout(5200 if r in('home','works') else 2600)
            if full:
                H=pg.evaluate("document.documentElement.scrollHeight"); pg.evaluate("document.documentElement.style.scrollBehavior='auto'")
                for y in range(0,H,600): pg.evaluate(f"scrollTo(0,{y})"); pg.wait_for_timeout(80)
                pg.evaluate("scrollTo(0,0)"); pg.wait_for_timeout(400)
            pg.screenshot(path=f'new/{l}_{w}_{r}.png',full_page=full); print(l,w,r,pg.evaluate("[document.documentElement.scrollWidth,document.documentElement.scrollHeight]"),pg.title(),sorted(set(er))[:6]); pg.close()
    b.close()
