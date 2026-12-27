import sys
from playwright.sync_api import sync_playwright
B='http://localhost:8780/'
INIT="""(()=>{window.__r=0;window.__t=0;const q=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>q(n=>{window.__r++;f(n)});const s=setTimeout.bind(window);window.setTimeout=(f,ms,...a)=>s((...x)=>{window.__t++;typeof f==='function'&&f(...x)},ms,...a);const i=setInterval.bind(window);window.setInterval=(f,ms)=>i(()=>{window.__t++;f()},ms);})()"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for w,h in((390,844),(1440,900)):
        m=w<980; cx=b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,service_workers='block'); cx.add_init_script(INIT); pg=cx.new_page(); cdp=cx.new_cdp_session(pg); cdp.send('Performance.enable')
        met=lambda:{x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
        for r in 'home services works identity booklets reels editing photo digital studio products contact privacy'.split():
            pg.goto(B+('' if r=='home' else r+'/')); pg.wait_for_timeout(7000)
            def meas():
                a=pg.evaluate('[__r,__t]'); x=met(); pg.wait_for_timeout(3000); c=pg.evaluate('[__r,__t]'); y=met(); return f"{(c[0]-a[0])/3:.0f} frames/s {(c[1]-a[1])/3:.1f} timers/s cpu {100*(y['TaskDuration']-x['TaskDuration'])/3:.0f}%"
            top=meas(); pg.evaluate("document.documentElement.style.scrollBehavior='auto';(e=>e.scrollIntoView({block:'end'}))(document.querySelector('.ft-bot'))"); pg.wait_for_timeout(1500); bot=meas()
            pg.evaluate("(e=>scrollTo(0,e))(document.documentElement.scrollHeight*.5)"); pg.wait_for_timeout(1500); mid=meas(); print(f'{w} {r:9} top: {top} | middle: {mid} | end: {bot}')
        cx.close()
    b.close()
