import sys
from playwright.sync_api import sync_playwright
B=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8780/'
O="""window.__l=0;window.__c=0;window.__lt=0;new PerformanceObserver(l=>{for(const e of l.getEntries())__l=e.startTime}).observe({type:'largest-contentful-paint',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput)__c+=e.value}).observe({type:'layout-shift',buffered:true});new PerformanceObserver(l=>{for(const e of l.getEntries())__lt+=Math.max(0,e.duration-50)}).observe({type:'longtask',buffered:true});window.__i=0;new PerformanceObserver(l=>{for(const e of l.getEntries())__i=Math.max(__i,e.duration)}).observe({type:'event',durationThreshold:16,buffered:true});"""
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for w,h,cpu in((390,844,4),(1366,768,1)):
        for r in sys.argv[2].split(',') if len(sys.argv)>2 else 'home services works identity booklets reels editing photo digital studio products contact privacy'.split():
            m=w<980; cx=b.new_context(viewport={'width':w,'height':h},is_mobile=m,has_touch=m,service_workers='block'); cx.add_init_script(O); pg=cx.new_page(); c=cx.new_cdp_session(pg); c.send('Network.enable'); n=[0,0]
            c.on('Network.loadingFinished',lambda e:(n.__setitem__(0,n[0]+e['encodedDataLength']),n.__setitem__(1,n[1]+1)))
            if m: c.send('Network.emulateNetworkConditions',{'offline':False,'latency':150,'downloadThroughput':1.6e6/8,'uploadThroughput':75e4/8})
            c.send('Emulation.setCPUThrottlingRate',{'rate':cpu}); pg.goto(B+('' if r=='home' else r+'/')); pg.wait_for_timeout(5000); a=pg.evaluate('[__l,__c,__lt]'); k=n[0]/1024,n[1]
            H=pg.evaluate("document.documentElement.style.scrollBehavior='auto';document.documentElement.scrollHeight")
            for y in range(0,H,500): pg.evaluate(f'scrollTo(0,{y})'); pg.wait_for_timeout(60)
            pg.evaluate('scrollTo(0,0)'); pg.wait_for_timeout(300); (pg.tap if m else pg.click)('.tb [data-tb=more]' if m else '#cc-btn'); pg.wait_for_timeout(500)
            print(f"{w} {r:9} LCP {a[0]:.0f} ms  CLS {a[1]:.3f} (after scroll {pg.evaluate('__c'):.3f})  blocked {a[2]:.0f} ms  tap {pg.evaluate('__i'):.0f} ms  first load {k[0]:.0f} KB in {k[1]} files"); cx.close()
    b.close()
