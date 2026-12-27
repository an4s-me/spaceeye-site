import time,sys
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
o=Options(); o.binary_location='/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser'; o.add_argument('--automation')
d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver')); B='http://localhost:8780/'
print(d.execute_script('return navigator.userAgent'))
R='home services works identity booklets reels editing photo digital studio products contact privacy'.split(); bad=0
for w,h in((1366,820),(430,860)):
    d.set_window_size(w,h); time.sleep(.6)
    for l in('','en/'):
        for r in R:
            d.get(B+l+('' if r=='home' else r+'/')); time.sleep(3.2 if r in('home','works') else 1.6)
            x=d.execute_script("""const v=document.querySelector('.view'),c=document.querySelector('.ins canvas,.obs-c');let ink=null;if(c){try{const g=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=3;i<g.length;i+=400)if(g[i])n++;ink=n}catch(e){ink=String(e)}}
              return [innerWidth,document.documentElement.scrollWidth,document.documentElement.className,v&&v.classList.contains('in'),ink,[...document.images].filter(i=>i.complete&&!i.naturalWidth&&i.src).length,getComputedStyle(document.querySelector('h1')).fontFamily.slice(0,20),document.fonts.status]""")
            ok=x[1]<=x[0] and x[3] and 'ready' in x[2] and x[4]!=0 and not x[5]
            if not ok: bad+=1
            print('ok ' if ok else 'BAD',l or 'ar',w,r,x)
            if not l and r in('home','works','identity','contact','photo','booklets'): d.save_screenshot(f'/home/claude/audit/new/wk_{w}_{r}.png')
# clicks: blink, booklet, form, menu
d.set_window_size(430,860); d.get(B+'booklets/'); time.sleep(1.5); d.execute_script("document.querySelector('.fb-next').click()"); time.sleep(1.3); print('booklet',d.execute_script("return document.querySelector('.fb-count').textContent"))
d.execute_script("document.querySelector('.tb [data-tb=more]').click()"); time.sleep(.6); print('menu focus',d.execute_script("return [document.documentElement.classList.contains('menu-open'),document.querySelector('#sheet').contains(document.activeElement)]"))
d.execute_script("document.querySelector('#sheet a[href*=studio]').click()"); time.sleep(3); print('blink ->',d.current_url,d.execute_script("return document.querySelector('.blink').classList.contains('on')")); d.back(); time.sleep(2); print('back ->',d.current_url,d.execute_script("return [document.querySelector('.blink').classList.contains('on'),document.documentElement.className]"))
d.get(B+'contact/#need-reels'); time.sleep(1.4); d.execute_script("const e=document.querySelector('#f-name');e.value='تجربة';e.dispatchEvent(new Event('input',{bubbles:true}))"); time.sleep(.5); print('form',d.execute_script("return [document.querySelector('#lt-body').textContent.replace(/\\n/g,' | '),document.querySelector('#wa').href.slice(0,40)]"))
d.get(B+'#faq'); time.sleep(1.5); print('old link ->',d.current_url); print('BAD pages',bad); d.quit()
