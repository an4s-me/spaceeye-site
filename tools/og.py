"""Share pictures, one per page and language, taken from the pages themselves.  python3 tools/og.py http://localhost:8780/"""
import sys,json,pathlib,io
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent; B=sys.argv[1]; R=json.loads((ROOT/'src/routes.json').read_text(encoding='utf-8')); O=ROOT/'assets/og'; O.mkdir(exist_ok=True)
CSS='''.nav,.tb,.foot,.svs,.pa,.crumbs,.obs-hud,.obs-dock,.grain,.reticle,.hero-cta,.skip,.sig-tl,.sig-bars{display:none!important}body{padding:0!important}
main>.view>*:not(:first-child){display:none!important}*{animation-duration:.01s!important;animation-delay:0s!important;transition:none!important}
.phd,.phd.compact,.phd.nohz{padding:0!important;height:630px;display:grid;align-content:center}.phd-in{grid-template-columns:minmax(0,1fr) 500px!important;width:1080px!important}.phd .hz{display:block!important;opacity:.8}
.phd.nohz .hz,.phd.compact .hz{display:none!important}.phd.compact .ins{max-width:none}
.pt,.obs-top .pt{font-size:84px!important;line-height:1.3!important}.pl,.obs-top .pl{font-size:27px!important;line-height:1.75!important;max-width:22em!important;color:#C6CDDB!important}
.hero{height:630px!important;min-height:0!important}.obs{height:630px!important;min-height:0!important}.obs-top{padding-top:120px!important}.lens{display:none}
.og-b{position:fixed;z-index:99;top:42px;inset-inline-end:60px;width:210px;color:#F2F5FA}.og-u{position:fixed;z-index:99;bottom:36px;inset-inline-start:60px;font:400 21px/1 "Space Mono",monospace;color:#9AA3B8;direction:ltr}
.sig-light{display:none!important}.phd .pt,.phd .pt *{color:#F2F5FA!important;-webkit-text-fill-color:#F2F5FA!important;background-image:none!important;opacity:1!important}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome')
    for l in('ar','en'):
        for r in R:
            cx=b.new_context(viewport={'width':1200,'height':630},service_workers='block'); pg=cx.new_page(); pg.goto(B+('en/' if l=='en' else '')+('' if r=='home' else r+'/')); pg.add_style_tag(content=CSS)
            pg.evaluate("()=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 141.66 40');s.setAttribute('class','og-b');const u=document.createElementNS('http://www.w3.org/2000/svg','use');u.setAttribute('href','#se-lock-h');s.append(u);const d=document.createElement('div');d.className='og-u';d.textContent='spaceeye.onrender.com';document.body.append(s,d);dispatchEvent(new Event('resize'))}")
            if r=='home': pg.add_style_tag(content='.og-b{display:none}.hero .low{padding-bottom:44px!important}.hero .low p{display:none!important}.hero .low h1{margin-bottom:64px!important;font-size:92px!important;line-height:1.25!important;padding-bottom:34px}'+('.og-u{left:auto!important;right:60px}' if l=='en' else ''))
            if r=='works': pg.add_style_tag(content='.obs canvas{transform:translateY(70px) scale(1.25)}.obs-top .pt{font-size:%s!important;max-width:460px}.obs-top .pl{display:none!important}.obs-top{padding-top:170px!important}.og-b{background:rgba(7,10,21,.94);box-shadow:0 0 46px 34px rgba(7,10,21,.94)}'%('76px' if l=='ar' else '66px'))
            # long titles: smaller type until the text block fits the picture
            pg.evaluate("()=>{const m=document.querySelector('.phd-main'),t=document.querySelector('.phd-main .pt');if(!t)return;let f=84;while(m.scrollHeight>400&&f>46){f-=2;t.style.setProperty('font-size',f+'px','important')}}")
            pg.wait_for_timeout(5600 if r in('home','works') else 3400)
            Image.open(io.BytesIO(pg.screenshot())).convert('RGB').save(O/f'{l}-{r}.jpg',quality=84,optimize=True,progressive=True); cx.close()
    b.close()
print(sum(1 for _ in O.glob('*.jpg')),'pictures, largest',max(x.stat().st_size for x in O.glob('*.jpg'))//1024,'KB')
